# Cleaner UI/UX redesign for LandLocator

## Direction
- Colors: Navy Trust — deep navy `#0f1b3d`, navy `#1e3a5f`, steel blue accent `#3b6fa0`, mist `#e8edf3`; neutral whites/greys for surfaces; status colors (verified green, pending amber, rejected red) toned to match.
- Fonts: geometric sans — Outfit for headings, Manrope for body/UI text.
- Light + dark mode with a toggle (remembered per device; follows system on first visit).
- Calm look: more whitespace, soft 10–12px corners, subtle borders instead of heavy shadows, consistent icon set (lucide).

## Navigation
- New collapsible left side menu on all signed-in pages: Dashboard, Map, My Lands, Agency, plus Account at the bottom (profile, theme toggle, sign out).
- Collapses to an icon strip on desktop; becomes a slide-out menu on phones.
- Slim top bar with page title, breadcrumbs (e.g. Lands / Plot name) and search.
- The old floating menu drawer on the map is replaced by the side menu; map tools stay as a compact floating toolbar.

## Screens
- Sign in / Register / Forgot / Reset: split layout — form on one side, navy map-texture panel with short tagline on the other; single column on phones.
- Dashboard: summary cards (total lands, verified, pending, total area), recent activity list, quick actions (Draw new land, Open map).
- Map: full-height map beside the side menu; tidy floating toolbar (draw, measure, layers, my location); land details open in a clean right panel (bottom sheet on phones).
- My Lands: searchable, filterable table/card toggle with status badges and clear empty state.
- Land detail: header with name, status and actions (Share, Report, Edit); tabs for Overview, Beacons, Documents, History, Terrain.
- Agency: tabbed Members / Records / Verification queue with consistent tables.
- Shared land page: clean public view with mini map and key facts.
- Consistent dialogs (Share, Report), toasts, loading skeletons and empty states everywhere.

## Technical details
- Define Navy Trust tokens (light + dark) in `src/styles.css` using oklch; map legacy `tokens.css` variables onto the new tokens so untouched legacy classes inherit the new palette, then progressively replace legacy CSS on each redesigned screen with Tailwind + shadcn components.
- Load Outfit + Manrope via `<link>` in `__root.tsx`; `.dark` class toggled by a small theme hook (read in `useEffect` to avoid hydration mismatch).
- Use shadcn `Sidebar` (collapsible="icon") in a shared authenticated layout inside `AppShell`; active item via `useRouterState`.
- Mapbox style switches to a dark basemap when dark mode is on.
- No changes to data, permissions, or backend behavior.
- Verify each screen with Playwright screenshots in light and dark, desktop and mobile.
