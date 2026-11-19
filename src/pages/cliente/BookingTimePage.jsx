import { useNavigate, useSearch } from '@tanstack/react-router'
import { listarDiasDisponiveis, listarHorariosLivres } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataComDiaSemana, dataCurta, diaMes } from '../../lib/format.js'
import { SEM_PREFERENCIA, useBooking } from '../../components/booking/bookingSearch.js'
import { BookingGuard } from '../../components/booking/BookingGuard.jsx'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Pills, SlotGrid } from '../../components/ui/Pills.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

export default function BookingTimePage() {
  const search = useSearch({ from: '/_cliente/agendar/horario' })
  const navigate = useNavigate()
  const { estado, servico, profissional } = useBooking(search)
  const prestadorId = search.profissional === SEM_PREFERENCIA ? undefined : search.profissional
  const base = servico ? `${servico.id}:${prestadorId ?? SEM_PREFERENCIA}` : null

  const dias = useApi(base && `dias:${base}`, () => listarDiasDisponiveis({ servico_id: servico.id, prestador_id: prestadorId, dias: 14 }))
  const data = search.data ?? dias.data?.[0]?.data
  const horarios = useApi(base && data ? `horarios:${base}:${data}` : null, () => listarHorariosLivres({ servico_id: servico.id, prestador_id: prestadorId, data }))
  const escolhido = horarios.data?.find((h) => h.horario_inicio === search.horario)

  function continuar() {
    navigate({ to: '/agendar/revisar', search: { ...search, data, profissional: prestadorId ?? escolhido.prestadores[0] } })
  }

  return (
    <>
      <Stepper atual={3} />
      <BookingGuard search={search} estado={estado}>
        {() => (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_440px] lg:gap-11">
            <section aria-labelledby="titulo-horario">
              <h1 id="titulo-horario" className="text-[21px] font-bold">Quando fica melhor para você?</h1>
              <p className="mt-1 text-[13px] text-muted">Os horários exibidos estão livres agora e são confirmados novamente ao finalizar.</p>

              {!servico ? (
                <EmptyState icon="calendar" title="Escolha um serviço primeiro" />
              ) : (
                <Carregando estado={dias} label="Buscando datas livres...">
                  {(lista) => (lista.length ? (
                    <>
                      <h2 className="mt-8 mb-3 text-[14px] font-bold">Selecione a data</h2>
                      <Pills
                        label="Datas"
                        options={lista.map(({ data: d }) => ({ value: d, label: `${diaMes(d).dia} ${diaMes(d).mes}` }))}
                        value={data}
                        onChange={(d) => navigate({ to: '.', search: { ...search, data: d, horario: undefined }, replace: true })}
                        className="[&_button]:min-w-[118px]"
                      />

                      <h2 className="mt-8 mb-3 text-[14px] font-bold">Horários disponíveis</h2>
                      <Carregando estado={horarios} label="Buscando horários..." rows={2}>
                        {(slots) => (slots.length ? (
                          <SlotGrid
                            slots={slots.map((h) => h.horario_inicio)}
                            value={search.horario}
                            onChange={(horario) => navigate({ to: '.', search: { ...search, data, horario }, replace: true })}
                          />
                        ) : (
                          <EmptyState icon="calendar" title="Nenhum horário livre nesta data" description="Escolha outra data para ver mais opções." />
                        ))}
                      </Carregando>
                    </>
                  ) : (
                    <div className="mt-8">
                      <EmptyState icon="calendar" title="Sem horários nas próximas duas semanas" description="Tente outro profissional ou fale com o estabelecimento." />
                    </div>
                  ))}
                </Carregando>
              )}
            </section>

            <Card as="aside" className="lg:mt-3">
              <h2 className="text-[17px] font-bold">Seu agendamento</h2>
              <dl className="mt-3 divide-y divide-line">
                <SummaryRow label="Serviço">{servico?.nome ?? '—'}</SummaryRow>
                <SummaryRow label="Profissional">{search.profissional === SEM_PREFERENCIA || !profissional ? 'Sem preferência' : profissional.nome}</SummaryRow>
                <SummaryRow label="Data">{data ? dataComDiaSemana(data) : '—'}</SummaryRow>
                <SummaryRow label="Horário">{search.horario ?? '—'}</SummaryRow>
              </dl>
              {data ? <p className="mt-4 text-[12.5px] text-muted">Etapa 3 de 4 • {dataCurta(data)}</p> : null}
              <Button block className="mt-6" disabled={!escolhido} onClick={continuar}>
                Revisar agendamento
              </Button>
            </Card>
          </div>
        )}
      </BookingGuard>
    </>
  )
}
