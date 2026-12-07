# LandLocator — Phase 1 security remediation review

## Status

The requested database authorization changes are applied. Database regressions and the signed-in document/public-sharing flow passed. This is a phase-specific handoff, **not a claim that the entire application is production-secure**. Map, offline-storage and usability fixes remain out of scope pending acceptance.

## Vulnerabilities addressed

| Issue | Enforcement and result |
| --- | --- |
| Share-link retargeting | PostgreSQL rejects changes to the land, creator, token and creation time. Personal owners and active agency admins/agents can create links; viewers and unrelated users cannot. |
| Stale public-link authorization | Every public read checks activation, expiration and the creator's current sharing permission. Membership and link rows are locked during the request to serialize against removal/revocation. Invalid links return an error object without land data. |
| Self-verification | All new lands start `pending`, including forged direct inserts. Only an active agency admin can change verification. PostgreSQL assigns verification provenance; clients cannot forge it. |
| Former creators retaining agency access | Agency records require current linked, active membership regardless of original creator, public flag or authorized-viewer email. Related beacons, documents, history, activity, report snapshots and storage use that same current authorization. |
| Former-member link lifecycle | Former-member links stop returning land. Agency admins can see/revoke other members' agency links, including after membership removal; they cannot extend or reactivate those links. |
| Pre-generated document URLs | Lists no longer generate or cache signed document URLs. Download clicks reselect the document under RLS, then storage rechecks registered-document access before issuing a 300-second URL. |
| Storage/source substitution | New document registrations must match the land's path. Report identifiers, owner and source are immutable; report paths must match their report/owner. |

### Public projection

The shared-reader returns only: land ID, title, description, polygon, square metres/hectares/acres, centre latitude/longitude, address, elevation, terrain, land use, verification status/source and beacon number/coordinates. It also returns a generic sharer label, share date and view count. It does **not** return account emails/IDs, owner contact details, registration IDs, document paths/URLs, activity logs or private membership data.

This retains the previous public boundary-sharing purpose; people creating a link intentionally expose these fields to anyone holding that token. Description text is user-supplied and may itself contain sensitive information.

Existing verification values were not rewritten or backfilled. An existing `verified` value without database-assigned agency provenance is presented as unattested/pending on public pages. Agency verification is explicitly distinguished from government title certification.

## Exact files changed across this phase

Application and documentation:

- `AGENTS.md`
- `roadmap.md`
- `src/api/axios.ts`
- `src/api/sharing.api.ts`
- `src/components/lands/LegalDocuments.tsx`
- `src/lib/document-download.ts` (new)
- `src/pages/share/SharedLandPage.tsx`
- `src/test/document-download.test.ts` (new)
- `docs/phase-1-security-review.md` (this report)

Database tooling/generated files:

- `drizzle.config.ts` (migration-tool change)
- `src/integrations/supabase/types.ts` (tool-regenerated)
- `drizzle/migrations/0005_phase1_authorization_hardening.sql`
- `drizzle/migrations/0006_phase1_share_counter_and_agency_read_guard.sql`
- `drizzle/migrations/0007_phase1_authorization_regressions.sql`
- `drizzle/migrations/0008_phase1_report_storage_identity.sql`
- `drizzle/migrations/meta/0005_snapshot.json`
- `drizzle/migrations/meta/0006_snapshot.json`
- `drizzle/migrations/meta/0007_snapshot.json`
- `drizzle/migrations/meta/0008_snapshot.json`
- `drizzle/migrations/meta/_journal.json`

An initial `src/test/security-phase1.test.ts` was removed after the local database connection proved unable to assume authenticated/anonymous roles. It was replaced by the role-capable PostgreSQL regression migration rather than weakening permissions to make the test connection work.

## Migrations and reversibility

All four migrations above were applied successfully through the database migration tool. No manual database execution is required for this connected environment. `0007` consists of automated assertions: every fixture and mutation is rolled back inside a nested subtransaction before success. Failure raises an exception and prevents application of that migration.

Use a **new forward migration**, not edits to applied history, for any rollback. The two provenance columns are additive and do not overwrite existing data. Do not restore the old insecure policies merely to roll back presentation changes. Take a database backup before any later security-policy reversal.

## Automated tests and observed results

### PostgreSQL authorization: passed

`0007_phase1_authorization_regressions.sql` executed successfully with 14 assertion groups against the connected database, using `SET LOCAL ROLE authenticated`/`anon` and isolated JWT claims. It verifies:

