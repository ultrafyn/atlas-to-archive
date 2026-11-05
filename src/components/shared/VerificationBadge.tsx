import { ShieldCheck, Clock, AlertTriangle, HelpCircle } from 'lucide-react'

type Status = 'verified' | 'pending' | 'reported' | 'unverified' | string | undefined

const CONFIG: Record<string, { label: string; cls: string; Icon: typeof ShieldCheck }> = {
  verified: { label: 'Verified', cls: 'verified', Icon: ShieldCheck },
  pending: { label: 'Pending', cls: 'pending', Icon: Clock },
  reported: { label: 'Reported', cls: 'reported', Icon: AlertTriangle },
  unverified: { label: 'Unverified', cls: 'unverified', Icon: HelpCircle },
}

interface Props {
  status: Status
  label?: string
}

export function VerificationBadge({ status, label }: Props) {
  const key = (status || 'unverified').toLowerCase()
  const { label: defaultLabel, cls, Icon } = CONFIG[key] || CONFIG.unverified
  return (
    <span className={`verification-badge verification-${cls}`}>
      <Icon size={13} strokeWidth={2.5} aria-hidden="true" />
      {label || defaultLabel}
    </span>
  )
}
