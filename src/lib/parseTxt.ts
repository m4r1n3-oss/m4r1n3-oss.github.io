import type { CardInput } from './types'
import { normalizeBrand } from './brands'
import { digitsOnly, looksLikeEmail } from './format'

export interface ParsedRecord {
  line: number
  raw: string
  card: CardInput
  warnings: string[]
}

export interface ParseError {
  line: number
  message: string
  raw: string
}

export interface ParseResult {
  records: ParsedRecord[]
  errors: ParseError[]
}

interface Expiry {
  month: number | null
  year: number | null
}

export function parseExpiry(raw: string): Expiry {
  const m = raw.trim().match(/^(\d{1,2})\s*[/-]\s*(\d{2,4})$/)
  if (!m) return { month: null, year: null }
  const month = Number.parseInt(m[1], 10)
  let year = Number.parseInt(m[2], 10)
  if (m[2].length === 2) year += 2000
  if (month < 1 || month > 12) return { month: null, year: null }
  if (year < 2000 || year > 2100) return { month: null, year: null }
  return { month, year }
}

function buildAddress(f: string[]): string | null {
  const street = (f[11] ?? '').trim()
  const city = (f[10] ?? '').trim()
  const state = (f[9] ?? '').trim()
  const zip = (f[8] ?? '').trim()
  const country = (f[17] ?? '').trim()
  const region = [state, zip].filter(Boolean).join(' ')
  const parts = [street, city, region, country].filter(Boolean)
  return parts.length ? parts.join(', ') : null
}

function toAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.-]/g, '')
  if (!cleaned) return null
  const n = Number.parseFloat(cleaned)
  return Number.isFinite(n) ? n : null
}

/**
 * 社内カード明細 txt をパースする。
 * 形式: 1レコード = ヘッダ行(`<番号>:`) + `External Order ID:` 行 + `|` 区切り19項目のデータ行
 */
export function parseCardsTxt(text: string): ParseResult {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const records: ParsedRecord[] = []
  const errors: ParseError[] = []

  let sourceId: string | null = null
  let orderId: string | null = null

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const line = raw.trim()
    const lineNo = i + 1

    if (!line) continue

    const headerMatch = line.match(/^(\d+):$/)
    if (headerMatch) {
      sourceId = headerMatch[1]
      orderId = null
      continue
    }

    const orderMatch = line.match(/^External Order ID:\s*(.+)$/i)
    if (orderMatch) {
      orderId = orderMatch[1].trim()
      continue
    }

    if (!line.includes('|')) continue

    const f = line.split('|').map((v) => v.trim())
    if (f.length < 19) {
      errors.push({
        line: lineNo,
        message: `フィールド数が不足しています（${f.length}/19）`,
        raw,
      })
      sourceId = null
      orderId = null
      continue
    }

    const warnings: string[] = []
    if (f.length !== 19) {
      warnings.push(`フィールド数が想定外です（${f.length}/19）`)
    }

    const cardNo = digitsOnly(f[0])
    if (!cardNo) {
      errors.push({ line: lineNo, message: 'カード番号が空です', raw })
      sourceId = null
      orderId = null
      continue
    }

    const { month, year } = parseExpiry(f[1])
    if (month == null || year == null) {
      errors.push({ line: lineNo, message: `有効期限を解釈できません: "${f[1]}"`, raw })
    }

    if (cardNo.length !== 15 && cardNo.length !== 16) {
      warnings.push(`カード番号が ${cardNo.length} 桁です`)
    }

    const brand = normalizeBrand(f[3])
    if (brand === 'other') warnings.push(`未知のブランド: "${f[3]}"`)

    const email = f[5] || null
    if (email && !looksLikeEmail(email)) {
      warnings.push(`メール形式が不自然: "${email}"`)
    }

    const card: CardInput = {
      card_no: cardNo,
      expiry_month: month,
      expiry_year: year,
      cvv: f[2] || null,
      brand,
      holder: f[4] || null,
      email,
      phone: f[7] || null,
      zip: f[8] || null,
      state: f[9] || null,
      city: f[10] || null,
      street: f[11] || null,
      address: buildAddress(f),
      ip_address: f[12] || null,
      status: f[13] || null,
      card_status: null,
      status_checked_at: null,
      amount: toAmount(f[14] ?? ''),
      descriptor: f[15] || null,
      issuer: f[16] || null,
      country: f[17] || null,
      country_code: f[18] || null,
      memo: null,
      source_id: sourceId,
      order_id: orderId,
    }

    records.push({ line: lineNo, raw, card, warnings })

    sourceId = null
    orderId = null
  }

  return { records, errors }
}
