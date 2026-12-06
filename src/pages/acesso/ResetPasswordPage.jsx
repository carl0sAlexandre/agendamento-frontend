import { useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { redefinirSenha, validarRecuperacao } from '../../services/auth.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { StandaloneLayout } from '../../components/layout/AuthLayouts.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Notice } from '../../components/ui/Notice.jsx'
import { LoadingState } from '../../components/ui/States.jsx'

function VoltarLogin() {
  return (
    <p className="mt-7 mb-2 text-center">
      <Link to="/login" className="text-[13.5px] font-bold text-primary hover:underline">Voltar para o login</Link>
    </p>
  )
}

function LinkInvalido({ mensagem }) {
  return (
    <>
      <h1 className="mt-5 text-[26px] font-bold">Link inválido</h1>
      <Notice tone="danger" className="mt-5">{mensagem || 'Este link é inválido ou já expirou. Peça um novo link de recuperação.'}</Notice>
      <ButtonLink to="/recuperar-senha" block className="mt-8">Pedir um novo link</ButtonLink>
      <VoltarLogin />
    </>
  )
}

function Formulario({ token, nome }) {
  const [concluido, setConcluido] = useState(null)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (form.get('nova_senha') !== form.get('confirmacao')) {
      setErro('A confirmação não confere com a nova senha.')
      return
    }
    setEnviando(true)
    setErro('')
    try {
      setConcluido(await redefinirSenha(token, form.get('nova_senha')))
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível alterar a senha.'))
      setEnviando(false)
    }
  }

  if (concluido) {
    const equipe = concluido.tipo !== 'cliente'
    return (
      <>
        <h1 className="mt-5 text-[26px] font-bold">Senha alterada</h1>
        <Notice tone="success" className="mt-5">{concluido.message} Por segurança, as sessões abertas em outros aparelhos foram encerradas.</Notice>
        {equipe
          ? <ButtonLink to="/login-equipe" search={{ perfil: concluido.tipo === 'administrador' ? 'administrador' : 'profissional' }} block className="mt-8">Ir para o login</ButtonLink>
          : <ButtonLink to="/login" block className="mt-8">Ir para o login</ButtonLink>}
      </>
    )
  }

  return (
    <>
      <h1 className="mt-5 text-[26px] font-bold">Criar nova senha</h1>
      <p className="mt-3 text-[14px] text-muted">Olá, {nome.split(' ')[0]}. Escolha uma senha nova para a sua conta.</p>
      <form onSubmit={salvar} className="mt-8 space-y-5">
        <Field label="Nova senha" name="nova_senha" type="password" autoComplete="new-password" minLength={8} required hint="Mínimo de 8 caracteres" disabled={enviando} />
        <Field label="Confirme a nova senha" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required disabled={enviando} />
        {erro ? <Notice tone="danger">{erro}</Notice> : null}
        <Button type="submit" block disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar nova senha'}</Button>
      </form>
      <VoltarLogin />
    </>
  )
}

export default function ResetPasswordPage() {
  const { token } = useSearch({ from: '/redefinir-senha' })
  const estado = useApi(token ? `recuperacao:${token}` : null, () => validarRecuperacao(token))

  return (
    <StandaloneLayout>
      <div className="mx-auto max-w-[530px] lg:mt-8">
        <Card className="sm:px-[34px] sm:py-8">
          <Badge className="px-6 uppercase">Acesso seguro</Badge>
          {!token ? <LinkInvalido />
            : estado.error ? <LinkInvalido mensagem={estado.error.response?.data?.message} />
              : !estado.data ? <div className="mt-6"><LoadingState label="Conferindo o link..." rows={2} /></div>
                : <Formulario token={token} nome={estado.data.nome} />}
        </Card>
      </div>
    </StandaloneLayout>
  )
}
