import { Menu, Navigation, Box } from 'lucide-react'

interface FloatingActionButtonsProps {
  onMenuClick: () => void
  onDirectionsClick: () => void
  on3DClick: () => void
  enable3D: boolean
  menuOpen: boolean
  directionsEnabled: boolean
}

export const FloatingActionButtons = ({
  onMenuClick,
  onDirectionsClick,
  on3DClick,
  enable3D,
  menuOpen,
  directionsEnabled,
}: FloatingActionButtonsProps) => {
  return (
    <>
      {/* Top-left Hub: Menu & Directions */}
      <div className="fixed top-6 left-6 z-50 pointer-events-auto">
        <div className="flex items-center gap-2 p-2 rounded-full bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg transition-all hover:shadow-xl">
          {/* Menu Button */}
          <button
            type="button"
            onClick={onMenuClick}
            title={menuOpen ? 'Close menu' : 'Open menu'}
            className={`p-3 rounded-full transition-all transform hover:-translate-y-0.5 ${
              menuOpen
                ? 'bg-teal-700 text-white'
                : 'bg-transparent text-slate-600 hover:bg-teal-50'
            }`}
          >
            <Menu size={22} />
          </button>

          <div className="w-px h-6 bg-slate-200" />

          {/* Directions Button */}
          <button
            type="button"
            onClick={onDirectionsClick}
            title={directionsEnabled ? 'Close directions' : 'Get directions'}
            className={`p-3 rounded-full transition-all transform hover:-translate-y-0.5 ${
              directionsEnabled
                ? 'bg-teal-700 text-white'
                : 'bg-transparent text-slate-600 hover:bg-teal-50'
            }`}
          >
            <Navigation size={22} />
          </button>
        </div>
      </div>

      {/* Top-right Hub: 3D Toggle */}
      <div className="fixed top-6 right-6 z-50 pointer-events-auto">
        <div className="flex items-center gap-2 p-2 rounded-full bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg transition-all hover:shadow-xl">
          <button
            type="button"
            onClick={on3DClick}
            title={enable3D ? 'Disable 3D' : 'Enable 3D'}
            className={`p-3 rounded-full transition-all transform hover:-translate-y-0.5 ${
              enable3D
                ? 'bg-teal-700 text-white'
                : 'bg-transparent text-slate-600 hover:bg-teal-50'
            }`}
          >
            <Box size={22} />
          </button>
        </div>
      </div>
    </>
  )
}
