# LandLocator

A land boundary workspace: map, record, verify, document and share parcels of land, and navigate to them.

- **Live app:** https://atlas-to-archive.lovable.app
- **Preview / editor:** https://id-preview--2f2bda9d-2f48-42cd-9b86-ab640f6601a3.lovable.app

## What it does

- **Accounts** — sign up and sign in with email and password, Google, or Apple; password reset by email.
- **Map and drawing** — Mapbox map with search and coordinate entry, draw a boundary polygon, then save it as a land record.
- **Land records** — My Lands list and a detail page showing the boundary, area, address, elevation, terrain, owner details, verification status and government references.
- **Automatic enrichment** — on save, the boundary is reverse-geocoded to an address and analysed for area, elevation and terrain difficulty.
- **Legal documents** — upload survey plans, title deeds and certificates to a land, then open or remove them.
- **PDF reports** — generate a paginated land report with the boundary diagram and every boundary coordinate.
- **Sharing** — publish a land to a share link, restrict it to specific viewer emails, or keep it private.
- **Agency portal** — create an agency, invite members as admin/agent/viewer, add records, and verify or report them; overlapping boundaries are flagged.
- **History and activity** — boundary changes are kept as version history, plus beacons, view counts and an activity log.
- **Directions and journeys** — get a route to a land and start live GPS journey tracking with remaining distance and arrival notice.
- **Offline tolerance** — a network warning bar and an IndexedDB queue that retries unsaved lands when the connection returns.

## Pages

| Path | Screen |
| --- | --- |
| `/` | Landing |
| `/dashboard` | Workspace summary: totals, verification breakdown, recent lands |
| `/lands` | My Lands list |
| `/lands/:id` | Land detail |
| `/map` | Map, drawing tools, search, directions, journey tracking |
| `/agency` | Agency portal: records, members, invites |
| `/share/:token` | Publicly shared land |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Auth |

## Architecture

The app was ported from a Django REST + React project. The frontend screens were kept; the HTTP backend was replaced by Lovable Cloud (Postgres with row-level security, storage, auth).

- **Framework** — TanStack Start v1 (React 19, Vite, TypeScript), file-based routes in `src/routes`.
- **Routes are wrappers only** — each route renders a screen from `src/pages` through `clientPage()`, so Mapbox and IndexedDB code never runs during server rendering.
- **`src/api/axios.ts`** — compatibility client. The ported screens still call the old REST paths (e.g. `apiClient.get('/api/lands/')`); each path is answered here by Cloud. Add new data access there, or call the Cloud client directly. There is no HTTP backend to reintroduce.
- **`src/stores`** — Zustand stores for auth, map, polygons, beacons, directions, search and network state. Journey activation lives in the directions store; GPS tracking belongs to the map page, so leaving the land detail page preserves the route and starts tracking after the page changes.
- **`src/lib/geo.functions.ts`** — authenticated server functions for reverse geocoding, terrain analysis and directions. Mapbox and Google calls run through `src/lib/mapbox.server.ts` and the connector gateway, so private keys never reach the browser; only map rendering uses the public browser token.
- **`src/lib/land-report.ts`** — client-safe PDF generator with pagination and full boundary coordinates, so long records do not silently lose content.
- **Database** — `lands`, `agencies`, `agency_memberships`, `profiles`, `beacons`, `legal_documents`, `activity_logs`, `polygon_history`, `land_views`, `shared_links`, `reports`, `authorized_viewers`. Migrations live in `drizzle/migrations`.
- **Authorization** — enforced by row-level security (owner, agency role, authorized viewer email, public). UI checks are cosmetic only.
- **Map keys** — read from server secrets through `getPublicMapConfig` into `src/lib/runtime-config.ts`, so they can be rotated without a code change.
- **Styling** — Tailwind v4 plus the original legacy stylesheets in `src/legacy-styles`. Theme tokens live in `src/styles.css` (Navy Trust palette, Outfit/Manrope, light and dark). Signed-in screens render inside `src/components/layout/AppLayout.tsx` (sidebar + top bar); auth screens use `AuthLayout`.

## Getting started

Requires Node.js. The project uses `bun` (a `bun.lock` is committed); `npm` works too.

```sh
git clone <this-repository-url>
cd landlocator
bun install
bun run dev
```

Then open the printed local URL.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run preview` | Serve the built app |
| `bun run test` | Run the vitest suite |
| `bun run lint` | ESLint |
| `bun run format` | Prettier |

## Configuration

- **Cloud** — backend URL and publishable key come from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`, generated by Lovable. Do not edit these by hand.
- **Server secrets** — `MAPBOX_API_KEY` (from the Mapbox connector), `MAPBOX_PUBLIC_TOKEN`, `GOOGLE_MAPS_API_KEY`, and `LOVABLE_API_KEY` for the gateway. Add them in Project Settings → Secrets; never commit them.
- **Auth providers** — email/password, Google and Apple are enabled on the backend.

## Tests

`src/test` covers the flows that were verified by hand: routing, journey navigation and activation, save-land behaviour (including the offline queue), and PDF report generation.

```sh
bun run test
```

## Not yet done

- **Old data** — the sample users and lands from the original archive were deliberately not imported; the app starts empty. Production data can be imported later from CSV/JSON exports.
- **Real outdoor journey** — GPS tracking was verified with simulated movement; a real walk or drive on a phone still needs a field test.
- **Left out on purpose** — installable offline (PWA) support, GeoJSON/KML boundary upload, and the old admin console.

## Working on this project

`AGENTS.md` holds the architecture rules that keep the port working (route wrappers, the compatibility client, RLS as the source of truth, server-side map routing, the report generator). Read it before changing data access, routing, or the map.
