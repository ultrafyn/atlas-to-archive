declare module '@mapbox/mapbox-gl-draw' {
  import type { IControl, Map as MapboxMap } from 'mapbox-gl';

  export interface DrawOptions {
    displayControlsDefault?: boolean;
    controls?: {
      polygon?: boolean;
      trash?: boolean;
      [key: string]: boolean | undefined;
    };
  }

  class MapboxDraw implements IControl {
    constructor(options?: DrawOptions);
    onAdd(map: MapboxMap): HTMLElement;
    onRemove(): void;
    getAll(): { type: string; features: unknown[] };
    create(data: unknown): string[];
    update(data: unknown): string[];
    delete(ids: string[]): MapboxDraw;
    deleteAll(): MapboxDraw;
    set(data: unknown): string[];
    get(id: string): unknown;
    getFeatureIdsAt(point: { x: number; y: number }): string[];
    on(event: string, callback: () => void): MapboxDraw;
    off(event: string, callback: () => void): MapboxDraw;
  }

  export default MapboxDraw;
}
