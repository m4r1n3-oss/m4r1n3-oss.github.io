export type Brand = 'visa' | 'mastercard' | 'jcb' | 'amex' | 'diners' | 'other'

export type CardStatus = 'active' | 'inactive' | 'expired' | 'insufficient' | 'other'

export interface Card {
  id: string
  card_no: string
  expiry_month: number | null
  expiry_year: number | null
  cvv: string | null
  brand: Brand
  holder: string | null
  email: string | null
  phone: string | null
  zip: string | null
  state: string | null
  city: string | null
  street: string | null
  address: string | null
  ip_address: string | null
  status: string | null
  card_status: CardStatus | null
  status_checked_at: string | null
  amount: number | null
  descriptor: string | null
  issuer: string | null
  country: string | null
  country_code: string | null
  memo: string | null
  source_id: string | null
  order_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

/** DB へ INSERT / UPDATE するときに使う項目 */
export type CardInput = Omit<Card, 'id' | 'created_by' | 'created_at' | 'updated_at'>

export interface CardStatusHistory {
  id: string
  card_id: string
  status: CardStatus
  checked_at: string
  note: string | null
  changed_by: string | null
  created_at: string
}
