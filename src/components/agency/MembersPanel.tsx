import { useState } from 'react'
import { UserPlus, Trash2, Loader, Shield } from 'lucide-react'
import {
  useAgencyMembers,
  useInviteMember,
  useUpdateMember,
  useRemoveMember,
} from '@/hooks/useAgency'
import type { AgencyRole } from '@/api/agency.api'

interface Props {
  agencyId: number
  isAdmin: boolean
}

const ROLES: AgencyRole[] = ['admin', 'agent', 'viewer']

export function MembersPanel({ agencyId, isAdmin }: Props) {
  const { data: members, isLoading } = useAgencyMembers(agencyId)
  const invite = useInviteMember(agencyId)
  const updateMember = useUpdateMember(agencyId)
  const removeMember = useRemoveMember(agencyId)

  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AgencyRole>('agent')

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    invite.mutate(
      { email: email.trim(), role },
      { onSuccess: () => setEmail('') }
    )
  }

  return (
    <div className="members-panel">
      {isAdmin && (
        <form className="members-invite" onSubmit={handleInvite}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="colleague@agency.com"
            aria-label="Invite email"
            required
          />
          <select value={role} onChange={(e) => setRole(e.target.value as AgencyRole)} aria-label="Role">
            {ROLES.map((r) => (
              <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>
            ))}
          </select>
          <button type="submit" className="agency-btn-primary" disabled={invite.isPending}>
            {invite.isPending ? <Loader size={16} className="records-spinner" /> : <UserPlus size={16} />}
            Invite
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="records-empty"><Loader size={28} className="records-spinner" /></div>
      ) : (
        <ul className="members-list">
          {members?.map((m) => (
            <li key={m.id} className="member-row">
              <div className="member-identity">
                <span className="member-avatar"><Shield size={16} /></span>
                <div>
                  <p className="member-email">{m.email}</p>
                  <p className="member-meta">
                    {m.status === 'invited' ? 'Invited · pending sign-in' : 'Active'}
                  </p>
                </div>
              </div>
              <div className="member-actions">
                {isAdmin ? (
                  <select
                    value={m.role}
                    onChange={(e) =>
                      updateMember.mutate({ memberId: m.id, role: e.target.value as AgencyRole })
                    }
                    aria-label={`Role for ${m.email}`}
                    className="member-role-select"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>
                    ))}
                  </select>
                ) : (
                  <span className="member-role-tag">{m.role}</span>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    className="member-remove"
                    onClick={() => removeMember.mutate(m.id)}
                    aria-label={`Remove ${m.email}`}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
