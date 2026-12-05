import { afterAll, describe, expect, it } from 'vitest'
import postgres from 'postgres'
import { randomUUID, randomInt } from 'node:crypto'

// Integration suite: needs a privileged test connection; all fixtures roll back.
const databaseUrl = process.env['SUPABASE_DB_URL']
const sql = databaseUrl ? postgres(databaseUrl, { max: 1, onnotice: () => {} }) : null
afterAll(async () => { if (sql) await sql.end() })
type Tx = postgres.TransactionSql
const rollback = new Error('Rollback isolated security fixtures')

async function asUser(tx: Tx, user: string | null, role = 'authenticated') {
  await tx.unsafe('RESET ROLE')
  await tx`SELECT set_config('request.jwt.claims', ${JSON.stringify(user ? { sub: user, email: `${user}@example.invalid`, role } : { role })}, true)`
  await tx.unsafe(`SET LOCAL ROLE ${role === 'anon' ? 'anon' : 'authenticated'}`)
}

async function fixture(check: (f: { tx: Tx; admin: string; agent: string; outsider: string; agency: number; land: number; personal: number; doc: number; token: string; report: number }) => Promise<void>) {
  if (!sql) throw new Error('SUPABASE_DB_URL is required for database integration tests')
  const base = -randomInt(1_000_000, 900_000_000)
  const admin = randomUUID(), agent = randomUUID(), outsider = randomUUID(), token = randomUUID()
  try {
    await sql.begin(async tx => {
      await tx`INSERT INTO public.agencies(id,name,slug) VALUES (${base},'Isolated security fixture',${randomUUID()})`
      await tx`INSERT INTO public.agency_memberships(id,agency_id,user_id,email,role,status) VALUES
        (${base},${base},${admin},${`${admin}@example.invalid`},'admin','active'),
        (${base - 1},${base},${agent},${`${agent}@example.invalid`},'agent','active')`
      await tx`INSERT INTO public.lands(id,owner_id,title,polygon,agency_id) VALUES (${base},${agent},'Agency fixture','{"type":"Polygon","coordinates":[[[0,0],[1,0],[0,1],[0,0]]]}',${base})`
      await tx`INSERT INTO public.lands(id,owner_id,title,polygon) VALUES (${base - 1},${agent},'Personal fixture','{"type":"Polygon","coordinates":[[[0,0],[1,0],[0,1],[0,0]]]}')`
      await tx`INSERT INTO public.legal_documents(id,location_id,document_type,document_name,storage_path,uploaded_by) VALUES (${base},${base},'other','Private fixture',${`${base}/fixture.pdf`},${agent})`
      await tx`INSERT INTO storage.objects(bucket_id,name) VALUES ('legal-documents',${`${base}/fixture.pdf`})`
      await tx`INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (${base},${base},${agent},${token})`
      await tx`INSERT INTO public.reports(id,owner_id,location_id,status,storage_path) VALUES (${base},${agent},${base},'completed',${`${agent}/report_${base}.pdf`})`
      await tx`INSERT INTO storage.objects(bucket_id,name) VALUES ('reports',${`${agent}/report_${base}.pdf`})`
      await asUser(tx, agent)
      await check({ tx, admin, agent, outsider, agency: base, land: base, personal: base - 1, doc: base, token, report: base })
      throw rollback
    })
  } catch (error) { if (error !== rollback) throw error }
}

