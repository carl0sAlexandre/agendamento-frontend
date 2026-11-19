import { api } from '../services/api.js'

/**
 * A API guarda só o caminho público (ex.: /uploads/usuarios/ab12.webp).
 * O arquivo é servido pelo mesmo servidor da API, então o endereço usa a
 * mesma base do Axios (em desenvolvimento, o proxy /api do Vite).
 */
export function urlFoto(caminho) {
  if (!caminho) return null
  const base = (api.defaults.baseURL || '').replace(/\/$/, '')
  return `${base}${caminho}`
}

export const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
