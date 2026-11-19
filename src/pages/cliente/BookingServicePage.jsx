import { useNavigate, useSearch } from '@tanstack/react-router'
import { duracaoCurta, moedaCurta } from '../../lib/format.js'
import { useBooking } from '../../components/booking/bookingSearch.js'
import { BookingGuard } from '../../components/booking/BookingGuard.jsx'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

export default function BookingServicePage() {
  const search = useSearch({ from: '/_cliente/agendar/servico' })
  const navigate = useNavigate()
  const { estado } = useBooking(search)

  return (
    <>
      <Stepper atual={1} />
      <BookingGuard search={search} estado={estado}>
        {(estabelecimento) => {
          const servicos = estabelecimento.servicos
          const selecionado = search.servico ?? servicos[0]?.id
          if (!servicos.length) {
            return <EmptyState icon="calendar" title="Nenhum serviço disponível" description="Este estabelecimento ainda não oferece agendamento online." />
          }
          return (
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_522px] lg:gap-11">
              <section aria-labelledby="titulo-servico">
                <h1 id="titulo-servico" className="text-[21px] font-bold">Qual serviço você quer?</h1>
                <p className="mt-1 text-[13px] text-muted">Confira a duração e o valor antes de continuar.</p>

                <fieldset className="mt-9 space-y-3">
                  <legend className="sr-only">Serviços</legend>
                  {servicos.map((servico) => {
                    const ativo = servico.id === selecionado
                    return (
                      <label key={servico.id} className={`flex min-h-24 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] bg-white px-3 py-4 transition-colors ${ativo ? 'border-primary bg-primary-light' : 'border-line hover:border-primary-line'}`}>
                        <input
                          type="radio"
                          name="servico"
                          checked={ativo}
                          onChange={() => navigate({ to: '.', search: { ...search, servico: servico.id }, replace: true })}
                          className="size-5 shrink-0 accent-primary"
                        />
                        <span className="flex-1 pl-1">
                          <span className="block text-[14.5px] font-bold">{servico.nome}</span>
                          <span className="mt-1 block text-[12.5px] text-muted">{duracaoCurta(servico.duracao_estimada)}</span>
                        </span>
                        <span className="self-start pt-1 pr-2 text-[16.5px] font-bold text-primary">{moedaCurta(servico.preco)}</span>
                      </label>
                    )
                  })}
                </fieldset>
              </section>

              <Card as="aside" className="lg:mt-3">
                <h2 className="text-[17px] font-bold">Seu agendamento</h2>
                <p className="mt-6 text-[12px] text-muted">Estabelecimento</p>
                <p className="text-[16px] font-bold">{estabelecimento.nome}</p>
                <p className="mt-6 text-[12.5px] text-muted">Etapa 1 de 4</p>
                <Button
                  block
                  className="mt-12"
                  onClick={() => navigate({ to: '/agendar/profissional', search: { ...search, servico: selecionado, profissional: undefined } })}
                >
                  Continuar
                </Button>
              </Card>
            </div>
          )
        }}
      </BookingGuard>
    </>
  )
}
