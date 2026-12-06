import { SECOES_AJUDA } from '../../lib/ajuda.js'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'


export default function HelpPage() {
  return (
    <>
      <PageTitle title="Ajuda" description="Regras de agendamento e como tratamos seus dados." />
      <div className="grid gap-5 md:grid-cols-2">
        {SECOES_AJUDA.map((s) => (
          <Card key={s.titulo}>
            <CardTitle>{s.titulo}</CardTitle>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{s.texto}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
