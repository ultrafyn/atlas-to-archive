import { X, Navigation, Share2, MapPin, Image as ImageIcon, Car, Footprints, Bike, Repeat2, Play, Loader } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useSearchStore } from '@/stores/search.store'
import { useDirectionsStore } from '@/stores/directions.store'
import { useGetDirections } from '@/hooks/useDirections'
import { LocationSearchField } from './LocationSearchField'
import { toast } from 'sonner'

export const LocationDetailsBottomSheet = () => {
  const { lastSearch, clearSearchResult } = useSearchStore()
  const [activeTab, setActiveTab] = useState<'directions' | 'gallery'>('directions')
  const sheetRef = useRef<HTMLDivElement>(null)
  const [sheetHeight, setSheetHeight] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const dragStartY = useRef<number>(0)

  // Directions store
  const startPoint = useDirectionsStore((state) => state.startPoint)
  const endPoint = useDirectionsStore((state) => state.endPoint)
  const profile = useDirectionsStore((state) => state.profile)
  const mode = useDirectionsStore((state) => state.mode)
  const isLoading = useDirectionsStore((state) => state.isLoading)

  const setStartPoint = useDirectionsStore((state) => state.setStartPoint)
  const setEndPoint = useDirectionsStore((state) => state.setEndPoint)
  const setProfile = useDirectionsStore((state) => state.setProfile)
  const setMode = useDirectionsStore((state) => state.setMode)

  const getDirections = useGetDirections()
  const calculateDirections = getDirections.mutate

  // Auto-calculate route whenever start, end, or profile changes
  useEffect(() => {
    if (startPoint && endPoint) {
      calculateDirections({ start: startPoint, end: endPoint, profile }, {
        onSuccess: () => setMode('route-ready')
      })
    } else {
      setMode('select-start')
    }
  }, [startPoint, endPoint, profile, calculateDirections, setMode])

  // Seed the destination from the searched place; the user can change it.
  const searchKey = lastSearch ? lastSearch.coordinates.join(',') : ''
  useEffect(() => {
    if (lastSearch?.coordinates) {
      setEndPoint(lastSearch.coordinates)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey])

  const handleClose = () => {
    clearSearchResult()
  }

  const handleCalculateRoute = async () => {
    if (startPoint && endPoint) {
      await getDirections.mutateAsync({ start: startPoint, end: endPoint, profile })
      setMode('route-ready')
    }
  }

  const handleStartJourney = () => {
    toast.success('Starting navigation...')
    // Here we would typically trigger the map to enter "Navigation Mode"
    // and potentially open the native maps app if preferred.
  }

  const handleSwapPoints = () => {
    if (startPoint && endPoint) {
      setStartPoint(endPoint)
      setEndPoint(startPoint)
    }
  }

  const profileIcons = {
    driving: <Car size={16} />,
    walking: <Footprints size={16} />,
    cycling: <Bike size={16} />,
  }

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true)
    dragStartY.current = 'touches' in e ? e.touches[0].clientY : e.clientY
  }

  useEffect(() => {
    if (!isDragging) return

    const handleDragMove = (e: MouseEvent | TouchEvent) => {
      if (!sheetRef.current) return

      const currentY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY
      const diff = dragStartY.current - currentY
      const viewportHeight = window.innerHeight
      const newHeight = Math.max(20, Math.min(85, sheetHeight + (diff / viewportHeight) * 100))

      setSheetHeight(newHeight)
    }

    const handleDragEnd = () => {
      setIsDragging(false)
      // Close sheet if dragged below 25% height
      if (sheetHeight < 25) {
        handleClose()
      }
    }

    document.addEventListener('mousemove', handleDragMove)
    document.addEventListener('touchmove', handleDragMove)
    document.addEventListener('mouseup', handleDragEnd)
    document.addEventListener('touchend', handleDragEnd)

    return () => {
      document.removeEventListener('mousemove', handleDragMove)
      document.removeEventListener('touchmove', handleDragMove)
      document.removeEventListener('mouseup', handleDragEnd)
      document.removeEventListener('touchend', handleDragEnd)
    }
  }, [isDragging, sheetHeight])

  const handleShare = async () => {
    if (!lastSearch) return

    const text = `Check out this location: ${lastSearch.placeName}\nCoordinates: ${lastSearch.coordinates[0].toFixed(6)}, ${lastSearch.coordinates[1].toFixed(6)}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: lastSearch.placeName,
          text: text,
        })
        toast.success('Location shared!')
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          toast.error('Failed to share location')
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(text)
        toast.success('Location copied to clipboard!')
      } catch {
        toast.error('Failed to copy location')
      }
    }
  }

  if (!lastSearch) {
    return null
  }

  return (
    <div className="location-details-overlay">
      {/* Backdrop */}
      <div className="location-details-backdrop" />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className="location-details-sheet"
        style={{ '--sheet-height': `${sheetHeight}vh` } as React.CSSProperties}
      >
        {/* Drag Handle */}
        <div
          className="location-details-drag-handle"
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          title="Drag to adjust"
        />
        {/* Header */}
        <div className="location-details-header">
          <div className="location-details-header-content">
            <MapPin size={20} className="location-details-icon" />
            <div className="location-details-title-section">
              <h3 className="location-details-title">{lastSearch.placeName}</h3>
              <p className="location-details-coords">
                {lastSearch.coordinates[0].toFixed(6)}, {lastSearch.coordinates[1].toFixed(6)}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="location-details-close-btn"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="location-details-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('directions')}
            className={`location-details-tab ${activeTab === 'directions' ? 'active' : ''}`}
          >
            <Navigation size={18} />
            Directions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gallery')}
            className={`location-details-tab ${activeTab === 'gallery' ? 'active' : ''}`}
          >
            <ImageIcon size={18} />
            Gallery
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="location-details-tab"
            title="Share location"
          >
            <Share2 size={18} />
            Share
          </button>
        </div>

        {/* Content */}
        <div className="location-details-content">
          {activeTab === 'directions' && (
            <div className="location-details-directions">
              <div className="location-details-section">
                <h4 className="location-details-section-title">Get Directions to {lastSearch.placeName}</h4>

                {/* Start Point — name or coordinates */}
                <div className="location-details-subsection">
                  <label className="location-details-label">Start Point</label>
                  <LocationSearchField
                    placeholder="Search a place or enter coordinates"
                    ariaLabel="Start point"
                    showMyLocation
                    onResolve={(lngLat) => setStartPoint(lngLat)}
                    onClear={() => setStartPoint(null)}
                  />
                </div>

                {/* Destination — defaults to the searched place, editable */}
                <div className="location-details-subsection">
                  <label className="location-details-label">Destination</label>
                  <LocationSearchField
                    placeholder="Search a place or enter coordinates"
                    ariaLabel="Destination"
                    initialText={lastSearch.placeName}
                    onResolve={(lngLat) => setEndPoint(lngLat)}
                    onClear={() => setEndPoint(null)}
                  />
                </div>

                {/* Profile Selection */}
                {mode !== 'route-ready' && (
                  <div className="location-details-profile-buttons">
                    {(['driving', 'walking', 'cycling'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setProfile(p)}
                        className={`location-details-profile-button ${profile === p ? 'active' : ''}`}
                      >
                        {profileIcons[p]}
                        <span>{p}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Loading indicator for auto-calculation */}
                {isLoading && (
                  <div className="flex items-center justify-center gap-2 py-2 text-xs text-teal-600 font-medium animate-pulse">
                    <Loader size={12} className="animate-spin" /> Calculating best route...
                  </div>
                )}

                {/* Reverse Route Button */}
                {mode === 'route-ready' && (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleSwapPoints}
                      className="flex-1 py-3 rounded-xl bg-white text-teal-700 border border-teal-200 font-bold hover:bg-teal-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Repeat2 size={16} />
                      Reverse
                    </button>
                    <button
                      type="button"
                      onClick={handleStartJourney}
                      className="flex-[2] py-3 rounded-xl bg-teal-700 text-white font-bold hover:bg-teal-800 transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      <Play size={16} fill="currentColor" />
                      Start Journey
                    </button>
                  </div>
                )}

                {!startPoint && (
                  <div className="location-details-hint">
                    📍 Enter your start point or use the directions panel to set it
                  </div>
                )}
              </div>

              <div className="location-details-section">
                <h4 className="location-details-section-title">Location Details</h4>
                <div className="location-details-grid">
                  <div className="location-details-grid-item">
                    <span className="location-details-grid-label">Latitude</span>
                    <span className="location-details-grid-value">
                      {lastSearch.coordinates[1].toFixed(6)}
                    </span>
                  </div>
                  <div className="location-details-grid-item">
                    <span className="location-details-grid-label">Longitude</span>
                    <span className="location-details-grid-value">
                      {lastSearch.coordinates[0].toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="location-details-gallery">
              <div className="location-details-gallery-placeholder">
                <ImageIcon size={48} className="location-details-gallery-icon" />
                <p className="location-details-gallery-text">
                  No images available for this location yet.
                </p>
                <p className="location-details-gallery-subtext">
                  Images from users who've visited this location will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
