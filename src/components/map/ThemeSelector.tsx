import type { Map } from 'mapbox-gl'
import { Palette, ChevronDown } from 'lucide-react'
import { useState } from 'react'

interface Theme {
  name: string
  style: string
  description: string
}

const MAPBOX_THEMES: Theme[] = [
  {
    name: 'Standard Light',
    style: 'mapbox://styles/mapbox/standard-lite',
    description: 'Clean light theme (3D buildings ✓)',
  },
  {
    name: 'Standard',
    style: 'mapbox://styles/mapbox/standard',
    description: 'Modern default (3D buildings ✓)',
  },
  {
    name: 'Satellite',
    style: 'mapbox://styles/mapbox/satellite-v9',
    description: 'Satellite imagery (3D buildings ✓)',
  },
  {
    name: 'Street',
    style: 'mapbox://styles/mapbox/streets-v12',
    description: 'Street map view (3D buildings ✓)',
  },
  {
    name: 'Outdoors',
    style: 'mapbox://styles/mapbox/outdoors-v12',
    description: 'Outdoor terrain (3D buildings ✓)',
  },
]

interface ThemeSelectorProps {
  map: Map | null
}

export const ThemeSelector = ({ map }: ThemeSelectorProps) => {
  const [open, setOpen] = useState(false)
  const [currentTheme, setCurrentTheme] = useState('Standard')
  const [lutIntensity, setLutIntensity] = useState(1)

  const handleThemeChange = (style: string, name: string) => {
    if (!map) return
    map.setStyle(style)
    setCurrentTheme(name)
    setOpen(false)
  }

  const applyLutTheme = (lutUrl: string) => {
    console.log(`LUT theme selected: ${lutUrl} (intensity: ${lutIntensity})`)
  }

  return (
    <div className="space-y-3">
      {/* Theme Selector Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full p-3 bg-white hover:bg-blue-50 rounded-lg shadow hover:shadow-lg border-2 border-gray-200 hover:border-blue-300 flex items-center justify-between transition-all font-medium text-gray-700"
          title="Change map theme"
        >
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-blue-600" />
            <span className="text-sm">{currentTheme}</span>
          </div>
          <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute top-14 left-0 right-0 bg-white rounded-lg shadow-xl z-20 border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {MAPBOX_THEMES.map((theme) => (
              <button
                key={theme.name}
                type="button"
                onClick={() => handleThemeChange(theme.style, theme.name)}
                className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-all border-b border-gray-100 last:border-b-0 flex items-start gap-3 ${
                  currentTheme === theme.name ? 'bg-blue-100' : 'text-gray-700'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div
                    className={`font-semibold ${
                      currentTheme === theme.name ? 'text-blue-700' : 'text-gray-900'
                    }`}
                  >
                    {theme.name}
                  </div>
                  <div className="text-xs text-gray-600">{theme.description}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* LUT Intensity Slider */}
      {currentTheme === 'Standard' && (
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="lut-intensity" className="text-xs font-semibold text-blue-900">
              Theme Intensity
            </label>
            <span className="text-xs font-bold text-blue-600">{Math.round(lutIntensity * 100)}%</span>
          </div>
          <input
            id="lut-intensity"
            type="range"
            min="0"
            max="100"
            value={lutIntensity * 100}
            onChange={(e) => {
              const newIntensity = parseInt(e.target.value) / 100
              setLutIntensity(newIntensity)
              applyLutTheme('/themes/custom-theme.png')
            }}
            className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <p className="text-xs text-blue-700 mt-2">Use a custom LUT for branded colors</p>
        </div>
      )}

      {/* LUT Upload Info */}
      <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded">
        <p className="font-semibold text-gray-700 mb-1">Custom Themes</p>
        <p>
          Create a LUT at{' '}
          <a
            href="https://www.mapbox.com/studio/themes/standard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Mapbox Theme Editor
          </a>{' '}
          and download the PNG
        </p>
      </div>
    </div>
  )
}
