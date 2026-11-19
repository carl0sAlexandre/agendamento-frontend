import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { buscarMeuAgendamento, cancelarMeuAgendamento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { dataNumerica, moeda } from '../../lib/format.js'
import { prazoDe } from '../../lib/regras.js'
import { DeadlinePassed } from '../../components/booking/DeadlinePassed.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

export default function CancelAppointmentPage() {
  const { id } = useParams({ from: '/_cliente/meus-agendamentos/$id/cancelar' })
  const navigate = useNavigate()
  const estado = useApi(`meu-agendamento:${id}`, () => buscarMeuAgendamento(id))
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const naoEncontrado = <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/meus-agendamentos" size="sm">Voltar aos agendamentos</ButtonLink>} />

  async function confirmar() {
    setEnviando(true)
    setErro('')
    try {
      await cancelarMeuAgendamento(id)
      navigate({ to: '/meus-agendamentos' })
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível cancelar.'))
      setEnviando(false)
    }
  }

  return (
    <Carregando estado={estado} naoEncontrado={naoEncontrado}>
      {(agendamento) => (!agendamento.pode_alterar ? <DeadlinePassed agendamento={agendamento} /> : (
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
                Cancelamentos só são aceitos até {prazoDe(agendamento)}h antes do início do atendimento.
              </Notice>
            </Card>

            <Card className="sm:!px-8 sm:!py-9">
              <h2 className="text-[21px] font-bold">Deseja mesmo cancelar?</h2>
              <p className="mt-4 text-[14px] text-muted">Esta ação libera o horário reservado e envia uma notificação de cancelamento.</p>
              {erro ? <Notice tone="danger" className="mt-5">{erro}</Notice> : null}
              <div className="mt-16 space-y-3">
                <Button variant="danger" block onClick={confirmar} disabled={enviando}>{enviando ? 'Cancelando...' : 'Sim, cancelar'}</Button>
                <ButtonLink to="/meus-agendamentos" variant="outline" block>Manter agendamento</ButtonLink>
              </div>
            </Card>
          </div>
        </>
      ))}
    </Carregando>
  )
}
