import { X } from 'lucide-react'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  height?: 'auto' | 'medium' | 'full'
}

export const BottomSheet = ({
  open,
  onClose,
  title,
  children,
  height = 'auto',
}: BottomSheetProps) => {
  if (!open) return null

  const heightClass = height === 'full' ? 'max-h-[90vh]' : height === 'medium' ? 'max-h-[60vh]' : 'max-h-[75vh]'

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        role="button"
        tabIndex={0}
        aria-label="Close bottom sheet"
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      />

      {/* Bottom Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-3xl shadow-2xl transform transition-all duration-300 ease-out overflow-hidden flex flex-col ${
          heightClass
        } ${open ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {/* Handle bar indicator for swipe */}
        <div className="h-1 bg-gray-300 rounded-full mx-auto mt-3 mb-1 w-12" />

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              aria-label="Close"
              title="Close"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>
        )}

        {/* Content - scrollable */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </>
  )
}