1. Personal owners cannot verify through direct updates.
2. Agency admins can verify and receive database-assigned attribution.
3. Forged new personal/agency verification is forced to pending.
4. Removed creators lose land, agency, beacons, history and activity access; admins still read the original record.
5. Removed members lose document-row and storage-object access.
6. Removed-member links return no land to anonymous and authenticated callers.
7. Admins can revoke another member's link, but cannot extend it.
8. Unrelated users cannot retrieve private documents/storage or create links for private lands.
9. Link land, creator and token cannot be changed.
10. Expired/revoked links return no land and revoked links cannot reactivate.
11. Agents cannot verify, forge provenance or detach agency records.
12. Viewers cannot share and pending invitations cannot read agency lands.
13. Inactive members lose report snapshots and stored report access.
14. The public projection has the exact approved allowlist and no personal sharer email.

The suite is retained as executable SQL in the migration file. It may be rerun through an authorized migration/test connection. The restricted sandbox connection cannot run role-switching tests; no grants were broadened to accommodate it. The final report-path tightening was applied after these 14 groups; a fresh report-generation browser check was not performed in this phase.

### Application tests: passed

`bunx vitest run --maxWorkers=2`: **5 files, 10 tests passed**. Two new download tests prove fresh permission lookup per download, exactly 300 seconds, and no signing after permission denial. The existing eight tests still pass.

### Real browser flow: passed

Using a separate test account and real requests:

- Created a temporary personal parcel; uploaded a PDF; confirmed it appeared in the document list.
- Confirmed listing/upload did not pre-generate a document URL.
- Clicked Download; confirmed the request used `expiresIn: 300` and the returned file began with `%PDF`.
- Created a share link through the normal interface; opened it anonymously and confirmed the owner-submitted/unattested label.
- Revoked it through the interface; reloaded the anonymous page and confirmed no land appeared.
- Removed temporary parcel, share link, document metadata and stored file; no browser page errors were observed in the successful run.

Both `legal-documents` and `reports` storage buckets were directly confirmed private. The latest recorded preview build was successful.

## Data preservation and verification limits

- The authorization migrations do not delete or bulk-update existing land, document, membership, history or relationship records.
- The SQL test suite rolls back its own data. A direct count confirmed zero remaining SQL fixtures in its reserved ID range.
- Browser checks deleted **only their newly-created test parcels/files and cascading test children**. Production application data was not intentionally edited or deleted.
- A pre-change integrity fingerprint was captured, but its temporary file disappeared across a sandbox restart before comparison. Therefore a byte-for-byte before/after proof for every existing row is **unavailable**; no unexpected production-data change is known, but that stronger claim is not verified.
- Failed browser attempts also used cleanup blocks that successfully removed their own temporary parcel/document fixtures.

## Remaining risks and limitations

1. **Signed URLs are bearer capabilities.** Already-issued URLs cannot be instantly revoked through membership RLS. New app-generated links last five minutes; previously generated hour-long links may remain usable until their original expiry. Previously downloaded documents cannot be recalled.
2. **Five minutes is enforced by the app, not a storage-service maximum.** An authorized caller with the public storage API may request a longer URL lifetime. A storage-wide TTL cap or authenticated download proxy would be a separate hardening step; this phase does not claim protection against that behavior.
3. **Already-loaded data can remain on screen.** Permission changes stop new authorized reads immediately after commit, not data already delivered to a browser. Public pages recheck every 30 seconds while active and on refocus; a previously displayed copy cannot be withdrawn.
4. **Existing unattested verification remains stored.** Public pages no longer treat it as agency verification; internal legacy badges may still show old values until a separate data-review policy is agreed. No silent backfill/downgrade was performed.
5. **Pre-existing storage paths were preserved.** Legacy malformed/unregistered paths may become inaccessible under the tightened rules; no bulk repair or production-document opening audit was performed.
6. **Invitation acceptance remains the existing sign-in linking mechanism.** Only active linked memberships authorize access; redesigning invitation acceptance was not part of this phase.
7. **Other audit issues remain out of scope.** GIS calculations, offline caches, dependency review, accessibility and broader security hardening have not been fixed here.

## Deployment and review actions

- **Database:** migrations are already applied to the connected environment shared by preview and the published app.
- **Application:** publish the current app version after reviewing this report so the public site receives the new download behavior and verification labels. Repository commits do not publish the app.
- **Data:** no manual cleanup/backfill is required or authorized. Review any legacy verification/path issues before planning a separate migration.
- **Next phase:** await explicit acceptance before map/offline/UI/usability remediation.