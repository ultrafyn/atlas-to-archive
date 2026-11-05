import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SearchResult {
  // [lng, lat] (GeoJSON / Mapbox order)
  coordinates: [number, number]
  placeName: string
}

interface SearchState {
  lastSearch: SearchResult | null
  recentSearches: SearchResult[]
  setSearchResult: (coordinates: [number, number], placeName: string) => void
  addRecentSearch: (coordinates: [number, number], placeName: string) => void
  clearSearchResult: () => void
}

const MAX_RECENTS = 6

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      lastSearch: null,
      recentSearches: [],
      setSearchResult: (coordinates, placeName) =>
        set({ lastSearch: { coordinates, placeName } }),
      addRecentSearch: (coordinates, placeName) =>
        set((state) => {
          const entry: SearchResult = { coordinates, placeName }
          const deduped = state.recentSearches.filter((r) => r.placeName !== placeName)
          return { recentSearches: [entry, ...deduped].slice(0, MAX_RECENTS) }
        }),
      clearSearchResult: () => set({ lastSearch: null }),
    }),
    {
      name: 'search-store',
      // Only persist the recent searches; lastSearch is transient.
      partialize: (state) => ({ recentSearches: state.recentSearches }),
    }
  )
)
