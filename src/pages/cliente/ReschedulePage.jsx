import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { horariosLivres } from '../../data/mock.js'
import { encontrarAgendamento, horariosDisponiveis, reagendar, useStore } from '../../data/store.js'
import { dataComDiaSemana, dataExtenso, diaMes, parseData, somarMinutos } from '../../lib/format.js'
import { ANTECEDENCIA_MINIMA_HORAS, podeAlterar } from '../../lib/regras.js'
import { DeadlinePassed } from '../../components/booking/DeadlinePassed.jsx'
import { Badge, StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, SummaryRow } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Pills, SlotGrid } from '../../components/ui/Pills.jsx'
import { ConflictAlert, EmptyState } from '../../components/ui/States.jsx'

function duracao({ horario_inicio, horario_fim }) {
  const [hi, mi] = horario_inicio.split(':').map(Number)
  const [hf, mf] = horario_fim.split(':').map(Number)
  return hf * 60 + mf - (hi * 60 + mi)
}

export default function ReschedulePage() {
  const { id } = useParams({ from: '/_cliente/meus-agendamentos/$id/reagendar' })
  const navigate = useNavigate()
  useStore((state) => state.agendamentos)
  const agendamento = encontrarAgendamento(id)
  const datas = Object.keys(horariosLivres).filter((d) => !agendamento || d !== agendamento.data)
  const [data, setData] = useState(datas[0])
  const [horario, setHorario] = useState()
  const [etapa, setEtapa] = useState(1)
  const [conflito, setConflito] = useState(false)

  if (!agendamento) {
    return <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/meus-agendamentos" size="sm">Voltar aos agendamentos</ButtonLink>} />
  }
  if (!podeAlterar(agendamento)) {
    return <DeadlinePassed agendamento={agendamento} />
  }

  const slots = horariosDisponiveis(data, agendamento.profissional, duracao(agendamento), agendamento.id)
  const fim = horario ? somarMinutos(horario, duracao(agendamento)) : undefined
  const novoValido = horario && podeAlterar({ ...agendamento, data, horario_inicio: horario })

  function salvar() {
    const resultado = reagendar(agendamento.id, { data, horario_inicio: horario, horario_fim: fim })
    if (!resultado.ok) {
      setConflito(true)
      setEtapa(1)
      setHorario(undefined)
      return
    }
    navigate({ to: '/meus-agendamentos' })
  }

  return (
    <>
      <PageTitle title="Reagendar atendimento" description="Altere seu horário sem precisar entrar em contato com o estabelecimento.">
        <Badge className="mt-3 px-4 uppercase">Etapa {etapa} de 2</Badge>
      </PageTitle>

      <div className="grid items-start gap-7 lg:grid-cols-[470px_1fr]">
        <Card className="sm:!px-[26px] sm:!py-8">
          <h2 className="border-b border-line pb-4 text-[15px] font-bold">Agendamento atual</h2>
          <p className="mt-5 text-[22px] font-bold">{agendamento.servico}</p>
          <p className="mt-1 text-[14px] text-muted">{agendamento.estabelecimento}</p>
          <p className="mt-5 text-[14.5px]">{dataExtenso(agendamento.data)}</p>
          <p className="mt-2 text-[14px] text-muted">{agendamento.horario_inicio}–{agendamento.horario_fim} • {agendamento.profissional}</p>
          <div className="mt-6"><StatusBadge status={agendamento.status} /></div>
        </Card>

        {etapa === 1 ? (
          <Card className="sm:!px-7 sm:!py-8">
            <h2 className="text-[21px] font-bold">Escolha um novo horário</h2>
            {conflito ? <div className="mt-4"><ConflictAlert horario="selecionado" /></div> : null}
            <p className="mt-3 mb-4 text-[14px] text-muted">Selecione a data</p>
            <Pills
              label="Datas"
              options={datas.map((d) => ({ value: d, label: `${diaMes(d).dia} ${diaMes(d).mes}` }))}
              value={data}
              onChange={(d) => { setData(d); setHorario(undefined) }}
              className="gap-4 [&_button]:min-w-[147px] max-sm:[&_button]:min-w-[30%]"
            />
            <h3 className="mt-10 mb-4 text-[16px] font-bold">Horários disponíveis</h3>
            {slots.length
              ? <SlotGrid slots={slots} value={horario} onChange={(h) => { setHorario(h); setConflito(false) }} />
              : <p className="text-[13.5px] text-muted">Nenhum horário livre em {dataComDiaSemana(data)}. Escolha outra data.</p>}
            <Notice className="mt-10">
              O reagendamento precisa respeitar a antecedência mínima de {ANTECEDENCIA_MINIMA_HORAS}h.<br />
              A disponibilidade é verificada novamente na confirmação.
            </Notice>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button className="w-full sm:w-[315px]" disabled={!novoValido} onClick={() => setEtapa(2)}>Continuar para confirmar</Button>
              <ButtonLink to="/meus-agendamentos" variant="outline" className="w-full sm:w-[220px]">Voltar</ButtonLink>
            </div>
          </Card>
        ) : (
          <Card className="sm:!px-7 sm:!py-8">
            <h2 className="text-[21px] font-bold">Confirme o novo horário</h2>
            <dl className="mt-4 divide-y divide-line">
              <SummaryRow label="Antes">{dataComDiaSemana(agendamento.data)}, {agendamento.horario_inicio}</SummaryRow>
              <SummaryRow label="Novo horário" strong>{dataComDiaSemana(data)}, {horario}–{fim}</SummaryRow>
              <SummaryRow label="Profissional">{agendamento.profissional}</SummaryRow>
            </dl>
            <p className="mt-4 text-[13px] text-muted">
              Você receberá uma notificação com o horário atualizado. O horário anterior ({parseData(agendamento.data).toLocaleDateString('pt-BR')} às {agendamento.horario_inicio}) será liberado.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button className="w-full sm:w-[315px]" onClick={salvar}>Confirmar reagendamento</Button>
              <Button variant="outline" className="w-full sm:w-[220px]" onClick={() => setEtapa(1)}>Escolher outro</Button>
            </div>
          </Card>
        )}
      </div>
    </>
  )
}
