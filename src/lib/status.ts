import type { CardStatus } from './types'

export interface StatusOption {
  value: CardStatus
  label: string
}

export const CARD_STATUS_OPTIONS: StatusOption[] = [
  { value: 'active', label: '有効' },
  { value: 'inactive', label: '無効' },
  { value: 'expired', label: '有効期限切れ' },
  { value: 'insufficient', label: '残高不足' },
  { value: 'other', label: 'その他' },
]

const LABELS: Record<CardStatus, string> = {
  active: '有効',
  inactive: '無効',
  expired: '有効期限切れ',
  insufficient: '残高不足',
  other: 'その他',
}

export function statusLabel(status: CardStatus | null | undefined): string {
  if (!status) return '未確認'
  return LABELS[status] ?? 'その他'
}

function shortDate(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return `${d.getMonth() + 1}/${d.getDate()}`
}

/** 「有効（12/1確認）」のような1行表示（確認日は有効/無効のみ表示） */
export function formatStatusWithDate(
  status: CardStatus | null | undefined,
  checkedAt: string | null | undefined,
): string {
  const label = statusLabel(status)
  if (status !== 'active' && status !== 'inactive') return label
  const date = shortDate(checkedAt)
  return date ? `${label}（${date}確認）` : label
}

export function isCardStatus(value: unknown): value is CardStatus {
  return (
    value === 'active' ||
    value === 'inactive' ||
    value === 'expired' ||
    value === 'insufficient' ||
    value === 'other'
  )
}

export type StatusTone = 'green' | 'yellow' | 'red' | 'gray'

export const STATUS_TONE: Record<CardStatus, StatusTone> = {
  active: 'green',
  insufficient: 'yellow',
  other: 'yellow',
  expired: 'red',
  inactive: 'red',
}

export const STATUS_BADGE_CLASS: Record<StatusTone, string> = {
  green: 'text-emerald-700 bg-emerald-500/10 ring-emerald-600/25',
  yellow: 'text-brand-orange-700 bg-brand-orange/15 ring-brand-orange/30',
  red: 'text-rose-700 bg-rose-500/10 ring-rose-600/25',
  gray: 'text-ink-400 bg-ink-500/10 ring-ink-400/25',
}

/** 並び順の優先度（小さいほど上位） */
export const STATUS_PRIORITY: Record<CardStatus | 'unknown', number> = {
  active: 0,
  insufficient: 1,
  other: 2,
  unknown: 3,
  expired: 4,
  inactive: 5,
}

export function statusPriority(status: CardStatus | null | undefined): number {
  if (!status) return STATUS_PRIORITY.unknown
  return STATUS_PRIORITY[status] ?? STATUS_PRIORITY.unknown
}
