import type { CardStatus } from '../lib/types'
import { STATUS_BADGE_CLASS, STATUS_TONE, formatStatusWithDate } from '../lib/status'

interface StatusBadgeProps {
  status: CardStatus | null
  checkedAt: string | null
  className?: string
}

export function StatusBadge({ status, checkedAt, className = '' }: StatusBadgeProps) {
  const tone = status ? STATUS_TONE[status] : 'gray'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums ring-1 ${STATUS_BADGE_CLASS[tone]} ${className}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden />
      {formatStatusWithDate(status, checkedAt)}
    </span>
  )
}
