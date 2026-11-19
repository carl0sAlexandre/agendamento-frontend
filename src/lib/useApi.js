import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Carrega dados da API e acompanha carregamento e erro.
 *
 * `chave` identifica o que está sendo carregado (ex.: `agenda:2026-10-22`):
 * quando muda, a busca é refeita. Use `null` para não buscar ainda.
 * `recarregar()` busca de novo mantendo os dados atuais na tela até a resposta.
 */
export function useApi(chave, carregar) {
  const carregarRef = useRef(carregar)
  useLayoutEffect(() => {
    carregarRef.current = carregar
  })

  const [versao, setVersao] = useState(0)
  const [estado, setEstado] = useState({ id: null, data: undefined, error: null })
  const id = chave === null ? null : `${chave}#${versao}`

  useEffect(() => {
    if (id === null) return undefined
    let ativo = true
    carregarRef.current().then(
      (data) => { if (ativo) setEstado({ id, data, error: null }) },
      (error) => { if (ativo) setEstado({ id, data: undefined, error }) },
    )
    return () => { ativo = false }
  }, [id])

  const recarregar = useCallback(() => setVersao((v) => v + 1), [])
  const mesmaChave = chave !== null && estado.id?.startsWith(`${chave}#`)
  const atualizado = estado.id === id

  return {
    data: mesmaChave ? estado.data : undefined,
    error: atualizado ? estado.error : null,
    loading: chave !== null && !atualizado,
    recarregar,
    /** Substitui os dados localmente (ex.: depois de salvar, com a resposta da API) */
    definir: (data) => setEstado({ id, data, error: null }),
  }
}
