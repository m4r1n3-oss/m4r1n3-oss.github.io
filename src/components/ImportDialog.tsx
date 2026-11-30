import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Card, CardInput } from '../lib/types'
import type { ImportMode, ImportResult } from '../hooks/useCards'
import type { ParseResult } from '../lib/parseTxt'
import { parseCardsTxt } from '../lib/parseTxt'
import { BrandLogo } from './BrandLogo'
import { maskCardNumber } from '../lib/format'

interface ImportDialogProps {
  existingCards: Card[]
  onClose: () => void
  onImport: (inputs: CardInput[], mode: ImportMode) => Promise<ImportResult>
}

export function ImportDialog({ existingCards, onClose, onImport }: ImportDialogProps) {
  const [fileName, setFileName] = useState<string | null>(null)
  const [result, setResult] = useState<ParseResult | null>(null)
  const [mode, setMode] = useState<ImportMode>('skip')
  const [importing, setImporting] = useState(false)
  const [summary, setSummary] = useState<ImportResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const analysis = useMemo(() => {
    if (!result) return null
    const existingSet = new Set(existingCards.map((c) => c.card_no))
    const unique = new Map<string, CardInput>()
    for (const rec of result.records) unique.set(rec.card.card_no, rec.card)
    const inputs = [...unique.values()]
    const duplicates = inputs.filter((c) => existingSet.has(c.card_no)).length
    const warnings = result.records.reduce((acc, r) => acc + r.warnings.length, 0)
    return {
      total: result.records.length,
      unique: inputs.length,
      duplicates,
      warnings,
      errors: result.errors.length,
      inputs,
    }
  }, [result, existingCards])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setSummary(null)
    try {
      const text = await file.text()
      const parsed = parseCardsTxt(text)
      setFileName(file.name)
      setResult(parsed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ファイルの読み込みに失敗しました')
    }
  }

  const handleImport = async () => {
    if (!analysis || !analysis.inputs.length) return
    setImporting(true)
    setError(null)
    try {
      const res = await onImport(analysis.inputs, mode)
      setSummary(res)
      setResult(null)
      setFileName(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'インポートに失敗しました')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="sheet-panel relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-slate-900 ring-1 ring-white/10 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <h2 className="text-base font-medium text-white">txt インポート</h2>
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

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {summary ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="1.6">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h3 className="text-base font-medium text-white">インポート完了</h3>
              <p className="mt-2 text-sm text-slate-300">
                追加 {summary.inserted}件 ／ 更新 {summary.updated}件
                {summary.skipped > 0 ? ` ／ スキップ ${summary.skipped}件` : ''}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-slate-100 px-6 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white"
              >
                閉じる
              </button>
            </div>
          ) : !result ? (
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 bg-slate-950/40 px-4 py-10 text-center transition-colors hover:border-slate-400/40 hover:bg-slate-950/60">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                  <path d="M12 16V4" />
                  <path d="m7 9 5-5 5 5" />
                  <path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2" />
                </svg>
                <span className="text-sm font-medium text-slate-200">txt ファイルを選択</span>
                <span className="text-xs text-slate-500">タップしてファイルを選んでください</span>
                <input
                  type="file"
                  accept=".txt,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    void handleFile(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>
              <p className="text-xs text-slate-500">
                形式: 1レコード = 番号行 + External Order ID 行 + 「|」区切りのデータ行。読み込み後にプレビューを表示します。
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="truncate text-xs text-slate-400">
                  <span className="text-slate-200">{fileName}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null)
                    setFileName(null)
                  }}
                  className="shrink-0 text-xs text-slate-300 hover:text-white"
                >
                  別のファイル
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <Stat label="有効" value={analysis?.unique ?? 0} tone="emerald" />
                <Stat label="重複" value={analysis?.duplicates ?? 0} tone="amber" />
                <Stat label="警告" value={analysis?.warnings ?? 0} tone="amber" />
                <Stat label="エラー" value={analysis?.errors ?? 0} tone="rose" />
              </div>

              {analysis && analysis.duplicates > 0 && (
                <div className="rounded-xl bg-slate-950/50 p-3 ring-1 ring-white/5">
                  <p className="mb-2 text-xs text-slate-300">既に登録済みのカード（{analysis.duplicates}件）の扱い</p>
                  <div className="flex gap-2">
                    <ModeButton active={mode === 'skip'} onClick={() => setMode('skip')}>
                      スキップ
                    </ModeButton>
                    <ModeButton active={mode === 'overwrite'} onClick={() => setMode('overwrite')}>
                      上書き更新
                    </ModeButton>
                  </div>
                </div>
              )}

              {result.errors.length > 0 && (
                <div className="rounded-xl bg-rose-500/10 p-3 ring-1 ring-rose-400/20">
                  <p className="mb-1.5 text-xs font-medium text-rose-200">取り込めない行</p>
                  <ul className="space-y-1 text-[11px] text-rose-200/90">
                    {result.errors.map((e, i) => (
                      <li key={i}>
                        行 {e.line}: {e.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="max-h-[38svh] overflow-y-auto rounded-xl ring-1 ring-white/5">
                {result.records.map((rec, i) => (
                  <div
                    key={`${rec.line}-${i}`}
                    className="flex items-center gap-3 border-b border-white/5 px-3 py-2 last:border-0"
                  >
                    <BrandLogo brand={rec.card.brand} className="h-6 w-9 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs text-slate-200">
                        {maskCardNumber(rec.card.card_no)}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {rec.card.holder || '—'}
                        {rec.card.country_code ? ` ・ ${rec.card.country_code}` : ''}
                      </p>
                    </div>
                    {rec.warnings.length > 0 && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] tabular-nums text-amber-300">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                          <path d="M12 9v4" />
                          <path d="M12 17h.01" />
                          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                        </svg>
                        {rec.warnings.length}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>
          )}
        </div>

        {!summary && result && (
          <div className="border-t border-white/5 px-5 py-4">
            <button
              type="button"
              onClick={handleImport}
              disabled={importing || !analysis?.inputs.length}
              className="w-full rounded-lg bg-slate-100 py-3 text-sm font-medium text-slate-900 transition-colors hover:bg-white active:scale-[0.99] disabled:opacity-60"
            >
              {importing ? 'インポート中…' : `${analysis?.unique ?? 0}件を取り込む`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone: 'emerald' | 'amber' | 'rose' }) {
  const toneClass =
    tone === 'emerald'
      ? 'text-emerald-300'
      : tone === 'amber'
        ? 'text-amber-300'
        : 'text-rose-300'
  return (
    <div className="rounded-lg bg-slate-950/50 px-2 py-2 text-center ring-1 ring-white/5">
      <p className={`text-lg font-medium tabular-nums ${toneClass}`}>{value}</p>
      <p className="text-[10px] text-slate-500">{label}</p>
    </div>
  )
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
        active ? 'bg-slate-100 text-slate-900' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  )
}
