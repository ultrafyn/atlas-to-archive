import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Publishable map keys (safe for the browser) kept as project secrets so they can be rotated. */
export const getPublicMapConfig = createServerFn({ method: "GET" }).handler(async () => {
  return {
    mapboxToken: process.env.MAPBOX_PUBLIC_TOKEN ?? "",
    googleMapsKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
  };
});

const ZOOM = 14;

function tileCoords(lon: number, lat: number) {
  const n = 2 ** ZOOM;
  const latRad = (lat * Math.PI) / 180;
  const wx = ((lon + 180) / 360) * n;
  const wy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const x = Math.floor(wx);
  const y = Math.floor(wy);
  return {
    x,
    y,
    px: Math.max(0, Math.min(255, Math.floor((wx - x) * 256))),
    py: Math.max(0, Math.min(255, Math.floor((wy - y) * 256))),
  };
}

export function terrainDifficulty(range: number) {
  if (range < 50) return "flat";
  if (range < 200) return "rolling";
  if (range < 500) return "hilly";
  return "mountainous";
}

/** Elevation profile for polygon vertices using Mapbox Terrain-RGB tiles (ported from the old terrain service). */
export const analyzeTerrain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ coordinates: z.array(z.tuple([z.number().min(-180).max(180), z.number().min(-85).max(85)])).min(1).max(500) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { mapboxRequest } = await import('@/lib/mapbox.server');
    const UPNG = (await import("upng-js")).default;
    const tiles = new Map<string, Uint8Array | null>();
    const profile = [];
    for (let i = 0; i < data.coordinates.length; i++) {
      const [lon, lat] = data.coordinates[i];
      const t = tileCoords(lon, lat);
      const key = `${t.x}/${t.y}`;
      if (!tiles.has(key)) {
          const res = await mapboxRequest(`v4/mapbox.terrain-rgb/${ZOOM}/${key}.pngraw`);
          const img = UPNG.decode(await res.arrayBuffer());
          tiles.set(key, new Uint8Array(UPNG.toRGBA8(img)[0]));
      }
      const rgba = tiles.get(key);
      if (!rgba) throw new Error('Elevation data is unavailable for this location.');
      let elevation = 0;
      {
        const o = (t.py * 256 + t.px) * 4;
        elevation = -10000 + (rgba[o] * 65536 + rgba[o + 1] * 256 + rgba[o + 2]) * 0.1;
      }
      profile.push({ vertex: i, latitude: lat, longitude: lon, elevation_m: Math.round(elevation * 10) / 10 });
    }
    const vals = profile.map((p) => p.elevation_m);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const stats = { min, max, avg: vals.reduce((a, b) => a + b, 0) / vals.length, range: max - min };
    return { elevation_profile: profile, elevation_stats: stats, terrain_difficulty: terrainDifficulty(stats.range) };
  });

export const reverseGeocode = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ longitude: z.number().min(-180).max(180), latitude: z.number().min(-90).max(90) }).parse(d))
  .handler(async ({ data }) => {
    const { mapboxRequest } = await import('@/lib/mapbox.server')
    const response = await mapboxRequest(`geocoding/v5/mapbox.places/${data.longitude},${data.latitude}.json?types=neighborhood,locality,place,district,region,country&limit=1`)
    const result = await response.json() as { features?: { place_name: string }[] }
    return result.features?.[0]?.place_name ?? ''
  })

export const getDirections = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    start: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    end: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    profile: z.enum(['driving', 'walking', 'cycling']),
  }).parse(d))
  .handler(async ({ data }) => {
    const { mapboxRequest } = await import('@/lib/mapbox.server')
    const response = await mapboxRequest(`directions/v5/mapbox/${data.profile}/${data.start.join(',')};${data.end.join(',')}?steps=true&geometries=geojson&overview=full`)
    const result = await response.json() as import('@/api/directions.api').DirectionResponse & { message?: string }
    if (result.code !== 'Ok' || !result.routes?.length) throw new Error(result.message || `Route not found: ${result.code}`)
    return { ...result, routes: result.routes.map(route => ({ ...route, steps: (route.legs ?? []).flatMap(leg => leg.steps.map(step => ({ ...step, instruction: step.maneuver.instruction }))) })) }
  })
