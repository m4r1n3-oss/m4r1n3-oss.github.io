import { useState } from 'react'
import type { CardStatus } from '../lib/types'
import { CARD_STATUS_OPTIONS, STATUS_BADGE_CLASS, STATUS_TONE, formatStatusWithDate } from '../lib/status'

interface StatusDialogProps {
  currentStatus: CardStatus | null
  onClose: () => void
  onSubmit: (status: CardStatus, note: string | null) => Promise<void>
}

export function StatusDialog({ currentStatus, onClose, onSubmit }: StatusDialogProps) {
  const [selected, setSelected] = useState<CardStatus | null>(currentStatus)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const today = new Date().toISOString()

  const handleSubmit = async () => {
    if (!selected) {
      setError('ステータスを選択してください')
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onSubmit(selected, note.trim() || null)
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="sheet-panel relative w-full max-w-md overflow-y-auto rounded-t-3xl bg-slate-900 p-5 pb-8 ring-1 ring-white/10 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-white">ステータス変更</h2>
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

        <p className="mb-2 text-xs text-slate-400">現在のステータスを選択（確認日は本日）</p>
        <div className="grid grid-cols-1 gap-2">
          {CARD_STATUS_OPTIONS.map((opt) => {
            const active = selected === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelected(opt.value)}
                className={`flex items-center justify-between rounded-lg px-4 py-3 text-left text-sm ring-1 transition-colors ${
                  active
                    ? 'bg-slate-800 text-white ring-slate-500/40'
                    : 'bg-slate-950/50 text-slate-300 ring-white/5 hover:bg-slate-900'
                }`}
              >
                <span>{formatStatusWithDate(opt.value, today)}</span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] ring-1 ${STATUS_BADGE_CLASS[STATUS_TONE[opt.value]]}`}
                >
                  {active ? '選択中' : ''}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs text-slate-400">メモ（任意）</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="例: 電話で利用停止を確認"
            className="w-full resize-none rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-slate-400/60 focus:ring-2 focus:ring-slate-400/15"
          />
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>
        )}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg bg-slate-800 py-3 text-sm font-medium text-slate-200 ring-1 ring-white/10 transition-colors hover:bg-slate-700"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || !selected}
            className="flex-1 rounded-lg bg-slate-100 py-3 text-sm font-medium text-slate-900 transition-colors hover:bg-white active:scale-[0.99] disabled:opacity-60"
          >
            {saving ? '更新中…' : '更新'}
          </button>
        </div>
      </div>
    </div>
  )
}
