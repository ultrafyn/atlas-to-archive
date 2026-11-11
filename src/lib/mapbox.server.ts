const GATEWAY_URL = 'https://connector-gateway.lovable.dev/mapbox'

export async function mapboxRequest(path: string) {
  const gatewayKey = process.env.LOVABLE_API_KEY
  const connectionKey = process.env.MAPBOX_API_KEY
  if (!gatewayKey || !connectionKey) throw new Error('Mapbox connection is not configured.')
  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': connectionKey },
  })
  if (!response.ok) {
    const body = await response.text()
    console.error(`Mapbox request failed [${response.status}]: ${body}`)
    throw new Error(`Mapbox request failed [${response.status}]: ${body}`)
  }
  return response
}