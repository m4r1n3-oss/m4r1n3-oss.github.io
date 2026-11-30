import type { Card, CardInput } from './types'

export function emptyCardInput(): CardInput {
  return {
    card_no: '',
    expiry_month: null,
    expiry_year: null,
    cvv: null,
    brand: 'other',
    holder: null,
    email: null,
    phone: null,
    zip: null,
    state: null,
    city: null,
    street: null,
    address: null,
    ip_address: null,
    status: null,
    card_status: null,
    status_checked_at: null,
    amount: null,
    descriptor: null,
    issuer: null,
    country: null,
    country_code: null,
    memo: null,
    source_id: null,
    order_id: null,
  }
}

/** インポート上書き時に、手動設定値を保持するためステータス・メモを除外した入力 */
export function importPayload(
  input: CardInput,
): Omit<CardInput, 'card_status' | 'status_checked_at' | 'memo'> {
  return {
    card_no: input.card_no,
    expiry_month: input.expiry_month,
    expiry_year: input.expiry_year,
    cvv: input.cvv,
    brand: input.brand,
    holder: input.holder,
    email: input.email,
    phone: input.phone,
    zip: input.zip,
    state: input.state,
    city: input.city,
    street: input.street,
    address: input.address,
    ip_address: input.ip_address,
    status: input.status,
    amount: input.amount,
    descriptor: input.descriptor,
    issuer: input.issuer,
    country: input.country,
    country_code: input.country_code,
    source_id: input.source_id,
    order_id: input.order_id,
  }
}

export function cardToInput(card: Card): CardInput {
  return {
    card_no: card.card_no,
    expiry_month: card.expiry_month,
    expiry_year: card.expiry_year,
    cvv: card.cvv,
    brand: card.brand,
    holder: card.holder,
    email: card.email,
    phone: card.phone,
    zip: card.zip,
    state: card.state,
    city: card.city,
    street: card.street,
    address: card.address,
    ip_address: card.ip_address,
    status: card.status,
    card_status: card.card_status,
    status_checked_at: card.status_checked_at,
    amount: card.amount,
    descriptor: card.descriptor,
    issuer: card.issuer,
    country: card.country,
    country_code: card.country_code,
    memo: card.memo,
    source_id: card.source_id,
    order_id: card.order_id,
  }
}
