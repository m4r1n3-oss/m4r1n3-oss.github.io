import { useMemo, useState } from 'react'
import type { Card, CardInput } from '../lib/types'
import { useCards } from '../hooks/useCards'
import { statusPriority } from '../lib/status'
import { descriptorDate } from '../lib/format'
import { useToast } from './Toast'
import { CardTile } from './CardTile'
import { CardDetailSheet } from './CardDetailSheet'
import { CardForm } from './CardForm'
import { ImportDialog } from './ImportDialog'

interface MainProps {
  onSignOut: () => Promise<void>
  userEmail: string | null
}

type SortKey = 'status' | 'newest' | 'expiry' | 'brand'

function expiryValue(card: Card): number {
  if (!card.expiry_month || !card.expiry_year) return Number.POSITIVE_INFINITY
  return card.expiry_year * 12 + card.expiry_month
}

export function Main({ onSignOut, userEmail }: MainProps) {
  const { cards, loading, error, insertMany, updateCard, deleteCard, importCards, changeStatus } =
    useCards(true)
  const { show } = useToast()

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('status')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<Card | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = cards
    if (q) {
      list = cards.filter((c) =>
        [
          c.card_no,
          c.holder,
          c.email,
          c.phone,
          c.address,
          c.memo,
          c.brand,
          c.issuer,
          c.country,
          c.country_code,
          c.status,
        ].some((v) => (v ?? '').toLowerCase().includes(q)),
      )
    }
    if (sort === 'status') {
      const nowMs = Date.now()
      list = [...list].sort((a, b) => {
        const byStatus = statusPriority(a.card_status) - statusPriority(b.card_status)
        if (byStatus !== 0) return byStatus
        // 同じステータス内では摘要の日付が「今日に近い」順（差が小さいほど上）
        const da = descriptorDate(a.descriptor)
        const db = descriptorDate(b.descriptor)
        const ea = da ? Math.abs(nowMs - da) : Number.POSITIVE_INFINITY
        const eb = db ? Math.abs(nowMs - db) : Number.POSITIVE_INFINITY
        return ea - eb
      })
    } else if (sort === 'expiry') {
      list = [...list].sort((a, b) => expiryValue(a) - expiryValue(b))
    } else if (sort === 'brand') {
      list = [...list].sort((a, b) => a.brand.localeCompare(b.brand))
    }
    return list
  }, [cards, search, sort])

  const selectedCard = selectedId ? cards.find((c) => c.id === selectedId) ?? null : null

  const handleSave = async (input: CardInput) => {
    if (editingCard) {
      await updateCard(editingCard.id, input)
      show('カードを更新しました')
    } else {
      await insertMany([input])
      show('カードを追加しました')
    }
    setFormOpen(false)
    setEditingCard(null)
  }

  const handleDelete = async (card: Card) => {
    await deleteCard(card.id)
    setSelectedId(null)
    show('カードを削除しました')
  }

  return (
    <div className="min-h-svh bg-[#0b0d14] pb-10">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0b0d14]/90 backdrop-blur">
        <div className="mx-auto max-w-2xl px-4 pb-3 pt-4">
          <div className="mb-3 flex items-start justify-between">
            <div className="min-w-0">
              <h1 className="text-lg font-medium text-white">カード管理</h1>
              <p className="truncate text-xs text-slate-500">
                <span className="tabular-nums">{cards.length}</span>枚 ・ {userEmail ?? 'ログイン中'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
              ログアウト
            </button>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="検索"
                className="w-full rounded-lg border border-white/10 bg-slate-900/70 py-2.5 pl-9 pr-3 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-slate-400/60 focus:ring-2 focus:ring-slate-400/15"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-lg border border-white/10 bg-slate-900/70 px-2 text-xs text-slate-300 outline-none"
            >
              <option value="status">ステータス順</option>
              <option value="newest">新しい順</option>
              <option value="expiry">有効期限</option>
              <option value="brand">ブランド</option>
            </select>
          </div>

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingCard(null)
                setFormOpen(true)
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white active:scale-[0.99]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 5v14M5 12h14" />
              </svg>
              追加
            </button>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-800 py-2.5 text-sm font-medium text-slate-200 ring-1 ring-white/10 transition-colors hover:bg-slate-700 active:scale-[0.99]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 16V4" />
                <path d="m7 9 5-5 5 5" />
                <path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2" />
              </svg>
              インポート
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-4">
        {error && (
          <div className="mb-3 rounded-xl bg-rose-500/10 px-4 py-3 text-xs text-rose-300 ring-1 ring-rose-400/20">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-700 border-t-slate-300" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-slate-400">
              {cards.length === 0 ? 'カードがまだありません' : '条件に一致するカードがありません'}
            </p>
            {cards.length === 0 && (
              <p className="mt-1 text-xs text-slate-600">
                「インポート」で txt を取り込むか、「追加」から登録してください
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((card) => (
              <CardTile key={card.id} card={card} onClick={() => setSelectedId(card.id)} />
            ))}
          </div>
        )}
      </main>

      {selectedCard && (
        <CardDetailSheet
          card={selectedCard}
          onClose={() => setSelectedId(null)}
          onEdit={(card) => {
            setEditingCard(card)
            setFormOpen(true)
          }}
          onDelete={handleDelete}
          onChangeStatus={changeStatus}
        />
      )}

      {formOpen && (
        <CardForm
          initial={editingCard}
          onClose={() => {
            setFormOpen(false)
            setEditingCard(null)
          }}
          onSubmit={handleSave}
        />
      )}

      {importOpen && (
        <ImportDialog
          existingCards={cards}
          onClose={() => setImportOpen(false)}
          onImport={importCards}
        />
      )}
    </div>
  )
}
