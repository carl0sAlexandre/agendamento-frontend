import { api } from './api.js'
import { clearSession, saveSession } from '../auth/requireAuth.js'

export async function login({ email, password }) {
  const { data } = await api.post('/Login', {
    email: email.trim(),
    password,
  }, { skipAuth: true })
  return iniciarSessao(data)
}

export async function cadastrarCliente(campos) {
  const { data } = await api.post('/Cadastro', campos, { skipAuth: true })
  return iniciarSessao(data)
}

export async function cadastrarNegocio(campos) {
  const { data } = await api.post('/CadastroNegocio', campos, { skipAuth: true })
  return iniciarSessao(data)
}

function iniciarSessao(data) {
  const token = typeof data?.token === 'string' ? data.token.trim() : ''
  if (!token || token === 'null' || token === 'undefined') {
    throw new Error('O servidor não retornou um token de acesso válido.')
  }
  if (!data.usuario?.tipo) {
    throw new Error('O servidor não informou o perfil do usuário.')
  }

  try {
    saveSession(token, data.usuario)
  } catch {
    throw new Error('Não foi possível salvar a sessão. Permita o armazenamento neste navegador e tente novamente.')
  }

  return data
}

/** Recuperação de senha: a resposta é sempre a mesma, exista o e-mail ou não */
export async function solicitarRecuperacao(email) {
  const { data } = await api.post('/RecuperarSenha', { email: email.trim() }, { skipAuth: true })
  return data
}

export async function validarRecuperacao(token) {
  const { data } = await api.post('/ValidarRecuperacao', { token }, { skipAuth: true })
  return data
}

export async function redefinirSenha(token, novaSenha) {
  const { data } = await api.post('/RedefinirSenha', { token, nova_senha: novaSenha }, { skipAuth: true })
  return data
}

export async function logout() {
  await api.post('/Logout').catch(() => null)
  clearSession()
}

export function getLoginErrorMessage(error) {
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'O servidor demorou para responder. Tente novamente.'
    }
    if (error.isAxiosError) {
      return 'Não conseguimos falar com o servidor. Confira sua conexão e tente novamente.'
    }
    return error.message || 'Não foi possível entrar. Tente novamente.'
  }

  if ([401, 406].includes(error.response.status)) {
    return 'E-mail ou senha incorretos. Tente novamente.'
  }
  if (error.response.status === 429) {
    return 'Muitas tentativas de acesso. Aguarde um pouco e tente novamente.'
  }
  return 'Não foi possível entrar. Tente novamente mais tarde.'
}
