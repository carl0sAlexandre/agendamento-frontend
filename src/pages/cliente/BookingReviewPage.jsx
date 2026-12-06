import { useState } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { atualizarPerfil, buscarPerfil, criarMeuAgendamento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { ehConflito, mensagemErro } from '../../lib/erros.js'
import { dataComDiaSemana, moeda } from '../../lib/format.js'
import { useBooking } from '../../components/booking/bookingSearch.js'
import { BookingGuard } from '../../components/booking/BookingGuard.jsx'
import { Stepper } from '../../components/booking/Stepper.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice } from '../../components/ui/Notice.jsx'
import { Carregando, ConflictAlert, EmptyState } from '../../components/ui/States.jsx'

export default function BookingReviewPage() {
  const search = useSearch({ from: '/_cliente/agendar/revisar' })
  const navigate = useNavigate()
  const { estado, servico, profissional, horarioFim } = useBooking(search)
  const perfil = useApi('perfil', buscarPerfil)
  const [conflito, setConflito] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function confirmar(event) {
    event.preventDefault()
    if (enviando) return
    const form = new FormData(event.currentTarget)
    setEnviando(true)
    setErro('')
    try {
      // Mantém nome e telefone do perfil em dia, já que são o contato do agendamento
      const nome = form.get('nome').trim()
      const telefone = form.get('telefone').trim()
      if (nome !== perfil.data.nome || telefone !== (perfil.data.telefone ?? '')) {
        await atualizarPerfil({ nome, telefone })
      }
      const agendamento = await criarMeuAgendamento({
        servico_id: servico.id,
        prestador_id: profissional.id,
        data: search.data,
        horario_inicio: search.horario,
        consentimento: true,
      })
      navigate({ to: '/agendar/confirmado/$id', params: { id: String(agendamento.id) }, replace: true })
    } catch (error) {
      if (ehConflito(error)) setConflito(true)
      else setErro(mensagemErro(error, 'Não foi possível confirmar o agendamento.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Stepper atual={4} />
      <BookingGuard search={search} estado={estado}>
        {() => (!servico || !profissional || !search.data || !search.horario ? (
          <EmptyState
            icon="calendar"
            title="Agendamento incompleto"
            description="Escolha o serviço, o profissional e o horário antes de confirmar."
            action={<ButtonLink to="/agendar/servico" search={{ estabelecimento: search.estabelecimento }} size="sm">Começar agendamento</ButtonLink>}
          />
        ) : (
          <>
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
                <Carregando estado={perfil} rows={2}>
                  {(dados) => (
                    <form onSubmit={confirmar} className="mt-5 space-y-4">
                      <Field label="Nome completo" name="nome" defaultValue={dados.nome} autoComplete="name" maxLength={LIMITES.nome} required />
                      <PhoneField label="Telefone" name="telefone" defaultValue={dados.telefone ?? ''} required />
                      <Checkbox name="consentimento" required className="pt-3">
                        Li a <Link to="/ajuda" className="font-semibold text-primary underline">política de privacidade</Link> e concordo com os termos.
                      </Checkbox>
                      {erro ? <Notice tone="danger">{erro}</Notice> : null}
                      <Button type="submit" block className="mt-3" disabled={enviando}>{enviando ? 'Confirmando...' : 'Confirmar agendamento'}</Button>
                    </form>
                  )}
                </Carregando>
              </Card>
            </div>
          </>
        ))}
      </BookingGuard>
    </>
  )
}
