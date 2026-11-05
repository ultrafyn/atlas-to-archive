import type { Map } from 'mapbox-gl'
import { logger } from './logger'

export function enable3DBuildings(map: Map) {
  try {
    logger.api('Attempting to enable 3D buildings')

    if (!map.isStyleLoaded()) {
      logger.api('Map style not loaded yet, retrying')
      map.once('styledata', () => enable3DBuildings(map))
      return
    }

    const source = map.getSource('composite')
    if (!source) {
      logger.api('Composite source not available')
    }

    ['3d-buildings-outline', '3d-buildings', '3d-buildings-shadow'].forEach(layerId => {
      if (map.getLayer(layerId)) {
        map.removeLayer(layerId)
      }
    })

    const layers = map.getStyle().layers || []
    let insertBefore = layers[layers.length - 1]?.id

    for (const layer of layers) {
      if (layer.id === 'waterway' || layer.type === 'symbol') {
        insertBefore = layer.id
        break
      }
    }

    if (!source) {
      logger.api('Composite source not found - 3D buildings unavailable for this style')
      alert('3D Buildings are only available with certain map styles. Try switching to "Standard" or "Street" theme.')
      return
    }

    try {
      map.addLayer(
        {
          id: '3d-buildings-shadow',
          source: 'composite',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 13,
          paint: {
            'fill-extrusion-color': '#000000',
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.15,
          },
        },
        insertBefore
      )
      logger.success('Shadow layer added')
    } catch (e) {
      logger.api('Could not add shadow layer', e)
    }

    try {
      map.addLayer(
        {
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 13,
          paint: {
            'fill-extrusion-color': [
              'interpolate',
              ['linear'],
              ['get', 'height'],
              0, '#d0d0d0',
              50, '#b8b8b8',
              100, '#a0a0a0',
              200, '#888888',
              500, '#707070',
            ],
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.75,
            'fill-extrusion-vertical-gradient': true,
          },
        },
        '3d-buildings-shadow'
      )
      logger.success('Main buildings layer added')
    } catch (e) {
      logger.api('Could not add buildings layer', e)
    }

    try {
      map.addLayer(
        {
          id: '3d-buildings-outline',
          source: 'composite',
          'source-layer': 'building',
          type: 'line',
          minzoom: 13,
          paint: {
            'line-color': '#999999',
            'line-width': 0.5,
            'line-opacity': 0.3,
          },
        },
        '3d-buildings'
      )
      logger.success('Outline layer added')
    } catch (e) {
      logger.api('Could not add outline layer', e)
    }

    logger.success('3D Buildings enabled')
  } catch (error) {
    logger.error('Failed to enable 3D buildings', error)
    alert('3D Buildings are not available for this map style. Try switching to a different theme.')
  }
}

export function disable3DBuildings(map: Map) {
  try {
    const layersToRemove = ['3d-buildings-outline', '3d-buildings', '3d-buildings-shadow']
    for (const layerId of layersToRemove) {
      if (map.getLayer(layerId)) {
        map.removeLayer(layerId)
      }
    }
  } catch (error) {
    logger.api('Error disabling 3D buildings', error)
  }
}
