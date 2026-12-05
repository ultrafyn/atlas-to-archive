<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Ported LandLocator screens live in `src/pages`, `src/components`, `src/hooks`, `src/stores`; routes in `src/routes` only wrap them with `clientPage()` so Mapbox/IndexedDB code loads in the browser only (these libraries break SSR).
- `src/api/axios.ts` is a compatibility client that serves the old REST paths from Lovable Cloud; add new data access there or call the Cloud client directly — never reintroduce an HTTP backend.
- Access control lives in database RLS (owner, agency role admin/agent/viewer, authorized-viewer email, public); UI checks are cosmetic.
- Map keys come from server secrets via `getPublicMapConfig` into `src/lib/runtime-config.ts`, so they can be rotated without code changes.
- Navigation in ported screens uses `src/lib/router-compat.tsx` (string paths on TanStack Router).
- Legacy CSS (`src/legacy-styles`) is linked as plain stylesheets after Tailwind to keep the original look; TS strictness flags were relaxed to match the source project.
- Theme lives in `src/styles.css`: it overrides legacy `--color-*` tokens and remaps Tailwind teal/slate/gray scales (flipped under `.dark`), so un-rewritten legacy screens follow the current palette and dark mode.
- Signed-in pages render inside `src/components/layout/AppLayout.tsx` (sidebar + top bar) via `AppShell`; auth pages use `AuthLayout`. Keep page-level navbars out of pages.
- Modern dashboard and workspace chrome opt out of legacy resets and typography through scoped marker classes; do not exempt ported page bodies, which still depend on legacy styling.
- Mapbox geocoding, terrain and directions run through authenticated server functions and the connector gateway; only map rendering uses the public browser token, so private credentials never reach the browser.
- PDF reports use a dedicated client-safe generator with pagination and boundary coordinates, so long records do not silently lose content.
- Journey activation lives in the shared directions store and GPS tracking belongs to the map page, so navigation from land details preserves the route and starts tracking after the page changes.
- Agency-resource access requires linked active membership, never creator ownership; share readers reauthorize the link creator in PostgreSQL on every request to prevent stale access.
- Verification provenance is assigned only by the database to active agency admins; legacy unattested statuses never count as agency verification on public pages.
- Document lists never contain signed URLs; download clicks reselect the document under RLS and request a five-minute storage URL to limit retained access.
