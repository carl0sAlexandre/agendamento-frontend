import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { cadastrarCliente } from '../../services/auth.js'
import { mensagemErro } from '../../lib/erros.js'
import { AuthSplit } from '../../components/layout/AuthLayouts.jsx'
import { BrandMark } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'

export default function ClientRegisterPage() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const router = useRouter()

  async function handleSubmit(event) {
    event.preventDefault()
    if (enviando) return
    const form = new FormData(event.currentTarget)
    setEnviando(true)
    setError('')
    try {
      await cadastrarCliente({
        nome: form.get('nome'),
        telefone: form.get('telefone'),
        email: form.get('email'),
        senha: form.get('senha'),
        consentimento: form.get('consentimento') === 'on',
      })
      await router.invalidate()
      await router.navigate({ to: '/explorar', replace: true })
    } catch (erro) {
      setError(mensagemErro(erro, 'Não foi possível criar a conta.'))
      setEnviando(false)
    }
  }

  return (
    <AuthSplit
      footer={(
        <Link to="/cadastro-negocio" className="text-[13.5px] font-bold text-primary hover:underline">
          Para estabelecimentos: Cadastre seu negócio →
        </Link>
      )}
    >
      <BrandMark className="size-12 rounded-xl text-[22px]" />
      <h1 className="mt-7 text-[26px] font-bold tracking-[-0.01em]">Crie sua conta</h1>
      <p className="mt-1 text-[14px] text-muted">Comece a marcar serviços em menos de um minuto.</p>

      <form onSubmit={handleSubmit} aria-busy={enviando} className="mt-7 space-y-4">
        <Field label="Nome completo" name="nome" autoComplete="name" placeholder="Seu nome completo" maxLength={LIMITES.nome} required />
        <PhoneField label="Telefone com DDD" name="telefone" required />
        <Field label="E-mail" name="email" type="email" autoComplete="email" placeholder="seu@email.com" required />
        <Field label="Senha" name="senha" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} required />
        <Checkbox name="consentimento" required>
          Li e aceito os <Link to="/termos" target="_blank" rel="noopener" className="font-semibold text-primary underline">termos e a política de privacidade</Link>.
        </Checkbox>
        <Button type="submit" block disabled={enviando}>{enviando ? 'Criando conta…' : 'Criar conta'}</Button>
        {error ? <p className="text-[13px] text-danger" role="alert">{error}</p> : null}
      </form>

      <Button variant="outline" block className="mt-4" onClick={() => setMessage('Cadastro com Google ainda não está disponível.')}>
        Continuar com Google
      </Button>
      <p className="min-h-5 pt-2 text-center text-[13px] text-primary" role="status">{message}</p>

      <p className="mt-2 text-center text-[13.5px] font-bold text-primary">
        Já tem uma conta? <Link to="/login" className="hover:underline">Entrar</Link>
      </p>
    </AuthSplit>
  )
}
