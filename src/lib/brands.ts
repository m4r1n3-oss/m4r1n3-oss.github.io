import type { Brand } from './types'

export function normalizeBrand(raw: string | null | undefined): Brand {
  const v = (raw ?? '').trim().toUpperCase()
  if (!v) return 'other'
  if (v.includes('VISA')) return 'visa'
  if (v.includes('MASTER')) return 'mastercard'
  if (v.includes('JCB')) return 'jcb'
  if (v.includes('AMERICAN EXPRESS') || v.includes('AMEX')) return 'amex'
  if (v.includes('DINERS')) return 'diners'
  return 'other'
}

export const BRAND_LABEL: Record<Brand, string> = {
  visa: 'VISA',
  mastercard: 'Mastercard',
  jcb: 'JCB',
  amex: 'AMEX',
  diners: 'Diners Club',
  other: 'カード',
}

export const BRAND_OPTIONS: { value: Brand; label: string }[] = [
  { value: 'visa', label: 'VISA' },
  { value: 'mastercard', label: 'Mastercard' },
  { value: 'jcb', label: 'JCB' },
  { value: 'amex', label: 'AMEX' },
  { value: 'diners', label: 'Diners Club' },
  { value: 'other', label: 'その他' },
]
