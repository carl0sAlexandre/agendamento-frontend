import { useRef, useState } from 'react'
import { Link, useRouter, useSearch } from '@tanstack/react-router'
import { clearSession, homeFor } from '../../auth/requireAuth.js'
import { getLoginErrorMessage, login } from '../../services/auth.js'
import { AuthSplit } from '../../components/layout/AuthLayouts.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Pills } from '../../components/ui/Pills.jsx'

const PERFIS = [
  { value: 'profissional', label: 'Profissional' },
  { value: 'administrador', label: 'Administrador' },
]

export default function TeamLoginPage() {
  const search = useSearch({ from: '/login-equipe' })
  const [perfil, setPerfil] = useState(search.perfil)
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
    setError('')

    try {
      const data = await login({ email: form.get('email'), password: form.get('password') })
      if (data.usuario.tipo === 'cliente') {
        clearSession()
        setError('Esta conta é de cliente. Use o login do cliente para continuar.')
        return
      }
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
    <AuthSplit variant="equipe">
      <h1 className="text-[25px] font-bold tracking-[-0.01em] sm:px-5">Acesso profissional e gestão</h1>
      <div className="sm:px-5">
        <p className="mt-3 mb-2.5 text-[13.5px] text-muted">Escolha o tipo de acesso</p>
        <Pills options={PERFIS} value={perfil} onChange={setPerfil} label="Tipo de acesso" className="[&_button]:min-w-[190px] max-sm:[&_button]:min-w-0 max-sm:[&_button]:flex-1" />

        <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="mt-9 space-y-4">
          <Field label="E-mail" name="email" type="email" autoComplete="username" placeholder={`${perfil}@exemplo.com`} disabled={isSubmitting} required />
          <Field label="Senha" name="password" type="password" autoComplete="current-password" placeholder="Digite sua senha" disabled={isSubmitting} required />
          <div className="flex justify-end">
            <Link to="/recuperar-senha" className="text-[13px] font-bold text-primary hover:underline">Esqueceu a senha?</Link>
          </div>
          <Button type="submit" block disabled={isSubmitting}>
            {isSubmitting ? 'Entrando…' : `Entrar como ${perfil}`}
          </Button>
          {error ? <p className="text-[13px] text-danger" role="alert">{error}</p> : null}
        </form>

        <p className="mt-10 text-[12.5px] text-muted">As credenciais, a sessão e as permissões são validadas pelo servidor.</p>
        <p className="mt-3 text-[13px]">
          É cliente? <Link to="/login" className="font-bold text-primary hover:underline">Entrar como cliente</Link>
        </p>
        <p className="mt-2 text-[13px]">
          Ainda não usa a plataforma? <Link to="/cadastro-negocio" className="font-bold text-primary hover:underline">Cadastre seu negócio</Link>
        </p>
      </div>
    </AuthSplit>
  )
}
