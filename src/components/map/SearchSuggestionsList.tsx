import type { PlaceSuggestion } from '@/utils/geocode'

interface SearchSuggestionsListProps {
  suggestions: PlaceSuggestion[]
  onSelect: (suggestion: PlaceSuggestion) => void
  activeIndex?: number
}

export const SearchSuggestionsList = ({ suggestions, onSelect, activeIndex = -1 }: SearchSuggestionsListProps) => {
  if (suggestions.length === 0) {
    return null
  }

  return (
    <div className="search-suggestions-list" role="listbox">
      {suggestions.map((s, idx) => (
        <button
          key={s.id || idx}
          type="button"
          role="option"
          aria-selected={idx === activeIndex}
          // onMouseDown fires before the input blur so the click isn't lost.
          onMouseDown={(e) => {
            e.preventDefault()
            onSelect(s)
          }}
          className={`search-suggestion-item ${idx === activeIndex ? 'active' : ''}`}
        >
          <div className="search-suggestion-text">{s.name}</div>
          {s.full && <div className="search-suggestion-place">{s.full}</div>}
        </button>
      ))}
    </div>
  )
}
