import { useState } from 'react'
import { listarMeusAgendamentos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataCurta, diaMes } from '../../lib/format.js'
import { ANTECEDENCIA_MINIMA_HORAS, prazoDe } from '../../lib/regras.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const ABAS = [
  { value: 'proximos', label: 'Próximos', vazio: 'Você não tem horários marcados.' },
  { value: 'anteriores', label: 'Anteriores', vazio: 'Seus atendimentos concluídos aparecerão aqui.' },
  { value: 'cancelados', label: 'Cancelados', vazio: 'Nenhum agendamento cancelado.' },
]

function AppointmentCard({ agendamento }) {
  const { dia, mes } = diaMes(agendamento.data)
  const ativo = ['confirmado', 'pendente'].includes(agendamento.status)
  const params = { id: String(agendamento.id) }

  return (
    <Card as="article" className="!p-4 sm:!px-4 sm:!py-5">
      <div className="flex gap-4">
        <div className="grid h-16 w-15 shrink-0 place-content-center rounded-lg bg-primary-light text-center text-primary">
          <span className="text-[22px] leading-none font-bold">{dia}</span>
          <span className="mt-1.5 text-[11px] font-bold text-muted">{mes}</span>
        </div>
        <div className="min-w-0">
          <h2 className="text-[16px] font-bold">{agendamento.servico}</h2>
          <p className="mt-1 text-[12.5px] text-muted">{agendamento.estabelecimento} • {agendamento.profissional}</p>
          <p className="mt-1.5 text-[12.5px] text-muted">{dataCurta(agendamento.data)} · {agendamento.horario_inicio}–{agendamento.horario_fim}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <StatusBadge status={agendamento.status} />
        {ativo ? (
          <>
            <ButtonLink to="/meus-agendamentos/$id/reagendar" params={params} variant="outline" size="sm" className="!px-3 sm:w-[104px]">Reagendar</ButtonLink>
            <ButtonLink to="/meus-agendamentos/$id/cancelar" params={params} variant="dangerSoft" size="sm" className="!px-3 sm:w-24">Cancelar</ButtonLink>
            {!agendamento.pode_alterar ? <span className="text-[12px] text-muted">Menos de {prazoDe(agendamento)}h para o início</span> : null}
          </>
        ) : null}
      </div>
    </Card>
  )
}

export default function MyAppointmentsPage() {
  const [aba, setAba] = useState('proximos')
  const atual = ABAS.find((a) => a.value === aba)
  const estado = useApi(`meus-agendamentos:${aba}`, () => listarMeusAgendamentos({ aba }))

  return (
    <>
      <PageTitle title="Meus agendamentos" description="Acompanhe, reagende ou cancele seus horários." />
      <Pills options={ABAS} value={aba} onChange={setAba} label="Filtrar agendamentos" variant="outline" className="mb-7 flex-nowrap gap-2 sm:gap-4 lg:gap-[54px] [&_button]:px-4 sm:[&_button]:min-w-[88px]" />

      <div className="grid items-start gap-9 lg:grid-cols-[1fr_442px]">
        <div className="space-y-4">
          <Carregando estado={estado} label="Carregando seus horários...">
            {(lista) => (lista.length
              ? lista.map((a) => <AppointmentCard key={a.id} agendamento={a} />)
              : <EmptyState icon="calendar" title="Nada por aqui" description={atual.vazio} action={<ButtonLink to="/explorar" size="sm">Agendar um serviço</ButtonLink>} />)}
          </Carregando>
        </div>

        <Card as="aside" className="hidden lg:block">
          <h2 className="text-[18px] font-bold">Precisa mudar o horário?</h2>
          <p className="mt-6 max-w-[340px] text-[13px] leading-relaxed text-muted">
            Cada estabelecimento define até quando é possível cancelar ou reagendar — normalmente {ANTECEDENCIA_MINIMA_HORAS} horas antes do atendimento.
          </p>
          <ButtonLink to="/ajuda" variant="outline" block className="mt-20">Entender regras</ButtonLink>
        </Card>
      </div>
    </>
  )
}
