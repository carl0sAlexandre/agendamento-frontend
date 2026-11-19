import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { buscarMeuAgendamento, listarDiasDisponiveis, listarHorariosLivres, reagendarMeuAgendamento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { ehConflito, mensagemErro } from '../../lib/erros.js'
import { dataComDiaSemana, dataExtenso, dataNumerica, diaMes } from '../../lib/format.js'
import { prazoDe } from '../../lib/regras.js'
import { DeadlinePassed } from '../../components/booking/DeadlinePassed.jsx'
import { Badge, StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Pills, SlotGrid } from '../../components/ui/Pills.jsx'
import { Carregando, ConflictAlert, EmptyState } from '../../components/ui/States.jsx'

export default function ReschedulePage() {
  const { id } = useParams({ from: '/_cliente/meus-agendamentos/$id/reagendar' })
  const navigate = useNavigate()
  const estado = useApi(`meu-agendamento:${id}`, () => buscarMeuAgendamento(id))
  const agendamento = estado.data
  const filtro = agendamento ? { servico_id: agendamento.servico_id, prestador_id: agendamento.prestador_id } : null

  const dias = useApi(filtro && `dias:${filtro.servico_id}:${filtro.prestador_id}`, () => listarDiasDisponiveis({ ...filtro, dias: 14 }))
  const [dataEscolhida, setData] = useState()
  const data = dataEscolhida ?? dias.data?.[0]?.data
  const horarios = useApi(filtro && data ? `horarios-reagendar:${id}:${data}` : null, () => listarHorariosLivres({ ...filtro, data, ignorar: id }))
  const [horario, setHorario] = useState()
  const [etapa, setEtapa] = useState(1)
  const [conflito, setConflito] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const fim = horarios.data?.find((h) => h.horario_inicio === horario)?.horario_fim
  const naoEncontrado = <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/meus-agendamentos" size="sm">Voltar aos agendamentos</ButtonLink>} />

  async function salvar() {
    setEnviando(true)
    setErro('')
    try {
      await reagendarMeuAgendamento(id, { data, horario_inicio: horario })
      navigate({ to: '/meus-agendamentos' })
    } catch (error) {
      setEnviando(false)
      if (ehConflito(error)) {
        setConflito(true)
        setEtapa(1)
        setHorario(undefined)
        horarios.recarregar()
        return
      }
      setErro(mensagemErro(error, 'Não foi possível reagendar.'))
    }
  }

  return (
    <Carregando estado={estado} naoEncontrado={naoEncontrado}>
      {(atual) => (!atual.pode_alterar ? <DeadlinePassed agendamento={atual} /> : (
        <>
          <PageTitle title="Reagendar atendimento" description="Altere seu horário sem precisar entrar em contato com o estabelecimento.">
            <Badge className="mt-3 px-4 uppercase">Etapa {etapa} de 2</Badge>
          </PageTitle>

          <div className="grid items-start gap-7 lg:grid-cols-[470px_1fr]">
            <Card className="sm:!px-[26px] sm:!py-8">
              <h2 className="border-b border-line pb-4 text-[15px] font-bold">Agendamento atual</h2>
              <p className="mt-5 text-[22px] font-bold">{atual.servico}</p>
              <p className="mt-1 text-[14px] text-muted">{atual.estabelecimento}</p>
              <p className="mt-5 text-[14.5px]">{dataExtenso(atual.data)}</p>
              <p className="mt-2 text-[14px] text-muted">{atual.horario_inicio}–{atual.horario_fim} • {atual.profissional}</p>
              <div className="mt-6"><StatusBadge status={atual.status} /></div>
            </Card>

            {etapa === 1 ? (
              <Card className="sm:!px-7 sm:!py-8">
                <h2 className="text-[21px] font-bold">Escolha um novo horário</h2>
                {conflito ? <div className="mt-4"><ConflictAlert horario="selecionado" /></div> : null}
                <Carregando estado={dias} label="Buscando datas livres...">
                  {(lista) => (lista.length ? (
                    <>
                      <p className="mt-3 mb-4 text-[14px] text-muted">Selecione a data</p>
                      <Pills
                        label="Datas"
                        options={lista.map(({ data: d }) => ({ value: d, label: `${diaMes(d).dia} ${diaMes(d).mes}` }))}
                        value={data}
                        onChange={(d) => { setData(d); setHorario(undefined) }}
                        className="gap-4 [&_button]:min-w-[147px] max-sm:[&_button]:min-w-[30%]"
                      />
                      <h3 className="mt-10 mb-4 text-[16px] font-bold">Horários disponíveis</h3>
                      <Carregando estado={horarios} rows={2}>
                        {(slots) => (slots.length
                          ? <SlotGrid slots={slots.map((h) => h.horario_inicio)} value={horario} onChange={(h) => { setHorario(h); setConflito(false) }} />
                          : <p className="text-[13.5px] text-muted">Nenhum horário livre em {dataComDiaSemana(data)}. Escolha outra data.</p>)}
                      </Carregando>
                    </>
                  ) : <p className="mt-4 text-[13.5px] text-muted">Nenhum horário livre nas próximas duas semanas com {atual.profissional}.</p>)}
                </Carregando>
                <Notice className="mt-10">
                  O reagendamento precisa respeitar a antecedência mínima de {prazoDe(atual)}h.<br />
                  A disponibilidade é verificada novamente na confirmação.
                </Notice>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button className="w-full sm:w-[315px]" disabled={!fim} onClick={() => setEtapa(2)}>Continuar para confirmar</Button>
                  <ButtonLink to="/meus-agendamentos" variant="outline" className="w-full sm:w-[220px]">Voltar</ButtonLink>
                </div>
              </Card>
            ) : (
              <Card className="sm:!px-7 sm:!py-8">
                <h2 className="text-[21px] font-bold">Confirme o novo horário</h2>
                <dl className="mt-4 divide-y divide-line">
                  <SummaryRow label="Antes">{dataComDiaSemana(atual.data)}, {atual.horario_inicio}</SummaryRow>
                  <SummaryRow label="Novo horário" strong>{dataComDiaSemana(data)}, {horario}–{fim}</SummaryRow>
                  <SummaryRow label="Profissional">{atual.profissional}</SummaryRow>
                </dl>
                <p className="mt-4 text-[13px] text-muted">
                  Você receberá uma notificação com o horário atualizado. O horário anterior ({dataNumerica(atual.data)} às {atual.horario_inicio}) será liberado.
                </p>
                {erro ? <Notice tone="danger" className="mt-4">{erro}</Notice> : null}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button className="w-full sm:w-[315px]" onClick={salvar} disabled={enviando}>{enviando ? 'Salvando...' : 'Confirmar reagendamento'}</Button>
                  <Button variant="outline" className="w-full sm:w-[220px]" onClick={() => setEtapa(1)}>Escolher outro</Button>
                </div>
              </Card>
            )}
          </div>
        </>
      ))}
    </Carregando>
  )
}
