import { useNavigate, useSearch } from '@tanstack/react-router'
import { horariosLivres } from '../../data/mock.js'
import { horariosDisponiveis, useStore } from '../../data/store.js'
import { dataComDiaSemana, dataCurta, diaMes } from '../../lib/format.js'
import { profissionaisDoServico, resolveBooking, SEM_PREFERENCIA } from '../../components/booking/bookingSearch.js'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Pills, SlotGrid } from '../../components/ui/Pills.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const DATAS = Object.keys(horariosLivres)

export default function BookingTimePage() {
  const search = useSearch({ from: '/_cliente/agendar/horario' })
  const navigate = useNavigate()
  const { servico, profissional } = resolveBooking(search)
  const data = search.data ?? DATAS[0]
  useStore((state) => state.agendamentos)

  const candidatos = search.profissional === SEM_PREFERENCIA || !profissional ? profissionaisDoServico(servico) : [profissional]
  const livresPorProfissional = candidatos.map((p) => ({ p, horarios: horariosDisponiveis(data, p.nome, servico?.duracao_estimada ?? 30) }))
  const slots = [...new Set(livresPorProfissional.flatMap((x) => x.horarios))].sort()

  function escolher(horario) {
    navigate({ to: '.', search: { ...search, data, horario }, replace: true })
  }

  function continuar() {
    const livre = livresPorProfissional.find((x) => x.horarios.includes(search.horario))
    navigate({ to: '/agendar/revisar', search: { ...search, data, profissional: livre.p.id } })
  }

  return (
    <>
      <Stepper atual={3} />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_440px] lg:gap-11">
        <section aria-labelledby="titulo-horario">
          <h1 id="titulo-horario" className="text-[21px] font-bold">Quando fica melhor para você?</h1>
          <p className="mt-1 text-[13px] text-muted">Os horários exibidos estão livres agora e são confirmados novamente ao finalizar.</p>

          <h2 className="mt-8 mb-3 text-[14px] font-bold">Selecione a data</h2>
          <Pills
            label="Datas"
            options={DATAS.map((d) => ({ value: d, label: `${diaMes(d).dia} ${diaMes(d).mes}` }))}
            value={data}
            onChange={(d) => navigate({ to: '.', search: { ...search, data: d, horario: undefined }, replace: true })}
            className="[&_button]:min-w-[118px]"
          />

          <h2 className="mt-8 mb-3 text-[14px] font-bold">Horários disponíveis</h2>
          {slots.length ? (
            <SlotGrid slots={slots} value={search.horario} onChange={escolher} />
          ) : (
            <EmptyState icon="calendar" title="Nenhum horário livre nesta data" description="Escolha outra data para ver mais opções." />
          )}
        </section>

        <Card as="aside" className="lg:mt-3">
          <h2 className="text-[17px] font-bold">Seu agendamento</h2>
          <dl className="mt-3 divide-y divide-line">
            <SummaryRow label="Serviço">{servico?.nome ?? '—'}</SummaryRow>
            <SummaryRow label="Profissional">{search.profissional === SEM_PREFERENCIA ? 'Sem preferência' : profissional?.nome}</SummaryRow>
            <SummaryRow label="Data">{dataComDiaSemana(data)}</SummaryRow>
            <SummaryRow label="Horário">{search.horario ?? '—'}</SummaryRow>
          </dl>
          <p className="mt-4 text-[12.5px] text-muted">Etapa 3 de 4 • {dataCurta(data)}</p>
          <Button block className="mt-6" disabled={!search.horario || !slots.includes(search.horario)} onClick={continuar}>
            Revisar agendamento
          </Button>
        </Card>
      </div>
    </>
  )
}
