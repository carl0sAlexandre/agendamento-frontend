import { ANTECEDENCIA_MINIMA_HORAS } from '../../lib/regras.js'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const SECOES = [
  {
    titulo: 'Como agendar',
    texto: 'Escolha o estabelecimento, o serviço, o profissional (ou “Sem preferência”) e um horário livre. Revise os dados e confirme. Você recebe a confirmação na central de notificações.',
  },
  {
    titulo: 'Reagendar e cancelar',
    texto: `Você pode reagendar ou cancelar pelo menu “Meus horários” até ${ANTECEDENCIA_MINIMA_HORAS} horas antes do atendimento. Depois desse prazo, fale diretamente com o estabelecimento.`,
  },
  {
    titulo: 'Horários ocupados',
    texto: 'Um horário só pode ser reservado por uma pessoa. Se outra pessoa confirmar o mesmo horário antes de você, o sistema avisa e mostra outras opções.',
  },
  {
    titulo: 'Seus dados (LGPD)',
    texto: 'Usamos nome, telefone e e-mail apenas para gerenciar seus agendamentos. O estabelecimento é o controlador dos dados e a plataforma atua como operadora. Você pode solicitar a exportação ou a exclusão dos seus dados ao estabelecimento.',
  },
]

export default function HelpPage() {
  return (
    <>
      <PageTitle title="Ajuda" description="Regras de agendamento e como tratamos seus dados." />
      <div className="grid gap-5 md:grid-cols-2">
        {SECOES.map((s) => (
          <Card key={s.titulo}>
            <CardTitle>{s.titulo}</CardTitle>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{s.texto}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
