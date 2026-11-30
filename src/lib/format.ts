export function digitsOnly(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '')
}

/** 上6桁 + 伏せ字 + 下4桁 */
export function maskCardNumber(cardNo: string): string {
  const digits = digitsOnly(cardNo)
  if (digits.length <= 10) return digits || '----'
  const first = digits.slice(0, 6)
  const last = digits.slice(-4)
  return `${first} •••• ${last}`
}

/** 上6桁 + 下4桁 + 中央を実際の桁数分伏せる（コピー表示用の整形） */
export function spacedCardNumber(cardNo: string): string {
  const digits = digitsOnly(cardNo)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

export function formatExpiry(month: number | null, year: number | null): string {
  if (!month || !year) return '--/--'
  return `${String(month).padStart(2, '0')}/${String(year % 100).padStart(2, '0')}`
}

export type ExpiryStatus = 'expired' | 'soon' | 'ok' | 'unknown'

export function expiryStatus(month: number | null, year: number | null): ExpiryStatus {
  if (!month || !year) return 'unknown'
  const now = new Date()
  const end = new Date(year, month, 1) // 翌月1日 = 有効期限月末の翌日
  const diff = end.getTime() - now.getTime()
  const days = diff / (1000 * 60 * 60 * 24)
  if (days <= 0) return 'expired'
  if (days <= 60) return 'soon'
  return 'ok'
}

export function formatAmount(amount: number | null): string {
  if (amount == null || Number.isNaN(amount)) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/** 摘要（descriptor）内の `YYYY_MM_DD` をタイムスタンプに変換。無ければ 0。 */
export function descriptorDate(value: string | null | undefined): number {
  if (!value) return 0
  const m = value.match(/(\d{4})_(\d{2})_(\d{2})/)
  if (!m) return 0
  const t = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime()
  return Number.isNaN(t) ? 0 : t
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** メールっぽいか簡易判定 */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/** 電話っぽいか簡易判定（数字・ハイフン・括弧・+） */
export function looksLikePhone(value: string): boolean {
  return /^[+]?[\d\s()-]{7,}$/.test(value.trim())
}
