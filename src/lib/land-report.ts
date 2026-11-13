import { jsPDF } from 'jspdf'
import type { SavedLocation } from '@/api/lands.api'

/** Paginated PDF built locally; no land information is sent to another service. */
export function createLandReport(land: SavedLocation, ring: [number, number][]) {
  const doc = new jsPDF()
  let y = 20
  const nextPage = (height: number) => {
    if (y + height > 274) { doc.addPage(); y = 20 }
  }
  const text = (value: string, size = 11, bold = false) => {
    doc.setFontSize(size)
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    for (const line of doc.splitTextToSize(value, 180) as string[]) {
      nextPage(7); doc.text(line, 14, y); y += 7
    }
  }
  text('Land Report', 20, true)
  text(land.title, 14, true)
  y += 5
  const rows: [string, string][] = [
    ['Address', land.human_readable_address || 'Not set'],
    ['Area', `${Number(land.area_sqm).toFixed(0)} m² / ${land.area_hectares} ha / ${land.area_acres} acres`],
    ['Centre (latitude, longitude)', `${Number(land.center_lat).toFixed(6)}, ${Number(land.center_lon).toFixed(6)}`],
    ['Elevation', land.terrain_difficulty || land.elevation_m ? `${land.elevation_m} m` : 'Not set'],
    ['Terrain', land.terrain_difficulty || 'Not set'],
    ['Land use', land.primary_land_use || 'Not set'],
    ['Verification', land.verification_status_display || land.verification_status || 'Pending Review'],
    ['Registration ID', land.government_registration_id || 'Not set'],
    ['File number', land.file_number || 'Not set'],
    ['Owner (deed)', land.owner_name || 'Not set'],
  ]
  for (const [label, value] of rows) text(`${label}: ${value}`)
  if (land.description) { y += 4; text('Description', 12, true); text(land.description) }
  if (ring.length) {
    nextPage(100)
    y += 5; text('Mapped boundary', 12, true)
    const minX = Math.min(...ring.map(p => p[0])), minY = Math.min(...ring.map(p => p[1]))
    const width = Math.max(...ring.map(p => p[0])) - minX
    const height = Math.max(...ring.map(p => p[1])) - minY
    const scale = Math.min(160 / (width || 1), 65 / (height || 1))
    const points = ring.map(([lon, lat]) => [24 + (lon - minX) * scale, y + 65 - (lat - minY) * scale])
    for (let i = 1; i < points.length; i++) doc.line(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1])
    y += 75
    text('Boundary vertices (latitude, longitude)', 12, true)
    const vertices = ring.slice(0, -1)
    vertices.forEach(([lon, lat], i) => text(`${i + 1}. ${lat.toFixed(6)}, ${lon.toFixed(6)}`))
  }
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(8)
    doc.text(`LandLocator / ${new Date().toLocaleDateString()} / Page ${i} of ${pages}`, 14, 288)
  }
  return doc
}