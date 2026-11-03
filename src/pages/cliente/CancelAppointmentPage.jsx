import { useNavigate, useParams } from '@tanstack/react-router'
import { cancelar, encontrarAgendamento, useStore } from '../../data/store.js'
import { dataNumerica, moeda } from '../../lib/format.js'
import { ANTECEDENCIA_MINIMA_HORAS, podeAlterar } from '../../lib/regras.js'
import { DeadlinePassed } from '../../components/booking/DeadlinePassed.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

export default function CancelAppointmentPage() {
  const { id } = useParams({ from: '/_cliente/meus-agendamentos/$id/cancelar' })
  const navigate = useNavigate()
  useStore((state) => state.agendamentos)
  const agendamento = encontrarAgendamento(id)

  if (!agendamento) {
    return <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/meus-agendamentos" size="sm">Voltar aos agendamentos</ButtonLink>} />
  }
  if (!podeAlterar(agendamento)) {
    return <DeadlinePassed agendamento={agendamento} />
  }

  function confirmar() {
    cancelar(agendamento.id)
    navigate({ to: '/meus-agendamentos' })
  }

  return (
    <>
      <PageTitle title="Cancelar agendamento" description="Confira os dados antes de confirmar o cancelamento." />
      <div className="grid items-start gap-7 lg:mx-[42px] lg:grid-cols-[1fr_420px]">
        <Card className="sm:!px-8 sm:!py-8">
          <StatusBadge status={agendamento.status} upper />
          <h2 className="mt-4 text-[25px] font-bold">{agendamento.servico}</h2>
          <p className="mt-1 border-b border-line pb-5 text-[14px] text-muted">{agendamento.estabelecimento}</p>
          <p className="mt-7 text-[16px]">Data: {dataNumerica(agendamento.data)} • {agendamento.horario_inicio}–{agendamento.horario_fim}</p>
          <p className="mt-4 text-[16px]">Profissional: {agendamento.profissional}</p>
          <p className="mt-4 text-[16px] font-bold text-primary">Valor: {moeda(agendamento.valor)}</p>
          <Notice className="mt-10">
            Cancelamentos só são aceitos até {ANTECEDENCIA_MINIMA_HORAS}h antes do início do atendimento.
          </Notice>
        </Card>

        <Card className="sm:!px-8 sm:!py-9">
          <h2 className="text-[21px] font-bold">Deseja mesmo cancelar?</h2>
          <p className="mt-4 text-[14px] text-muted">Esta ação libera o horário reservado e envia uma notificação de cancelamento.</p>
          <div className="mt-16 space-y-3">
            <Button variant="danger" block onClick={confirmar}>Sim, cancelar</Button>
            <ButtonLink to="/meus-agendamentos" variant="outline" block>Manter agendamento</ButtonLink>
          </div>
        </Card>
      </div>
    </>
  )
}
