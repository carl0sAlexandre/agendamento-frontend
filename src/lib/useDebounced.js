import { useEffect, useState } from 'react'

/** Devolve `valor` só depois de `ms` sem mudanças (evita uma requisição por tecla) */
export function useDebounced(valor, ms = 300) {
  const [atrasado, setAtrasado] = useState(valor)
  useEffect(() => {
    const timer = setTimeout(() => setAtrasado(valor), ms)
    return () => clearTimeout(timer)
  }, [valor, ms])
  return atrasado
}
