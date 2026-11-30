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
      ? 'text-rose-700'
      : status === 'soon'
        ? 'text-brand-orange-700'
        : 'text-ink-300'

  return (
    <button
      type="button"
      onClick={onClick}
      className="grid w-full grid-cols-[5.5rem_2.25rem_minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-lg bg-ink-850 px-3 py-3 text-left ring-1 ring-ink-100/10 transition-colors hover:bg-ink-800 hover:ring-ink-100/20 active:scale-[0.99]"
    >
      <StatusBadge
        status={card.card_status}
        checkedAt={card.status_checked_at}
        showDate={false}
        className="w-full justify-center"
      />

      <BrandLogo brand={card.brand} className="h-6 w-9 shrink-0" />

      <span className="truncate whitespace-nowrap font-mono text-[13px] tracking-wide text-ink-50 tabular-nums">
        {maskCardNumber(card.card_no)}
      </span>

      <span className={`shrink-0 whitespace-nowrap text-[11px] tabular-nums ${expiryClass}`}>
        {formatExpiry(card.expiry_month, card.expiry_year)}
      </span>
    </button>
  )
}
