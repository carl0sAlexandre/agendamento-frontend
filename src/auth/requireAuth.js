import { redirect } from '@tanstack/react-router'

export const TOKEN_STORAGE_KEY = 'token'
export const USER_STORAGE_KEY = 'usuario'

export const SESSION_IDLE_MS = 30 * 60 * 1000

export const HOME_POR_TIPO = {
  cliente: '/explorar',
  prestador: '/profissional',
  administrador: '/admin',
}

export function getToken() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)?.trim()
    return token && token !== 'null' && token !== 'undefined' ? token : null
  } catch {
    return null
  }
}

export function getUsuario() {
  try {
    const usuario = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) ?? 'null')
    return usuario && typeof usuario.tipo === 'string' ? usuario : null
  } catch {
    return null
  }
}

export function saveSession(token, usuario) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuario ?? null))
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  } catch {
    return
  }
}

export function homeFor(usuario) {
  return HOME_POR_TIPO[usuario?.tipo] ?? '/login'
}

export function requireAuth() {
  if (!getToken()) {
    throw redirect({ to: '/login', replace: true })
  }
}

export function requireRole(...tipos) {
  return () => {
    const loginDaArea = tipos.includes('cliente') ? '/login' : '/login-equipe'
    if (!getToken()) {
      throw redirect({ to: loginDaArea, replace: true })
    }
    const usuario = getUsuario()
    if (!usuario) {
      clearSession()
      throw redirect({ to: loginDaArea, replace: true })
    }
    if (!tipos.includes(usuario.tipo)) {
      throw redirect({ to: homeFor(usuario), replace: true })
    }
  }
}
