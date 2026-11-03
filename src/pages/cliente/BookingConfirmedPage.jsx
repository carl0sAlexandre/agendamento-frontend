import { useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { encontrarAgendamento } from '../../data/store.js'
import { baixarArquivo } from '../../lib/download.js'
import { dataNumerica, moeda } from '../../lib/format.js'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

function baixarCalendario(a) {
  const inicio = `${a.data.replaceAll('-', '')}T${a.horario_inicio.replace(':', '')}00`
  const fim = `${a.data.replaceAll('-', '')}T${a.horario_fim.replace(':', '')}00`
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Agenda Local//PT-BR', 'BEGIN:VEVENT',
    `UID:agendamento-${a.id}@agendalocal`, `DTSTART:${inicio}`, `DTEND:${fim}`,
    `SUMMARY:${a.servico} — ${a.estabelecimento}`, `DESCRIPTION:Profissional: ${a.profissional}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  baixarArquivo('agendamento.ics', ics, 'text/calendar')
}

export default function BookingConfirmedPage() {
  const { id } = useParams({ from: '/_cliente/agendar/confirmado/$id' })
  const agendamento = encontrarAgendamento(id)
  const [baixado, setBaixado] = useState(false)

  if (!agendamento) {
    return <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/meus-agendamentos" size="sm">Ver meus horários</ButtonLink>} />
  }

  function adicionarAoCalendario() {
    baixarCalendario(agendamento)
    setBaixado(true)
  }

  return (
    <div className="mx-auto flex max-w-[460px] flex-col items-center pt-4 text-center lg:pt-14">
      <span className="grid size-16 place-items-center rounded-full bg-success-light text-success">
        <Icon name="check" className="size-8" />
      </span>
      <h1 className="mt-5 text-[24px] font-bold">Horário confirmado!</h1>
      <p className="mt-1 text-[13.5px] text-muted">Seu agendamento foi registrado com sucesso.</p>

      <Card className="mt-7 w-full !py-3 text-left">
        <dl>
          <SummaryRow label="Estabelecimento">{agendamento.estabelecimento}</SummaryRow>
          <SummaryRow label="Serviço">{agendamento.servico}</SummaryRow>
          <SummaryRow label="Profissional">{agendamento.profissional}</SummaryRow>
          <SummaryRow label="Data e horário">{dataNumerica(agendamento.data)}, às {agendamento.horario_inicio}</SummaryRow>
          <SummaryRow label="Valor">{moeda(agendamento.valor)}</SummaryRow>
        </dl>
      </Card>

      <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
        <ButtonLink to="/meus-agendamentos">Ver meus horários</ButtonLink>
        <Button variant="outline" onClick={adicionarAoCalendario}>Adicionar ao calendário</Button>
      </div>
      <p className="mt-3 min-h-5 text-[12.5px] text-muted" role="status">{baixado ? 'Arquivo do calendário baixado.' : ''}</p>
    </div>
  )
}
