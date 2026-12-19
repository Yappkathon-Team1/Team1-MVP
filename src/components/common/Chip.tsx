import type { ButtonHTMLAttributes } from 'react'

/** 일반 요소 칩 (PRD 4.2: 칩은 유리 부품을 쓰지 않는다). 높이 32px */
export function Chip({ selected, accent, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; accent?: boolean }) {
  const tone = selected ? 'bg-neutral-900 text-white border-neutral-900' : accent ? 'border-rose-400 text-rose-600' : 'border-neutral-300 text-neutral-700'
  return <button type="button" className={`h-8 shrink-0 rounded-full border px-3 text-sm ${tone} ${className}`} {...rest} />
}
