import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { StandaloneLayout } from '../../components/layout/AuthLayouts.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Notice } from '../../components/ui/Notice.jsx'

export default function ForgotPasswordPage() {
  const [enviado, setEnviado] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setEnviado(true)
  }

  return (
    <StandaloneLayout>
      <div className="mx-auto max-w-[530px] lg:mt-8">
        <Card className="sm:px-[34px] sm:py-8">
          <Badge className="px-6 uppercase">Acesso seguro</Badge>
          <h1 className="mt-5 text-[26px] font-bold">Recuperar sua senha</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            Informe o e-mail associado à sua conta.<br />Enviaremos instruções para redefinir a senha.
          </p>
          <form onSubmit={handleSubmit} className="mt-9 space-y-9">
            <Field label="E-mail cadastrado" name="email" type="email" autoComplete="email" placeholder="seu@email.com" required />
            <Button type="submit" block>Enviar link de recuperação</Button>
          </form>
          <p className="mt-7 mb-4 text-center">
            <Link to="/login" className="text-[13.5px] font-bold text-primary hover:underline">Voltar para o login</Link>
          </p>
        </Card>

        {enviado ? (
          <div role="status" className="mt-7">
            <Notice tone="success" title="Solicitação enviada" className="px-5 py-5">
              Se o e-mail estiver cadastrado, você receberá as instruções em instantes.
            </Notice>
          </div>
        ) : null}
      </div>
    </StandaloneLayout>
  )
}
