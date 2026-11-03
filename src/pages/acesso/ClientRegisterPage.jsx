import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AuthSplit } from '../../components/layout/AuthLayouts.jsx'
import { BrandMark } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'

export default function ClientRegisterPage() {
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('O cadastro será habilitado assim que a API de cadastro estiver disponível.')
  }

  return (
    <AuthSplit
      footer={(
        <Link to="/login-equipe" search={{ perfil: 'administrador' }} className="text-[13.5px] font-bold text-primary hover:underline">
          Para estabelecimentos: Cadastre seu negócio →
        </Link>
      )}
    >
      <BrandMark className="size-12 rounded-xl text-[22px]" />
      <h1 className="mt-7 text-[26px] font-bold tracking-[-0.01em]">Crie sua conta</h1>
      <p className="mt-1 text-[14px] text-muted">Comece a marcar serviços em menos de um minuto.</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <Field label="Nome completo" name="nome" autoComplete="name" placeholder="Seu nome completo" required />
        <Field label="Telefone com DDD" name="telefone" type="tel" autoComplete="tel" placeholder="(64) 99999-0000" required />
        <Field label="E-mail" name="email" type="email" autoComplete="email" placeholder="seu@email.com" required />
        <Field label="Senha" name="senha" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} required />
        <Checkbox name="consentimento" required>
          Li e aceito os <Link to="/ajuda" className="font-semibold text-primary underline">termos e a política de privacidade</Link>.
        </Checkbox>
        <Button type="submit" block>Criar conta</Button>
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
