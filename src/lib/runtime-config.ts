// Map keys loaded once at startup from the server (see geo.functions.ts).
let mapboxToken = "";
let googleMapsKey = "";

export function setRuntimeConfig(cfg: { mapboxToken: string; googleMapsKey: string }) {
  mapboxToken = cfg.mapboxToken;
  googleMapsKey = cfg.googleMapsKey;
}
export const getMapboxToken = () => mapboxToken;
export const getGoogleMapsKey = () => googleMapsKey;
