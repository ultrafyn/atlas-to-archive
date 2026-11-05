// Compatibility client: the ported screens still call the old REST paths
// (e.g. apiClient.get('/api/lands/')). Each path is served here by Lovable Cloud
// (database, storage, server functions) with access enforced by row-level security.
import { supabase } from '@/integrations/supabase/client'
import { analyzeTerrain } from '@/lib/geo.functions'
import { getMapboxToken } from '@/lib/runtime-config'
import { booleanIntersects } from '@turf/turf'

export class ApiError extends Error {
  response: { status: number; data: { detail: string } }
  constructor(message: string, status = 400) {
    super(message)
    this.response = { status, data: { detail: message } }
  }
}

type Res<T = any> = { data: T; status: number }
type Opts = { params?: Record<string, unknown>; headers?: Record<string, string>; responseType?: string }

const ok = <T,>(data: T, status = 200): Res<T> => ({ data, status })
function check<T>(r: { data: T; error: { message: string; code?: string } | null }): NonNullable<T> {
  if (r.error) throw new ApiError(friendly(r.error.message), r.error.code === 'PGRST116' ? 404 : 400)
  return r.data as NonNullable<T>
}
function friendly(msg: string) {
  if (/row-level security/i.test(msg)) return 'You do not have permission to do that.'
  return msg
}

const LAND_COLUMNS = [
  'title', 'description', 'polygon', 'area_sqm', 'center_lon', 'center_lat', 'human_readable_address',
  'elevation_m', 'terrain_difficulty', 'primary_land_use', 'verification_status', 'government_registration_id',
  'file_number', 'owner_name', 'owner_contact', 'is_private',
]
const LABELS: Record<string, string> = {
  pending: 'Pending Review', verified: 'Verified', unverified: 'Unverified', reported: 'User Reported',
  survey_plan: 'Survey Plan', title_deed: 'Title Deed / Certificate of Occupancy',
  registration_cert: 'Government Registration Certificate', other: 'Other',
  created: 'Created', updated: 'Updated', viewed: 'Viewed', shared: 'Shared', exported: 'Exported',
  downloaded: 'Downloaded', deleted: 'Deleted',
}

function landPayload(data: Record<string, any>) {
  const out: Record<string, any> = {}
  for (const k of LAND_COLUMNS) if (data[k] !== undefined && data[k] !== null) out[k] = data[k]
  if ('agency' in data) out.agency_id = data.agency ?? null
  return out
}

function shapeLand(row: any) {
  if (!row) return row
  const { agencies, legal_documents_count, ...rest } = row
  return {
    ...rest,
    agency: row.agency_id,
    agency_name: agencies?.name ?? '',
    document_count: legal_documents_count?.[0]?.count ?? 0,
    verification_status_display: LABELS[row.verification_status] ?? row.verification_status,
  }
}

export function ringOf(polygon: any): [number, number][] {
  const g = polygon?.type === 'Feature' ? polygon.geometry : polygon
  const c = g?.type === 'MultiPolygon' ? g.coordinates?.[0]?.[0] : g?.coordinates?.[0]
  return Array.isArray(c) ? c.map((p: number[]) => [Number(p[0]), Number(p[1])] as [number, number]) : []
}

async function signedUrl(bucket: string, path: string) {
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600)
  return data?.signedUrl ?? ''
}

async function shapeDoc(d: any) {
  return { ...d, document_type_display: LABELS[d.document_type] ?? d.document_type, document_file: await signedUrl('legal-documents', d.storage_path) }
}

