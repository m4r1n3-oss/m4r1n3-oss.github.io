import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Brand, Card, CardInput } from '../lib/types'
import { BRAND_OPTIONS } from '../lib/brands'
import { cardToInput, emptyCardInput } from '../lib/cardInput'
import { formatExpiry, digitsOnly } from '../lib/format'
import { parseExpiry } from '../lib/parseTxt'

interface CardFormProps {
  initial?: Card | null
  onClose: () => void
  onSubmit: (input: CardInput) => Promise<void>
}

const inputClass =
  'w-full rounded-lg border border-ink-100/10 bg-ink-900/60 px-3 py-2.5 text-sm text-ink-50 outline-none transition-colors focus:border-brand-blue/50 focus:ring-2 focus:ring-brand-blue/20'
const labelClass = 'mb-1 block text-xs text-ink-300'

export function CardForm({ initial, onClose, onSubmit }: CardFormProps) {
  const [cardNo, setCardNo] = useState(initial?.card_no ?? '')
  const [brand, setBrand] = useState<Brand>(initial?.brand ?? 'other')
  const [expiry, setExpiry] = useState(
    initial?.expiry_month && initial?.expiry_year
      ? formatExpiry(initial.expiry_month, initial.expiry_year)
      : '',
  )
  const [cvv, setCvv] = useState(initial?.cvv ?? '')
  const [holder, setHolder] = useState(initial?.holder ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [memo, setMemo] = useState(initial?.memo ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const digits = digitsOnly(cardNo)
    if (digits.length < 12) {
      setError('カード番号を正しく入力してください')
      return
    }
    const parsed = parseExpiry(expiry)
    if (parsed.month == null || parsed.year == null) {
      setError('有効期限は MM/YY 形式で入力してください（例: 03/28）')
      return
    }

    const base = initial ? cardToInput(initial) : emptyCardInput()
    const input: CardInput = {
      ...base,
      card_no: digits,
      brand,
      expiry_month: parsed.month,
      expiry_year: parsed.year,
      cvv: cvv.trim() || null,
      holder: holder.trim() || null,
      email: email.trim() || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
      memo: memo.trim() || null,
    }

    setSaving(true)
    try {
      await onSubmit(input)
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="sheet-panel relative max-h-[92svh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-ink-850 p-5 pb-8 ring-1 ring-ink-100/10 sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-ink-50">{initial ? 'カードを編集' : 'カードを追加'}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-ink-300 transition-colors hover:bg-ink-50/10 hover:text-ink-50"
            aria-label="閉じる"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className={labelClass}>カード番号</label>
            <input
              value={cardNo}
              onChange={(e) => setCardNo(e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              placeholder="4111 1111 1111 1111"
              className={`${inputClass} font-mono tabular-nums`}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>ブランド</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as Brand)}
                className={inputClass}
              >
                {BRAND_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>有効期限</label>
              <input
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                placeholder="MM/YY"
                inputMode="numeric"
                className={`${inputClass} font-mono`}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>CVV</label>
            <input
              value={cvv}
              onChange={(e) => setCvv(digitsOnly(e.target.value))}
              inputMode="numeric"
              maxLength={4}
              placeholder="123"
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>名義人</label>
            <input value={holder} onChange={(e) => setHolder(e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className={labelClass}>メールアドレス</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>電話番号</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>住所</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass}>メモ</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={2}
              placeholder="用途・担当者など"
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-700">{error}</p>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-ink-800 py-3 text-sm font-medium text-ink-100 ring-1 ring-ink-100/10 transition-colors hover:bg-ink-700"
          >
            キャンセル
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg bg-brand-blue py-3 text-sm font-medium text-white transition-colors hover:bg-brand-blue-600 active:scale-[0.99] disabled:opacity-60"
          >
            {saving ? '保存中…' : '保存'}
          </button>
        </div>
      </form>
    </div>
  )
}
