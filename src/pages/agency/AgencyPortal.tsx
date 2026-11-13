import { useState } from 'react'
import { useNavigate } from '@/lib/router-compat'
import { Building2, Database, Users, ArrowLeft, Loader, Plus, ShieldCheck } from 'lucide-react'
import { useAgencies, useCreateAgency, useAgencyRecords } from '@/hooks/useAgency'
import { RecordsTable } from '@/components/agency/RecordsTable'
import { MembersPanel } from '@/components/agency/MembersPanel'
import { AddRecordDialog } from '@/components/agency/AddRecordDialog'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/api/axios'
import { toast } from 'sonner'

type Tab = 'records' | 'members'

function CreateAgency() {
  const [name, setName] = useState('')
  const createAgency = useCreateAgency()
  return (
    <div className="agency-empty">
      <div className="agency-empty-card bg-white border border-slate-200 shadow-xl p-8 rounded-2xl max-w-md mx-auto text-center">
        <span className="agency-empty-icon bg-teal-50 text-teal-700 p-4 rounded-full inline-block mb-4">
          <Building2 size={32} />
        </span>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Create your agency workspace</h2>
        <p className="text-slate-500 mb-6">
          Digitize your land archive: upload scanned C&nbsp;of&nbsp;O, survey plans and deeds,
          search them instantly, and get warned when parcels overlap.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) createAgency.mutate(name.trim())
          }}
          className="flex flex-col gap-3"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Agency name (e.g. Lagos Survey Co)"
            aria-label="Agency name"
            required
            className="bg-slate-50 border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
          />
          <button type="submit" className="agency-btn-primary bg-teal-700 text-white p-3 rounded-xl font-semibold hover:bg-teal-800 transition-colors flex items-center justify-center gap-2" disabled={createAgency.isPending}>
            {createAgency.isPending ? <Loader size={16} className="records-spinner" /> : <Plus size={16} />}
            Create agency
          </button>
        </form>
      </div>
    </div>
  )
}

function AgencyPortalContent() {
  const navigate = useNavigate()
  const { data: agencies, isLoading } = useAgencies()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [tab, setTab] = useState<Tab>('records')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  if (isLoading) {
    return (
      <div className="agency-loading">
        <Loader size={32} className="records-spinner" />
      </div>
    )
  }

  if (!agencies || agencies.length === 0) {
    return <CreateAgency />
  }

  const active = agencies.find((a) => a.id === selectedId) || agencies[0]
  const canEdit = active.my_role === 'admin' || active.my_role === 'agent'
  const isAdmin = active.my_role === 'admin'

  return (
    <div className="agency-portal">
      {/* Sidebar */}
      <aside className="agency-sidebar bg-slate-50 border-r border-slate-200 transition-all">
        <button type="button" className="agency-back text-slate-500 hover:text-teal-700 transition-colors flex items-center gap-2 p-2 font-medium" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} /> Dashboard
        </button>

        <div className="agency-switcher">
          <label className="agency-field-label text-xs font-bold text-slate-400 uppercase tracking-wider">Agency</label>
          <select
            value={active.id}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="agency-switcher-select bg-white border border-slate-300 p-2 rounded-lg text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none transition-all w-full"
          >
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <nav className="agency-nav flex flex-col gap-1">
          <button
            type="button"
            className={`agency-nav-item flex items-center gap-3 p-3 rounded-xl transition-all ${
              tab === 'records'
                ? 'bg-teal-700 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
            onClick={() => setTab('records')}
          >
            <Database size={18} />
            <span className="font-medium">Records</span>
            <span className={`ml-auto px-2 py-0.5 rounded-full text-xs ${tab === 'records' ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              {active.record_count}
            </span>
          </button>
          <button
            type="button"
            className={`agency-nav-item flex items-center gap-3 p-3 rounded-xl transition-all ${
              tab === 'members'
                ? 'bg-teal-700 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
            onClick={() => setTab('members')}
          >
            <Users size={18} />
            <span className="font-medium">Members</span>
            <span className={`ml-auto px-2 py-0.5 rounded-full text-xs ${tab === 'members' ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              {active.member_count}
            </span>
          </button>
        </nav>

        <div className="agency-role-chip inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold uppercase tracking-wide">
          <ShieldCheck size={12} />
          {active.my_role ? active.my_role[0].toUpperCase() + active.my_role.slice(1) : 'Member'}
        </div>
      </aside>

      {/* Main */}
      <main className="agency-main bg-slate-50 min-h-screen p-8">
        <header className="agency-header flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{active.name}</h1>
            <p className="agency-subtitle text-slate-500 font-medium">
              {tab === 'records' ? 'Land record archive' : 'Team & access'}
            </p>
          </div>
        </header>

        {tab === 'records' ? (
          <RecordsView agencyId={active.id} search={search} setSearch={setSearch} canEdit={canEdit} isAdmin={isAdmin} onAdd={() => setShowAdd(true)} />
        ) : (
          <MembersPanel agencyId={active.id} isAdmin={isAdmin} />
        )}
      </main>

      {showAdd && <AddRecordDialog agencyId={active.id} onClose={() => setShowAdd(false)} />}
    </div>
  )
}

function RecordsView({
  agencyId,
  search,
  setSearch,
  canEdit,
  isAdmin,
  onAdd,
}: {
  agencyId: number
  search: string
  setSearch: (v: string) => void
  canEdit: boolean
  isAdmin: boolean
  onAdd: () => void
}) {
  const { data: records, isLoading } = useAgencyRecords(agencyId, search)
  const queryClient = useQueryClient()
  const verify = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => apiClient.patch(`/api/lands/${id}/`, { verification_status: status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-records', agencyId] })
      queryClient.invalidateQueries({ queryKey: ['lands'] })
      toast.success('Verification updated')
    },
    onError: (error: Error) => toast.error(error.message),
  })
  return (
    <RecordsTable
      records={records || []}
      isLoading={isLoading}
      search={search}
      onSearch={setSearch}
      onAddRecord={onAdd}
      canEdit={canEdit}
      onVerify={isAdmin ? (id, status) => verify.mutate({ id, status }) : undefined}
      verifying={verify.isPending}
    />
  )
}

export default function AgencyPortal() {
  return (
    <ErrorBoundary>
      <AgencyPortalContent />
    </ErrorBoundary>
  )
}
