import { AlertTriangle } from 'lucide-react'
import type { ConflictRecord } from '@/api/agency.api'

interface Props {
  conflicts: ConflictRecord[]
}

export function ConflictBanner({ conflicts }: Props) {
  if (conflicts.length === 0) return null

  return (
    <div className="conflict-banner" role="alert">
      <AlertTriangle size={18} strokeWidth={2.5} className="conflict-banner-icon" />
      <div className="conflict-banner-body">
        <p className="conflict-banner-title">
          {conflicts.length === 1
            ? 'Conflict detected: this parcel overlaps an existing record'
            : `Conflict detected: this parcel overlaps ${conflicts.length} existing records`}
        </p>
        <ul className="conflict-banner-list">
          {conflicts.map((c) => (
            <li key={c.id}>
              <strong>{c.file_number || `#${c.id}`}</strong>
              {c.owner_name ? ` — ${c.owner_name}` : ''}
              {c.title ? ` (${c.title})` : ''}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
