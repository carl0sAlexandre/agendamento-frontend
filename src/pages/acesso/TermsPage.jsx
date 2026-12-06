import { StandaloneLayout } from '../../components/layout/AuthLayouts.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { SECOES_AJUDA } from '../../lib/ajuda.js'

/**
 * Termos e política de privacidade abertos sem login (RF12): o cadastro exige
 * o aceite, então o texto precisa estar acessível antes de a conta existir.
 */
export default function TermsPage() {
  return (
    <StandaloneLayout>
      <PageTitle title="Termos e política de privacidade" description="Regras de agendamento e como tratamos seus dados." />
      <div className="grid gap-5 md:grid-cols-2">
        {SECOES_AJUDA.map((s) => (
          <Card key={s.titulo}>
            <CardTitle>{s.titulo}</CardTitle>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{s.texto}</p>
          </Card>
        ))}
      </div>
    </StandaloneLayout>
  )
}
