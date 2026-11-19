import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { SEM_PREFERENCIA, useBooking } from '../../components/booking/bookingSearch.js'
import { BookingGuard } from '../../components/booking/BookingGuard.jsx'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'

export default function BookingProfessionalPage() {
  const search = useSearch({ from: '/_cliente/agendar/profissional' })
  const navigate = useNavigate()
  const { estado, servico, profissionais } = useBooking(search)
  const selecionado = search.profissional ?? SEM_PREFERENCIA

  const opcoes = [
    { id: SEM_PREFERENCIA, nome: 'Sem preferência', especialidade: 'Primeiro horário disponível' },
    ...profissionais,
  ]

  return (
    <>
      <Stepper atual={2} />
      <BookingGuard search={search} estado={estado}>
        {() => (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_542px] lg:gap-11">
            <section aria-labelledby="titulo-profissional">
              <h1 id="titulo-profissional" className="text-[21px] font-bold">Com quem você prefere?</h1>
              <p className="mt-1 text-[13px] text-muted">
                Você também pode escolher o primeiro profissional livre.
                {servico ? <> Serviço: <strong className="text-ink">{servico.nome}</strong> (<Link to="/agendar/servico" search={search} className="font-semibold text-primary underline">alterar</Link>)</> : null}
              </p>

              <fieldset className="mt-10 space-y-3">
                <legend className="sr-only">Profissionais</legend>
                {opcoes.map((p) => {
                  const ativo = p.id === selecionado
                  return (
                    <label key={p.id} className={`flex min-h-[104px] cursor-pointer items-center gap-4 rounded-lg border-[1.5px] bg-white px-4 py-4 transition-colors ${ativo ? 'border-primary bg-primary-light' : 'border-line hover:border-primary-line'}`}>
                      {p.id === SEM_PREFERENCIA
                        ? <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center text-primary">★</span>
                        : <Avatar nome={p.nome} foto={p.foto} />}
                      <span className="flex-1">
                        <span className="block text-[16px] font-bold">{p.nome}</span>
                        {p.especialidade ? <span className="mt-1.5 block text-[12.5px] text-muted">{p.especialidade}</span> : null}
                      </span>
                      <input
                        type="radio"
                        name="profissional"
                        checked={ativo}
                        onChange={() => navigate({ to: '.', search: { ...search, profissional: p.id }, replace: true })}
                        className="size-5 shrink-0 accent-primary"
                      />
                    </label>
                  )
                })}
              </fieldset>
            </section>

            <Card as="aside" className="lg:mt-3">
              <h2 className="text-[17px] font-bold">Dica para agendar</h2>
              <p className="mt-5 text-[14px] text-muted">Selecionar “Sem preferência” amplia as opções de horários livres.</p>
              <Button
                block
                className="mt-20"
                disabled={!servico}
                onClick={() => navigate({ to: '/agendar/horario', search: { ...search, profissional: selecionado, horario: undefined } })}
              >
                Escolher horário
              </Button>
            </Card>
          </div>
        )}
      </BookingGuard>
    </>
  )
}
