import { useRef, useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { homeFor } from '../../auth/requireAuth.js'
import { getLoginErrorMessage, login } from '../../services/auth.js'
import { AuthSplit } from '../../components/layout/AuthLayouts.jsx'
import { BrandMark } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Field.jsx'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitting = useRef(false)
  const router = useRouter()

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting.current) return

    const form = new FormData(event.currentTarget)
    submitting.current = true
    setIsSubmitting(true)
    setMessage('')
    setError('')

    try {
      const data = await login({
        email: form.get('email'),
        password: form.get('password'),
      })
      await router.invalidate()
      await router.navigate({ to: homeFor(data.usuario), replace: true })
    } catch (error) {
      setError(getLoginErrorMessage(error))
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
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
      <h1 className="mt-7 text-[26px] font-bold tracking-[-0.01em]">Bem-vindo de volta</h1>
      <p className="mt-1 text-[14px] text-muted">Agende horários e acompanhe seus serviços.</p>

      <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="mt-7 space-y-4">
        <Field label="E-mail" name="email" type="email" autoComplete="username" placeholder="seu@email.com" disabled={isSubmitting} required />
        <div className="relative">
          <Field
            label="Senha"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            disabled={isSubmitting}
            required
            className="[&_input]:pr-24"
          />
          <button
            type="button"
            className="absolute right-1 bottom-1 min-h-10 cursor-pointer rounded-lg px-3 text-[13px] font-semibold text-primary hover:underline"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <div className="flex justify-end">
          <Link to="/recuperar-senha" className="text-[13px] font-bold text-primary hover:underline">Esqueci minha senha</Link>
        </div>
        <Button type="submit" block disabled={isSubmitting}>{isSubmitting ? 'Entrando…' : 'Entrar na minha conta'}</Button>
        {error ? <p className="text-[13px] text-danger" role="alert">{error}</p> : null}
      </form>

      <Button variant="outline" block className="mt-4" onClick={() => setMessage('Login com Google ainda não está disponível.')}>
        Continuar com Google
      </Button>
      <p className="min-h-5 pt-2 text-center text-[13px] text-primary" role="status">{message}</p>

      <p className="mt-2 text-center text-[13.5px] font-bold text-primary">
        Não tem cadastro? <Link to="/cadastro" className="hover:underline">Criar conta</Link>
      </p>
    </AuthSplit>
  )
}
