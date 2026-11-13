import { useMemo, useState } from 'react'
import { useNavigate } from '@/lib/router-compat'
import { Search, Plus, FileText, Loader, ChevronUp, ChevronDown, Inbox } from 'lucide-react'
import type { SavedLocation } from '@/api/lands.api'
import { VerificationBadge } from '@/components/shared/VerificationBadge'

interface Props {
  records: SavedLocation[]
  isLoading: boolean
  search: string
  onSearch: (value: string) => void
  onAddRecord: () => void
  canEdit: boolean
  onVerify?: (id: number, status: string) => void
  verifying?: boolean
}

type SortKey = 'file_number' | 'owner_name' | 'title' | 'area_hectares' | 'updated_at'

export function RecordsTable({ records, isLoading, search, onSearch, onAddRecord, canEdit, onVerify, verifying }: Props) {
  const navigate = useNavigate()
  const [sortKey, setSortKey] = useState<SortKey>('updated_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = useMemo(() => {
    const copy = [...records]
    copy.sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      if (typeof av === 'number' && typeof bv === 'number') return av - bv
      return String(av).localeCompare(String(bv))
    })
    return sortDir === 'asc' ? copy : copy.reverse()
  }, [records, sortKey, sortDir])

  const SortHeader = ({ k, children, numeric }: { k: SortKey; children: React.ReactNode; numeric?: boolean }) => (
    <th
      className={numeric ? 'records-th-numeric' : undefined}
      aria-sort={sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button type="button" className="records-th-btn" onClick={() => toggleSort(k)}>
        {children}
        {sortKey === k &&
          (sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
      </button>
    </th>
  )

  return (
    <div className="records-panel">
      <div className="records-toolbar flex justify-between items-center gap-4 mb-6">
        <div className="records-search relative flex-1 max-w-md">
          <Search size={18} className="records-search-icon absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by owner, file number, address…"
            className="records-search-input w-full bg-white border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            aria-label="Search records"
          />
        </div>
        {canEdit && (
          <button type="button" className="records-add-btn bg-teal-700 text-white px-4 py-2 rounded-xl font-semibold hover:bg-teal-800 transition-colors flex items-center gap-2 shadow-sm" onClick={onAddRecord}>
            <Plus size={18} />
            Add Record
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="records-empty">
          <Loader size={28} className="records-spinner" />
        </div>
      ) : sorted.length === 0 ? (
        <div className="records-empty">
          <Inbox size={40} className="records-empty-icon" />
          <p className="records-empty-text">
            {search ? 'No records match your search.' : 'No records yet. Add your first land record.'}
          </p>
        </div>
      ) : (
        <div className="records-table-wrap bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="records-table w-full border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
                <SortHeader k="file_number">File #</SortHeader>
                <SortHeader k="owner_name">Owner</SortHeader>
                <SortHeader k="title">Title</SortHeader>
                <SortHeader k="area_hectares" numeric>Area (ha)</SortHeader>
                <th className="px-4 py-3">Status</th>
                <th className="records-th-numeric px-4 py-3">Docs</th>
                <SortHeader k="updated_at">Updated</SortHeader>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((r) => (
                <tr key={r.id} onClick={() => navigate(`/lands/${r.id}`)} className="records-row hover:bg-slate-50 cursor-pointer transition-colors">
                  <td className="records-cell-mono px-4 py-3 font-medium text-slate-700">{r.file_number || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{r.owner_name || '—'}</td>
                  <td className="records-cell-title px-4 py-3 font-semibold text-slate-900">{r.title}</td>
                  <td className="records-th-numeric records-cell-mono px-4 py-3 text-slate-600">
                    {(r.area_hectares ?? r.area_sqm / 10000).toFixed(2)}
                  </td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    {onVerify ? (
                      <select aria-label={`Verification for ${r.title}`} value={r.verification_status || 'pending'} disabled={verifying} onChange={e => onVerify(r.id, e.target.value)} className="member-role-select">
                        <option value="pending">Pending Review</option>
                        <option value="verified">Verified</option>
                        <option value="unverified">Unverified</option>
                        <option value="reported">User Reported</option>
                      </select>
                    ) : <VerificationBadge status={r.verification_status} />}
                  </td>
                  <td className="records-th-numeric px-4 py-3">
                    <span className="records-doc-count inline-flex items-center gap-1 bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-medium">
                      <FileText size={12} />
                      {r.document_count ?? 0}
                    </span>
                  </td>
                  <td className="records-cell-muted px-4 py-3 text-slate-400 text-sm">
                    {r.updated_at ? new Date(r.updated_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
