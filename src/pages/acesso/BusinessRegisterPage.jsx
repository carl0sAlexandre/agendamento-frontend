import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { cadastrarNegocio } from '../../services/auth.js'
import { mensagemErro } from '../../lib/erros.js'
import { CATEGORIAS } from '../../lib/negocio.js'
import { AuthSplit } from '../../components/layout/AuthLayouts.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'

export default function BusinessRegisterPage() {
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
      await cadastrarNegocio({
        nome: form.get('nome'),
        email: form.get('email'),
        senha: form.get('senha'),
        telefone: form.get('telefone'),
        consentimento: form.get('consentimento') === 'on',
        atende: form.get('atende') === 'on',
        estabelecimento: { nome: form.get('negocio'), categoria: form.get('categoria'), telefone: form.get('telefone') },
      })
      await router.invalidate()
      await router.navigate({ to: '/admin/configurar-negocio', replace: true })
    } catch (erro) {
      setError(mensagemErro(erro, 'Não foi possível cadastrar o negócio.'))
      setEnviando(false)
    }
  }

  return (
    <AuthSplit variant="equipe">
      <h1 className="text-[25px] font-bold tracking-[-0.01em] sm:px-5">Cadastre seu negócio</h1>
      <div className="sm:px-5">
        <p className="mt-2 text-[13.5px] text-muted">Crie a conta de administrador. Os horários e serviços são configurados em seguida.</p>
        <form onSubmit={handleSubmit} aria-busy={enviando} className="mt-7 space-y-4">
          <Field label="Nome do estabelecimento" name="negocio" placeholder="Ex.: Barbearia Dom Vitor" maxLength={LIMITES.nome} required />
          <Field label="Categoria" name="categoria" as="select" defaultValue="Barbearia">
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </Field>
          <Field label="Seu nome" name="nome" autoComplete="name" maxLength={LIMITES.nome} required />
          <PhoneField label="Telefone de contato" name="telefone" />
          <Field label="E-mail" name="email" type="email" autoComplete="email" required />
          <Field label="Senha" name="senha" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} required />
          <Checkbox name="atende" defaultChecked className="!text-ink">Eu também atendo clientes (entro na equipe)</Checkbox>
          <Checkbox name="consentimento" required>
            Li e aceito os <Link to="/termos" target="_blank" rel="noopener" className="font-semibold text-primary underline">termos e a política de privacidade</Link>.
          </Checkbox>
          <Button type="submit" block disabled={enviando}>{enviando ? 'Cadastrando…' : 'Cadastrar negócio'}</Button>
          {error ? <p className="text-[13px] text-danger" role="alert">{error}</p> : null}
        </form>
        <p className="mt-6 text-[13px]">
          Já tem cadastro? <Link to="/login-equipe" search={{ perfil: 'administrador' }} className="font-bold text-primary hover:underline">Entrar</Link>
        </p>
      </div>
    </AuthSplit>
  )
}
