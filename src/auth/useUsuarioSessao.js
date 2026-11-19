import { useSyncExternalStore } from 'react'
import { USER_STORAGE_KEY } from './requireAuth.js'

function ler() {
  try {
    return localStorage.getItem(USER_STORAGE_KEY)
  } catch {
    return null
  }
}

function assinar(avisar) {
  window.addEventListener('sessao-atualizada', avisar)
  window.addEventListener('storage', avisar)
  return () => {
    window.removeEventListener('sessao-atualizada', avisar)
    window.removeEventListener('storage', avisar)
  }
}

/** Usuário da sessão que se atualiza quando o perfil ou a foto mudam */
export function useUsuarioSessao() {
  const bruto = useSyncExternalStore(assinar, ler)
  try {
    return JSON.parse(bruto ?? 'null')
  } catch {
    return null
  }
}
