import { useState } from 'react'
import { iniciais } from '../../lib/format.js'
import { urlFoto } from '../../lib/foto.js'

const sizes = {
  sm: 'size-9 text-[12px]',
  md: 'size-12 text-[13px]',
  lg: 'size-14 text-[14px]',
}

/** Foto da pessoa; sem foto (ou se ela não carregar), mostra as iniciais */
export function Avatar({ nome, foto, size = 'md', className = '' }) {
  const [falhou, setFalhou] = useState(null)
  const src = urlFoto(foto)
  if (src && falhou !== src) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        onError={() => setFalhou(src)}
        className={`shrink-0 rounded-full object-cover ${sizes[size]} ${className}`}
      />
    )
  }
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-primary-light font-bold text-primary ${sizes[size]} ${className}`}>
      {iniciais(nome)}
    </span>
  )
}

/** Capa do estabelecimento: a foto, ou o degradê padrão quando não houver */
export function Capa({ foto, className = '' }) {
  const src = urlFoto(foto)
  return src
    ? <img src={src} alt="" aria-hidden="true" className={`w-full object-cover ${className}`} />
    : <div aria-hidden="true" className={`bg-linear-to-br from-primary to-primary-mid ${className}`} />
}

export function BrandMark({ tone = 'primary', className = '' }) {
  const color = tone === 'accent' ? 'bg-accent text-ink' : 'bg-primary text-white'
  return (
    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-lg font-extrabold ${color} ${className}`}>A</span>
  )
}
