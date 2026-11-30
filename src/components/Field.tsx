import { useState } from 'react'
import { copyText } from '../lib/copy'
import { useToast } from './Toast'

interface CopyButtonProps {
  value: string
  label?: string
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const { show } = useToast()
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(value)
        show(ok ? `${label ?? '値'}をコピーしました` : 'コピーに失敗しました')
      }}
      className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100 active:scale-95"
      aria-label="コピー"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </svg>
    </button>
  )
}

interface DetailRowProps {
  label: string
  value?: string | null
  mono?: boolean
}

export function DetailRow({ label, value, mono }: DetailRowProps) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 border-b border-white/5 py-2.5 last:border-0">
      <span className="w-24 shrink-0 pt-0.5 text-xs text-slate-400">{label}</span>
      <span className={`flex-1 break-all text-sm text-slate-100 ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </span>
      <CopyButton value={value} label={label} />
    </div>
  )
}

interface SensitiveRowProps {
  label: string
  value?: string | null
  maskedValue: string
  mono?: boolean
}

export function SensitiveRow({ label, value, maskedValue, mono }: SensitiveRowProps) {
  const [revealed, setRevealed] = useState(false)
  if (!value) return null

  return (
    <div className="flex items-center gap-3 border-b border-white/5 py-2.5 last:border-0">
      <span className="w-24 shrink-0 text-xs text-slate-400">{label}</span>
      <span className={`flex-1 text-sm text-slate-100 ${mono ? 'font-mono tracking-wide tabular-nums' : ''}`}>
        {revealed ? value : maskedValue}
      </span>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100 active:scale-95"
        aria-label={revealed ? '隠す' : '表示'}
      >
        {revealed ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
      <CopyButton value={value} label={label} />
    </div>
  )
}
