import type { Brand } from '../lib/types'
import { BRAND_LABEL } from '../lib/brands'

interface BrandLogoProps {
  brand: Brand
  className?: string
}

const FILE: Record<Brand, string | null> = {
  visa: 'visa.svg',
  mastercard: 'mastercard.svg',
  jcb: 'jcb.svg',
  amex: 'amex.svg',
  diners: 'diners.svg',
  other: null,
}

/** 公式系のブランドカードSVG（public/brands）。未知ブランドは汎用カード */
export function BrandLogo({ brand, className = '' }: BrandLogoProps) {
  const file = FILE[brand]

  if (file) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}brands/${file}`}
        alt={BRAND_LABEL[brand]}
        loading="lazy"
        className={`inline-block rounded-[3px] object-cover ring-1 ring-ink-100/10 ${className}`}
      />
    )
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-[3px] bg-ink-800 text-ink-400 ring-1 ring-ink-100/10 ${className}`}
    >
      <span className="text-[8px] font-medium">CARD</span>
    </div>
  )
}
