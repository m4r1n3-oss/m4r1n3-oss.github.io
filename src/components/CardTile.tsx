import type { Card } from '../lib/types'
import { BrandLogo } from './BrandLogo'
import { StatusBadge } from './StatusBadge'
import { expiryStatus, formatExpiry, maskCardNumber } from '../lib/format'

interface CardTileProps {
  card: Card
  onClick: () => void
}

export function CardTile({ card, onClick }: CardTileProps) {
  const status = expiryStatus(card.expiry_month, card.expiry_year)
  const expiryClass =
    status === 'expired'
      ? 'text-rose-300'
      : status === 'soon'
        ? 'text-amber-300'
        : 'text-slate-400'

  return (
    <button
      type="button"
      onClick={onClick}
      className="grid w-full grid-cols-[7rem_2.25rem_minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-lg bg-slate-900 px-3 py-3 text-left ring-1 ring-white/10 transition-colors hover:bg-slate-800/70 hover:ring-white/20 active:scale-[0.99]"
    >
      <StatusBadge
        status={card.card_status}
        checkedAt={card.status_checked_at}
        className="w-full justify-center"
      />

      <BrandLogo brand={card.brand} className="h-6 w-9 shrink-0" />

      <span className="truncate whitespace-nowrap font-mono text-[13px] tracking-wide text-slate-100 tabular-nums">
        {maskCardNumber(card.card_no)}
      </span>

      <span className={`shrink-0 whitespace-nowrap text-[11px] tabular-nums ${expiryClass}`}>
        {formatExpiry(card.expiry_month, card.expiry_year)}
      </span>
    </button>
  )
}