/** Fills address/elevation/terrain after a save (replaces the old background task). */
async function enrichLand(id: number, row: any) {
  try {
    const patch: Record<string, unknown> = {}
    const token = getMapboxToken()
    if (!row.human_readable_address && token && row.center_lat && row.center_lon) {
      const r = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${row.center_lon},${row.center_lat}.json?access_token=${token}&types=neighborhood,locality,place,district,region,country`)
      const j = await r.json()
      if (j.features?.[0]?.place_name) patch.human_readable_address = j.features[0].place_name
    }
    const ring = ringOf(row.polygon)
    if (ring.length && (!row.elevation_m || !row.terrain_difficulty)) {
      const t = await analyzeTerrain({ data: { coordinates: ring.slice(0, 200) } })
      patch.elevation_m = Math.round(t.elevation_stats.avg * 10) / 10
      patch.terrain_difficulty = t.terrain_difficulty
    }
    if (Object.keys(patch).length) await supabase.from('lands').update(patch as never).eq('id', id)
  } catch (e) {
    console.warn('Land metadata enrichment skipped', e)
  }
}

async function currentUser() {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new ApiError('Please log in again.', 401)
  return data.user
}

async function buildReportPdf(land: any) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()
  doc.setFontSize(20)
  doc.text('Land Report', 14, 20)
  doc.setFontSize(14)
  doc.text(String(land.title), 14, 32)
  doc.setFontSize(11)
  const rows: [string, string][] = [
    ['Address', land.human_readable_address || '-'],
    ['Area', `${Number(land.area_sqm).toFixed(0)} m² · ${land.area_hectares} ha · ${land.area_acres} acres`],
    ['Centre', `${Number(land.center_lat).toFixed(6)}, ${Number(land.center_lon).toFixed(6)}`],
    ['Elevation', land.elevation_m ? `${land.elevation_m} m` : '-'],
    ['Terrain', land.terrain_difficulty || '-'],
    ['Land use', land.primary_land_use || '-'],
    ['Verification', LABELS[land.verification_status] ?? land.verification_status],
    ['Registration ID', land.government_registration_id || '-'],
    ['File number', land.file_number || '-'],
    ['Owner (deed)', land.owner_name || '-'],
  ]
  let y = 46
  for (const [k, v] of rows) {
    doc.setFont('helvetica', 'bold'); doc.text(k, 14, y)
    doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(v, 130), 60, y)
    y += 9
  }
  if (land.description) { y += 4; doc.setFont('helvetica', 'bold'); doc.text('Description', 14, y); y += 7; doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(land.description, 180), 14, y); y += 20 }
  const ring = ringOf(land.polygon)
  if (ring.length) {
    doc.setFont('helvetica', 'bold'); doc.text('Boundary vertices', 14, y); y += 7; doc.setFont('helvetica', 'normal')
    ring.slice(0, 25).forEach(([lon, lat], i) => { doc.text(`${i + 1}.  ${lat.toFixed(6)}, ${lon.toFixed(6)}`, 14, y); y += 6 })
  }
  doc.setFontSize(8)
  doc.text(`Generated ${new Date().toLocaleString()} by LandLocator`, 14, 288)
  return doc.output('blob')
}

function shapeLink(l: any) {
  const expired = !!l.expires_at && new Date(l.expires_at) < new Date()
  return { ...l, location: l.lands ? shapeLand(l.lands) : l.location_id, is_expired: expired, share_url: `${window.location.origin}/share/${l.token}` }
}

async function shapeReport(r: any) {
  return { ...r, location: r.location_id, location_title: r.lands?.title ?? '', pdf: r.storage_path ? await signedUrl('reports', r.storage_path) : null, metadata: {} }
}

const LAND_SELECT = '*, agencies(name), legal_documents_count:legal_documents(count)'

async function handle(method: string, url: string, body?: any, opts: Opts = {}): Promise<Res> {
  const path = url.replace(/\?.*$/, '').replace(/\/+$/, '').replace(/^\/api/, '')
  const seg = path.split('/').filter(Boolean)
  const num = (s: string) => Number(s)

  // ---------- lands ----------
  if (seg[0] === 'lands') {
    if (seg.length === 1) {
      if (method === 'GET') {
        let q = supabase.from('lands').select(LAND_SELECT).order('created_at', { ascending: false })
        const agency = opts.params?.agency
        if (agency) q = q.eq('agency_id', Number(agency))
        const search = String(opts.params?.search ?? '').replace(/[,()%]/g, ' ').trim()
        if (search) {
          const p = `%${search}%`
          q = q.or(['title', 'description', 'owner_name', 'owner_contact', 'file_number', 'government_registration_id', 'human_readable_address'].map((c) => `${c}.ilike.${p}`).join(','))
        }
        return ok(check(await q).map(shapeLand))
      }
      if (method === 'POST') {
        const user = await currentUser()
        const row = check(await supabase.from('lands').insert({ ...landPayload(body), owner_id: user.id } as any).select(LAND_SELECT).single())
        void enrichLand(row.id, row)
        return ok(shapeLand(row), 201)
      }
    }
    const id = num(seg[1])
    if (seg.length === 2) {
      if (method === 'GET') {
        const row = check(await supabase.from('lands').select(`${LAND_SELECT}, beacons(*), legal_documents(*), activity_logs(*), authorized_viewers(*)`).eq('id', id).single()) as any
        const { data: views } = await supabase.rpc('record_land_view', { _land: id, _user_agent: navigator.userAgent, _referrer: document.referrer || undefined })
        const land = shapeLand(row) as any
        land.beacons = (row.beacons ?? []).sort((a: any, b: any) => a.beacon_number - b.beacon_number)
        land.legal_documents = await Promise.all((row.legal_documents ?? []).map(shapeDoc))
        land.activity_log = (row.activity_logs ?? []).sort((a: any, b: any) => b.created_at.localeCompare(a.created_at)).map((a: any) => ({ ...a, action_display: LABELS[a.action] ?? a.action }))
        land.authorized_viewers = row.authorized_viewers ?? []
        delete land.activity_logs
        if (typeof views === 'number') land.view_count = views
        return ok(land)
      }
      if (method === 'PUT' || method === 'PATCH') {
        const row = check(await supabase.from('lands').update(landPayload(body) as never).eq('id', id).select(LAND_SELECT).single())
        if (body?.polygon) void enrichLand(id, { ...row, elevation_m: 0 })
        return ok(shapeLand(row))
      }
      if (method === 'DELETE') {
        const { data: docs } = await supabase.from('legal_documents').select('storage_path').eq('location_id', id)
        const r = await supabase.from('lands').delete().eq('id', id).select('id')
        check(r)
        if (!r.data?.length) throw new ApiError('You do not have permission to delete this land.', 403)
        if (docs?.length) await supabase.storage.from('legal-documents').remove(docs.map((d) => d.storage_path))
        return ok(null, 204)
      }
    }
    if (seg[2] === 'beacons') {
      const bid = seg[3] ? num(seg[3]) : null
      if (method === 'GET' && !bid) return ok(check(await supabase.from('beacons').select('*').eq('location_id', id).order('beacon_number')))
      if (method === 'GET') return ok(check(await supabase.from('beacons').select('*').eq('id', bid!).single()))
      if (method === 'POST') return ok(check(await supabase.from('beacons').insert({ location_id: id, beacon_number: body.beacon_number, latitude: body.latitude, longitude: body.longitude, notes: body.notes ?? '' }).select().single()), 201)
      if (method === 'PATCH' || method === 'PUT') {
        const p: Record<string, unknown> = { updated_at: new Date().toISOString() }
        for (const k of ['beacon_number', 'latitude', 'longitude', 'notes']) if (body?.[k] !== undefined) p[k] = body[k]
        return ok(check(await supabase.from('beacons').update(p as never).eq('id', bid!).select().single()))
      }
      if (method === 'DELETE') { check(await supabase.from('beacons').delete().eq('id', bid!)); return ok(null, 204) }
    }
    if (seg[2] === 'legal-documents') {
      if (method === 'GET') return ok(await Promise.all(check(await supabase.from('legal_documents').select('*').eq('location_id', id).order('created_at', { ascending: false })).map(shapeDoc)))
      if (method === 'POST') {
        const user = await currentUser()
        const fd = body as FormData
        const file = fd.get('document_file') as File
        if (!file) throw new ApiError('A file is required.')
        const storagePath = `${id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, '_')}`
        const up = await supabase.storage.from('legal-documents').upload(storagePath, file, { contentType: file.type || undefined })
        if (up.error) throw new ApiError(friendly(up.error.message))
        const row = check(await supabase.from('legal_documents').insert({
          location_id: id, document_type: String(fd.get('document_type') || 'other'), document_name: String(fd.get('document_name') || file.name),
          storage_path: storagePath, file_size: file.size, uploaded_by: user.id, uploaded_by_email: user.email,
        }).select().single())
        return ok(await shapeDoc(row), 201)
      }
      if (method === 'DELETE') {
        const did = num(seg[3])
        const r = await supabase.from('legal_documents').delete().eq('id', did).select('storage_path')
        const rows = check(r)
        if (!rows.length) throw new ApiError('You do not have permission to delete this document.', 403)
        await supabase.storage.from('legal-documents').remove(rows.map((d) => d.storage_path))
        return ok(null, 204)
      }
    }
    if (seg[2] === 'terrain' && method === 'GET') {
      const land = check(await supabase.from('lands').select('id,title,area_sqm,polygon').eq('id', id).single())
      const ring = ringOf(land.polygon)
      if (!ring.length) throw new ApiError('This land has no boundary to analyse.')
      const t = await analyzeTerrain({ data: { coordinates: ring.slice(0, 200) } })
      return ok({ location_id: land.id, title: land.title, area_sqm: land.area_sqm, ...t })
    }
  }

  // ---------- agencies ----------
  if (seg[0] === 'agencies') {
    if (seg.length === 1 && method === 'GET') return ok(check(await supabase.rpc('my_agencies')))
    if (seg.length === 1 && method === 'POST') {
      const user = await currentUser()
      const name = String(body?.name ?? '').trim()
      if (!name) throw new ApiError('Agency name is required.')
      const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agency'}-${crypto.randomUUID().slice(0, 8)}`
      const row = check(await supabase.from('agencies').insert({ name, slug, created_by: user.id }).select().single())
      return ok({ ...row, my_role: 'admin', member_count: 1, record_count: 0 }, 201)
    }
    const aid = num(seg[1])
    if (seg.length === 2 && method === 'GET') {
      const all = check(await supabase.rpc('my_agencies')) as any[]
      const a = all.find((x) => x.id === aid)
      if (!a) throw new ApiError('Agency not found.', 404)
      return ok(a)
    }
    if (seg[2] === 'members') {
      const mid = seg[3] ? num(seg[3]) : null
      const shapeM = (m: any) => ({ ...m, invited_by_email: null })
      if (method === 'GET') return ok(check(await supabase.from('agency_memberships').select('*').eq('agency_id', aid).order('created_at', { ascending: false })).map(shapeM))
      if (method === 'POST') {
        const user = await currentUser()
        const email = String(body?.email ?? '').trim().toLowerCase()
        if (!email) throw new ApiError('Email is required.')
        const r = await supabase.from('agency_memberships').insert({ agency_id: aid, email, role: body.role ?? 'agent', status: 'invited', invited_by: user.id }).select().single()
        if (r.error?.code === '23505') throw new ApiError('This email is already a member of the agency.')
        return ok(shapeM(check(r)), 201)
      }
      if (method === 'PATCH') return ok(shapeM(check(await supabase.from('agency_memberships').update({ role: body.role }).eq('id', mid!).select().single())))
      if (method === 'DELETE') {
        const r = check(await supabase.from('agency_memberships').delete().eq('id', mid!).select('id'))
        if (!r.length) throw new ApiError('Only an Admin can remove members.', 403)
        return ok(null, 204)
      }
    }
    if (seg[2] === 'check-overlap' && method === 'POST') {
      const ring = ringOf(body?.polygon)
      if (ring.length < 3) throw new ApiError('A valid polygon with at least 3 vertices is required.')
      let q = supabase.from('lands').select('id,title,file_number,owner_name,area_sqm,polygon').eq('agency_id', aid)
      if (body.exclude_id) q = q.neq('id', body.exclude_id)
      const target = { type: 'Polygon' as const, coordinates: [ring] }
      const conflicts = check(await q).filter((r) => {
        const other = ringOf(r.polygon)
        if (other.length < 3) return false
        try { return booleanIntersects(target as any, { type: 'Polygon', coordinates: [other] } as any) } catch { return false }
      }).map(({ polygon: _p, ...r }) => r)
      return ok({ conflicts, count: conflicts.length })
    }
  }

  // ---------- sharing ----------
  if (seg[0] === 'sharing') {
    if (seg[1] === 'view' && method === 'GET') {
      const res = check(await supabase.rpc('view_shared_land', { _token: seg[2] })) as any
      if (res?.error === 'expired') throw new ApiError('This link has expired', 410)
      if (res?.error) throw new ApiError('Link not found', 404)
      return ok(res)
    }
    if (seg[1] === 'links') {
      const token = seg[2]
      if (!token && method === 'GET') return ok(check(await supabase.from('shared_links').select(`*, lands(${LAND_SELECT})`).order('created_at', { ascending: false })).map(shapeLink))
      if (!token && method === 'POST') {
        const user = await currentUser()
        const days = body?.expires_in_days
        const expires_at = days ? new Date(Date.now() + Number(days) * 86400000).toISOString() : null
        const row = check(await supabase.from('shared_links').insert({ location_id: body.location_id, created_by: user.id, expires_at }).select(`*, lands(${LAND_SELECT})`).single())
        await supabase.from('activity_logs').insert({ location_id: body.location_id, user_id: user.id, user_email: user.email, action: 'shared', details: 'Created share link' })
        return ok(shapeLink(row), 201)
      }
      if (token && seg[3] === 'revoke') { check(await supabase.from('shared_links').update({ is_active: false }).eq('token', token)); return ok({ message: 'Link revoked' }) }
      if (token && method === 'GET') return ok(shapeLink(check(await supabase.from('shared_links').select(`*, lands(${LAND_SELECT})`).eq('token', token).single())))
      if (token && method === 'DELETE') { check(await supabase.from('shared_links').delete().eq('token', token)); return ok(null, 204) }
    }
  }

  // ---------- reports ----------
  if (seg[0] === 'reports') {
    if (seg[1] === 'generate' && method === 'POST') {
      const user = await currentUser()
      const report = check(await supabase.from('reports').insert({ owner_id: user.id, location_id: body.location_id, status: 'processing' }).select().single())
      try {
        const land = check(await supabase.from('lands').select('*').eq('id', body.location_id).single())
        const blob = await buildReportPdf(land)
        const storagePath = `${user.id}/report_${report.id}.pdf`
        const up = await supabase.storage.from('reports').upload(storagePath, blob, { contentType: 'application/pdf', upsert: true })
        if (up.error) throw new Error(up.error.message)
        const done = check(await supabase.from('reports').update({ status: 'completed', storage_path: storagePath, completed_at: new Date().toISOString() }).eq('id', report.id).select('*, lands(title)').single())
        await supabase.from('activity_logs').insert({ location_id: body.location_id, user_id: user.id, user_email: user.email, action: 'exported', details: 'Generated PDF report' })
        return ok(await shapeReport(done), 201)
      } catch (e) {
        await supabase.from('reports').update({ status: 'failed', error_message: (e as Error).message }).eq('id', report.id)
        throw new ApiError('Report generation failed: ' + (e as Error).message)
      }
    }
    if (!seg[1] && method === 'GET') return ok(await Promise.all(check(await supabase.from('reports').select('*, lands(title)').order('created_at', { ascending: false })).map(shapeReport)))
    const rid = num(seg[1])
    if (seg[2] === 'download') {
      const r = check(await supabase.from('reports').select('storage_path').eq('id', rid).single())
      if (!r.storage_path) throw new ApiError('Report is not ready yet.')
      const dl = await supabase.storage.from('reports').download(r.storage_path)
      if (dl.error) throw new ApiError(dl.error.message)
      return ok(dl.data)
    }
    if (method === 'GET') return ok(await shapeReport(check(await supabase.from('reports').select('*, lands(title)').eq('id', rid).single())))
  }

  throw new ApiError(`Unsupported request: ${method} ${url}`, 404)
}

const apiClient = {
  get: <T = any>(url: string, opts?: Opts) => handle('GET', url, undefined, opts) as Promise<Res<T>>,
  post: <T = any>(url: string, body?: any, opts?: Opts) => handle('POST', url, body, opts) as Promise<Res<T>>,
  put: <T = any>(url: string, body?: any, opts?: Opts) => handle('PUT', url, body, opts) as Promise<Res<T>>,
  patch: <T = any>(url: string, body?: any, opts?: Opts) => handle('PATCH', url, body, opts) as Promise<Res<T>>,
  delete: <T = any>(url: string, opts?: Opts) => handle('DELETE', url, undefined, opts) as Promise<Res<T>>,
}

export default apiClient

/** Error shape the screens read (kept from the old HTTP client). */
export type AxiosError<T = { detail?: string }> = Error & { response?: { status: number; data?: T } }
