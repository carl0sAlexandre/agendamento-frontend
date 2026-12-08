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

/** Atualiza nome/e-mail/foto guardados na sessão (os menus leem daqui) */
export function atualizarUsuarioSessao(perfil) {
  const token = getToken()
  const usuario = getUsuario()
  if (!token || !usuario) return
  try {
    saveSession(token, { ...usuario, nome: perfil.nome, email: perfil.email, foto: perfil.foto ?? null })
    window.dispatchEvent(new Event('sessao-atualizada'))
  } catch {
    // Sem armazenamento disponível: os menus só atualizam no próximo login
  }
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
  if (usuario?.tipo === 'prestador') {
    return usuario.permissoes?.includes('agenda') ? '/profissional' : '/profissional/perfil'
  }
  return HOME_POR_TIPO[usuario?.tipo] ?? '/login'
}

export function requireAuth() {
  if (!getToken()) {
    throw redirect({ to: '/login', replace: true })
  }
}

/**
 * Permissão do profissional, como veio no login (o administrador tem todas).
 * Só esconde botões: o backend confere a permissão em cada requisição.
 */
export function temPermissao(permissao) {
  const usuario = getUsuario()
  return usuario?.tipo === 'administrador' || Boolean(usuario?.permissoes?.includes(permissao))
}

/** Primeira página do profissional que as permissões atuais liberam */
export function homeProfissional() {
  return temPermissao('agenda') ? '/profissional' : '/profissional/perfil'
}

/**
 * Guarda de rota do profissional: sem a permissão, volta para uma página liberada
 * em vez de abrir uma tela que só receberia 403 do backend.
 */
export function requirePermissao(permissao) {
  return () => {
    if (!temPermissao(permissao)) {
      throw redirect({ to: homeProfissional(), replace: true })
    }
  }
}

/** Guarda das telas de quem atende: o dono só entra se também atender clientes */
export function requireAtende() {
  return () => {
    if (!getUsuario()?.atende) {
      throw redirect({ to: homeFor(getUsuario()), replace: true })
    }
  }
}

/** Grava as permissões atuais (vindas de GET /Me) na sessão e avisa os menus */
export function atualizarPermissoesSessao(permissoes, atende) {
  const token = getToken()
  const usuario = getUsuario()
  if (!token || !usuario || !Array.isArray(permissoes)) return false
  const atendeAtual = typeof atende === 'boolean' ? atende : Boolean(usuario.atende)
  const mudou = JSON.stringify(usuario.permissoes ?? []) !== JSON.stringify(permissoes) || Boolean(usuario.atende) !== atendeAtual
  if (mudou) {
    try {
      saveSession(token, { ...usuario, permissoes, atende: atendeAtual })
      window.dispatchEvent(new Event('sessao-atualizada'))
    } catch {
      return false
    }
  }
  return mudou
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
