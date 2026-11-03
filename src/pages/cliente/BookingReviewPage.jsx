import { useState } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { clienteAtual } from '../../data/mock.js'
import { criarAgendamento } from '../../data/store.js'
import { dataComDiaSemana, moeda } from '../../lib/format.js'
import { resolveBooking } from '../../components/booking/bookingSearch.js'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'
import { ConflictAlert, EmptyState } from '../../components/ui/States.jsx'

export default function BookingReviewPage() {
  const search = useSearch({ from: '/_cliente/agendar/revisar' })
  const navigate = useNavigate()
  const { estabelecimento, servico, profissional, horarioFim } = resolveBooking(search)
  const [conflito, setConflito] = useState(false)

  if (!servico || !profissional || !search.data || !search.horario) {
    return (
      <EmptyState
        icon="calendar"
        title="Agendamento incompleto"
        description="Escolha o serviço, o profissional e o horário antes de confirmar."
        action={<ButtonLink to="/agendar/servico" search={{ estabelecimento: search.estabelecimento }} size="sm">Começar agendamento</ButtonLink>}
      />
    )
  }

  function confirmar(event) {
    event.preventDefault()
    const resultado = criarAgendamento({
      servico: servico.nome,
      estabelecimento: estabelecimento.nome,
      profissional: profissional.nome,
      data: search.data,
      horario_inicio: search.horario,
      horario_fim: horarioFim,
      valor: servico.preco,
    })
    if (!resultado.ok) {
      setConflito(true)
      return
    }
    navigate({ to: '/agendar/confirmado/$id', params: { id: String(resultado.agendamento.id) }, replace: true })
  }

  return (
    <>
      <Stepper atual={4} />
      <h1 className="text-[21px] font-bold">Confira antes de confirmar</h1>
      <p className="mt-1 text-[13px] text-muted">Revise os dados e informe como podemos entrar em contato.</p>

      {conflito ? (
        <div className="mt-6 max-w-2xl">
          <ConflictAlert
            horario={search.horario}
            onChooseAnother={() => navigate({ to: '/agendar/horario', search: { ...search, horario: undefined } })}
          />
        </div>
      ) : null}

      <div className="mt-11 grid items-start gap-6 lg:grid-cols-[570px_1fr] lg:gap-11">
        <Card className="!py-3">
          <dl>
            <SummaryRow label="Serviço">{servico.nome}</SummaryRow>
            <SummaryRow label="Profissional">{profissional.nome}</SummaryRow>
            <SummaryRow label="Data">{dataComDiaSemana(search.data)}</SummaryRow>
            <SummaryRow label="Horário">{search.horario} às {horarioFim}</SummaryRow>
            <SummaryRow label="Total" strong>{moeda(servico.preco)}</SummaryRow>
          </dl>
          <p className="mt-2 mb-1 text-[12.5px]">
            <Link to="/agendar/horario" search={search} className="font-semibold text-primary underline">Alterar horário</Link>
          </p>
        </Card>

        <Card>
          <h2 className="text-[17px] font-bold">Dados para confirmação</h2>
          <form onSubmit={confirmar} className="mt-5 space-y-4">
            <Field label="Nome completo" name="nome" defaultValue={clienteAtual.nome} autoComplete="name" required />
            <Field label="Telefone" name="telefone" type="tel" defaultValue={clienteAtual.telefone} autoComplete="tel" required />
            <Checkbox name="consentimento" required className="pt-3">
              Li a <Link to="/ajuda" className="font-semibold text-primary underline">política de privacidade</Link> e concordo com os termos.
            </Checkbox>
            <Button type="submit" block className="mt-3">Confirmar agendamento</Button>
          </form>
        </Card>
      </div>
    </>
  )
}
