import type { Brand } from '../lib/types'

interface BrandLogoProps {
  brand: Brand
  className?: string
}

/** 外部画像に依存しない、CSS で描くブランドロゴ */
export function BrandLogo({ brand, className = '' }: BrandLogoProps) {
  const base = `inline-flex items-center justify-center overflow-hidden rounded-md ${className}`

  switch (brand) {
    case 'visa':
      return (
        <div className={`${base} bg-white`}>
          <span className="text-[11px] font-extrabold italic tracking-tighter text-[#1a1f71]">
            VISA
          </span>
        </div>
      )
    case 'mastercard':
      return (
        <div className={`${base} bg-slate-950`}>
          <div className="flex items-center">
            <span className="block h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
            <span className="-ml-1.5 block h-3.5 w-3.5 rounded-full bg-[#f79e1b] mix-blend-screen" />
          </div>
        </div>
      )
    case 'jcb':
      return (
        <div className={`${base} gap-[2px] bg-white`}>
          <span className="block h-3.5 w-1 rounded-sm bg-[#0e4c96]" />
          <span className="block h-3.5 w-1 rounded-sm bg-[#e50012]" />
          <span className="block h-3.5 w-1 rounded-sm bg-[#009b3a]" />
        </div>
      )
    case 'amex':
      return (
        <div className={`${base} bg-[#006fcf]`}>
          <span className="text-[9px] font-bold tracking-tight text-white">AMEX</span>
        </div>
      )
    case 'diners':
      return (
        <div className={`${base} bg-[#0079be]`}>
          <span className="text-[7px] font-bold text-white">DINERS</span>
        </div>
      )
    default:
      return (
        <div className={`${base} bg-slate-700`}>
          <span className="text-[8px] font-semibold text-slate-200">CARD</span>
        </div>
      )
  }
}
