import { useState } from 'react'
import type { Card, CardStatus } from '../lib/types'
import { BrandLogo } from './BrandLogo'
import { DetailRow, SensitiveRow } from './Field'
import { formatAmount, formatDateTime, formatExpiry, maskCardNumber } from '../lib/format'
import { StatusBadge } from './StatusBadge'
import { StatusDialog } from './StatusDialog'
import { useStatusHistory } from '../hooks/useStatusHistory'

interface CardDetailSheetProps {
  card: Card
  onClose: () => void
  onEdit: (card: Card) => void
  onDelete: (card: Card) => Promise<void>
  onChangeStatus: (cardId: string, status: CardStatus, note: string | null) => Promise<void>
}

export function CardDetailSheet({
  card,
  onClose,
  onEdit,
  onDelete,
  onChangeStatus,
}: CardDetailSheetProps) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const { history, loading: historyLoading, refresh: refreshHistory } = useStatusHistory(card.id)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await onDelete(card)
    } finally {
      setDeleting(false)
    }
  }

  const handleChangeStatus = async (status: CardStatus, note: string | null) => {
    await onChangeStatus(card.id, status, note)
    await refreshHistory()
    setStatusOpen(false)
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="sheet-panel absolute inset-x-0 bottom-0 max-h-[92svh] overflow-y-auto rounded-t-3xl bg-slate-900 pb-8 shadow-2xl ring-1 ring-white/10">
        <div className="sticky top-0 z-10 bg-slate-900/95 px-5 pb-3 pt-3 backdrop-blur">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandLogo brand={card.brand} className="h-8 w-12" />
              <div>
                <p className="font-mono text-sm tracking-wide text-slate-100 tabular-nums">
                  {maskCardNumber(card.card_no)}
                </p>
                <p className="text-xs text-slate-400">
                  有効期限 {formatExpiry(card.expiry_month, card.expiry_year)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="閉じる"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="px-5">
          <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-950/50 px-4 py-3 ring-1 ring-white/5">
            <div>
              <p className="text-[11px] text-slate-500">カードステータス</p>
              <div className="mt-1">
                <StatusBadge status={card.card_status} checkedAt={card.status_checked_at} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatusOpen(true)}
              className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 ring-1 ring-white/10 transition-colors hover:bg-slate-700 active:scale-95"
            >
              ステータス変更
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-slate-950/50 px-4 ring-1 ring-white/5">
            <SensitiveRow
              label="カード番号"
              value={card.card_no}
              maskedValue={maskCardNumber(card.card_no)}
              mono
            />
            <SensitiveRow label="CVV" value={card.cvv} maskedValue="••••" mono />
            <DetailRow label="名義人" value={card.holder} />
            <DetailRow label="メール" value={card.email} />
            <DetailRow label="電話番号" value={card.phone} mono />
            <DetailRow label="住所" value={card.address} />
            <DetailRow label="メモ" value={card.memo} />
          </div>

          <div className="mt-4 rounded-xl bg-slate-950/50 px-4 ring-1 ring-white/5">
            <DetailRow label="ブランド" value={card.brand} />
            <DetailRow label="取引ステータス" value={card.status} />
            <DetailRow label="発行会社" value={card.issuer} />
            <DetailRow label="金額" value={card.amount != null ? formatAmount(card.amount) : null} />
            <DetailRow label="摘要" value={card.descriptor} />
            <DetailRow label="IPアドレス" value={card.ip_address} mono />
            <DetailRow label="国" value={card.country} />
            <DetailRow label="国コード" value={card.country_code} />
            <DetailRow label="Order ID" value={card.order_id} mono />
            <DetailRow label="レコード番号" value={card.source_id} mono />
            <DetailRow label="登録日時" value={formatDateTime(card.created_at)} />
          </div>

          <div className="mt-4 rounded-xl bg-slate-950/50 px-4 py-3 ring-1 ring-white/5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">ステータス履歴</p>
              <span className="text-[10px] text-slate-500">{history.length}件</span>
            </div>
            {historyLoading ? (
              <p className="py-2 text-xs text-slate-500">読み込み中…</p>
            ) : history.length === 0 ? (
              <p className="py-2 text-xs text-slate-500">まだ変更履歴はありません</p>
            ) : (
              <div className="space-y-2">
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-slate-900/60 px-3 py-2 ring-1 ring-white/5"
                  >
                    <div className="min-w-0">
                      <StatusBadge status={h.status} checkedAt={h.checked_at} />
                      {h.note && <p className="mt-1 text-[11px] text-slate-400">{h.note}</p>}
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-500">
                      {formatDateTime(h.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => onEdit(card)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 py-3 text-sm font-medium text-slate-900 transition-colors hover:bg-white active:scale-[0.99]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
              </svg>
              編集
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-3 text-sm font-medium text-rose-300 ring-1 ring-white/10 transition-colors hover:bg-slate-700 active:scale-[0.99]"
            >
              削除
            </button>
          </div>

          {confirming && (
            <div className="mt-3 rounded-xl bg-rose-500/10 p-3 ring-1 ring-rose-400/20">
              <p className="mb-2 text-xs text-rose-200">このカードを削除しますか？この操作は取り消せません。</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 rounded-lg bg-rose-500 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-400 disabled:opacity-60"
                >
                  {deleting ? '削除中…' : '削除する'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="flex-1 rounded-lg bg-slate-700 py-2 text-xs font-medium text-slate-200"
                >
                  キャンセル
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {statusOpen && (
        <StatusDialog
          currentStatus={card.card_status}
          onClose={() => setStatusOpen(false)}
          onSubmit={handleChangeStatus}
        />
      )}
    </div>
  )
}