describe.skipIf(!databaseUrl)('Phase 1 real PostgreSQL authorization (transaction rollback)', () => {
  it('personal owner cannot verify through a direct update', async () => fixture(async ({ tx, personal }) => {
    await expect(tx.savepoint(t => t`UPDATE public.lands SET verification_status='verified' WHERE id=${personal}`)).rejects.toThrow('Only an active agency administrator')
    const rows = await tx`SELECT verification_status FROM public.lands WHERE id=${personal}`
    expect(rows[0]?.['verification_status']).toBe('pending')
  }))
  it('active agency admin can verify eligible land and records provenance', async () => fixture(async ({ tx, admin, land }) => {
    await asUser(tx, admin)
    const rows = await tx`UPDATE public.lands SET verification_status='verified' WHERE id=${land} RETURNING verification_status,verified_by,verified_at`
    expect(rows[0]?.['verification_status']).toBe('verified')
    expect(rows[0]?.['verified_by']).toBe(admin)
    expect(rows[0]?.['verified_at']).toBeTruthy()
  }))
  it('new personal and agency records start pending even with a forged status', async () => fixture(async ({ tx, agent, agency, land }) => {
    for (const aid of [null, agency]) {
      const rows = await tx`INSERT INTO public.lands(id,owner_id,title,polygon,agency_id,verification_status,verified_by) VALUES (${land - (aid === null ? 2 : 3)},${agent},'New fixture','{}',${aid},'verified',${agent}) RETURNING verification_status,verified_by,verified_at`
      expect(rows[0]?.['verification_status']).toBe('pending')
      expect(rows[0]?.['verified_by']).toBeNull()
      expect(rows[0]?.['verified_at']).toBeNull()
    }
  }))
  it('removed creator loses agency land, history, activity and beacon access without deleting records', async () => fixture(async ({ tx, admin, agent, agency, land }) => {
    await tx`INSERT INTO public.beacons(id,location_id,beacon_number,latitude,longitude) VALUES (${land},${land},1,0,0)`
    await asUser(tx, admin)
    await tx`DELETE FROM public.agency_memberships WHERE agency_id=${agency} AND user_id=${agent}`
    await asUser(tx, agent)
    for (const table of ['lands', 'polygon_history', 'activity_logs', 'beacons']) {
      const column = table === 'lands' ? 'id' : 'location_id'
      expect(await tx.unsafe(`SELECT id FROM public.${table} WHERE ${column}=$1`, [land])).toHaveLength(0)
    }
    await asUser(tx, admin)
    expect(await tx`SELECT id FROM public.lands WHERE id=${land}`).toHaveLength(1)
  }))
  it('removed member loses document rows and private storage objects', async () => fixture(async ({ tx, admin, agent, agency, land }) => {
    expect(await tx`SELECT id FROM storage.objects WHERE bucket_id='legal-documents' AND name=${`${land}/fixture.pdf`}`).toHaveLength(1)
    await asUser(tx, admin)
    await tx`DELETE FROM public.agency_memberships WHERE agency_id=${agency} AND user_id=${agent}`
    await asUser(tx, agent)
    expect(await tx`SELECT id FROM public.legal_documents WHERE location_id=${land}`).toHaveLength(0)
    expect(await tx`SELECT id FROM storage.objects WHERE name=${`${land}/fixture.pdf`}`).toHaveLength(0)
  }))
  it('removed member share links return no land to anonymous or authenticated callers', async () => fixture(async ({ tx, admin, agent, outsider, agency, token }) => {
    await asUser(tx, outsider)
    const before = await tx`SELECT public.view_shared_land(${token}) AS result`
    expect(before[0]?.['result']?.location).toBeTruthy()
    await asUser(tx, admin)
    await tx`DELETE FROM public.agency_memberships WHERE agency_id=${agency} AND user_id=${agent}`
    for (const [user, role] of [[null, 'anon'], [agent, 'authenticated']] as const) {
      await asUser(tx, user, role)
      const rows = await tx`SELECT public.view_shared_land(${token}) AS result`
      expect(rows[0]?.['result']).toEqual({ error: 'not_found' })
    }
  }))
  it('agency admin can revoke another member link but cannot extend it', async () => fixture(async ({ tx, admin, token }) => {
    await asUser(tx, admin)
    await expect(tx.savepoint(t => t`UPDATE public.shared_links SET expires_at=now()+interval '10 days' WHERE token=${token}`)).rejects.toThrow('only revoke')
    expect(await tx`UPDATE public.shared_links SET is_active=false WHERE token=${token} RETURNING id`).toHaveLength(1)
    await asUser(tx, null, 'anon')
    const rows = await tx`SELECT public.view_shared_land(${token}) AS result`
    expect(rows[0]?.['result']).toEqual({ error: 'not_found' })
  }))
  it('unauthorized users cannot read private document rows or storage objects', async () => fixture(async ({ tx, outsider, land }) => {
    await asUser(tx, outsider)
    expect(await tx`SELECT id FROM public.legal_documents WHERE location_id=${land}`).toHaveLength(0)
    expect(await tx`SELECT id FROM storage.objects WHERE name=${`${land}/fixture.pdf`}`).toHaveLength(0)
  }))
  it('share target and creator cannot be changed to bypass authorization', async () => fixture(async ({ tx, token, personal, outsider }) => {
    await expect(tx.savepoint(t => t`UPDATE public.shared_links SET location_id=${personal} WHERE token=${token}`)).rejects.toThrow('immutable')
    await expect(tx.savepoint(t => t`UPDATE public.shared_links SET created_by=${outsider} WHERE token=${token}`)).rejects.toThrow('immutable')
  }))
  it('revoked and expired links return no land and revoked links cannot reactivate', async () => fixture(async ({ tx, token }) => {
    await tx`UPDATE public.shared_links SET expires_at=now()-interval '1 second' WHERE token=${token}`
    let rows = await tx`SELECT public.view_shared_land(${token}) AS result`
    expect(rows[0]?.['result']).toEqual({ error: 'expired' })
    await tx`UPDATE public.shared_links SET is_active=false WHERE token=${token}`
    await expect(tx.savepoint(t => t`UPDATE public.shared_links SET is_active=true WHERE token=${token}`)).rejects.toThrow('cannot be reactivated')
    rows = await tx`SELECT public.view_shared_land(${token}) AS result`
    expect(rows[0]?.['result']).toEqual({ error: 'not_found' })
  }))
  it('viewers and unrelated users cannot create links; pending invitations do not grant access', async () => fixture(async ({ tx, admin, agent, outsider, agency, land }) => {
    await asUser(tx, outsider)
    await expect(tx.savepoint(t => t`INSERT INTO public.shared_links(location_id,created_by) VALUES (${land},${outsider})`)).rejects.toThrow('row-level security')
    await asUser(tx, admin)
    await tx`UPDATE public.agency_memberships SET role='viewer' WHERE agency_id=${agency} AND user_id=${agent}`
    await asUser(tx, agent)
    await expect(tx.savepoint(t => t`INSERT INTO public.shared_links(location_id,created_by) VALUES (${land},${agent})`)).rejects.toThrow('row-level security')
    await asUser(tx, admin)
    await tx`UPDATE public.agency_memberships SET status='invited' WHERE agency_id=${agency} AND user_id=${agent}`
    await asUser(tx, agent)
    expect(await tx`SELECT id FROM public.lands WHERE id=${land}`).toHaveLength(0)
  }))
  it('agency agent cannot verify or transfer a record to personal ownership', async () => fixture(async ({ tx, land }) => {
    await expect(tx.savepoint(t => t`UPDATE public.lands SET verification_status='verified' WHERE id=${land}`)).rejects.toThrow('Only an active agency administrator')
    await expect(tx.savepoint(t => t`UPDATE public.lands SET agency_id=NULL WHERE id=${land}`)).rejects.toThrow('Only agency administrators')
  }))
  it('removed member loses report snapshots and report storage access', async () => fixture(async ({ tx, admin, agent, agency, report }) => {
    expect(await tx`SELECT id FROM storage.objects WHERE name=${`${agent}/report_${report}.pdf`}`).toHaveLength(1)
    await asUser(tx, admin)
    await tx`DELETE FROM public.agency_memberships WHERE agency_id=${agency} AND user_id=${agent}`
    await asUser(tx, agent)
    expect(await tx`SELECT id FROM public.reports WHERE id=${report}`).toHaveLength(0)
    expect(await tx`SELECT id FROM storage.objects WHERE name=${`${agent}/report_${report}.pdf`}`).toHaveLength(0)
  }))
  it('anonymous projection excludes contacts, documents, owner IDs and unattributed verification', async () => fixture(async ({ tx, token }) => {
    await asUser(tx, null, 'anon')
    const rows = await tx`SELECT public.view_shared_land(${token}) AS result`
    const data = rows[0]?.['result']
    expect(Object.keys(data.location).sort()).toEqual(['id','title','description','polygon','area_sqm','area_hectares','area_acres','center_lat','center_lon','human_readable_address','elevation_m','terrain_difficulty','primary_land_use','verification_status','verification_source','beacons'].sort())
    expect(data.shared_by).toBe('Agency member')
    expect(data.location.verification_source).toBe('unverified')
    expect(data.location.verification_status).toBe('pending')
  }))
})