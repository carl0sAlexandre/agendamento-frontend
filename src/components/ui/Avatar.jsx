import { iniciais } from '../../lib/format.js'

const sizes = {
  sm: 'size-9 text-[12px]',
  md: 'size-12 text-[13px]',
  lg: 'size-14 text-[14px]',
}

export function Avatar({ nome, size = 'md', className = '' }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-primary-light font-bold text-primary ${sizes[size]} ${className}`}>
      {iniciais(nome)}
    </span>
  )
}

export function BrandMark({ tone = 'primary', className = '' }) {
  const color = tone === 'accent' ? 'bg-accent text-ink' : 'bg-primary text-white'
  return (
    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-lg font-extrabold ${color} ${className}`}>A</span>
  )
}
