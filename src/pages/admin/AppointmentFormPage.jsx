import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { DATA_AGENDA, horariosLivres, profissionais } from '../../data/mock.js'
import { atualizarAtendimento, conflitoNaEquipe, criarAtendimento, encontrarAtendimento, useStore } from '../../data/store.js'
import { dataNumerica, duracaoCurta, moeda, somarMinutos } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { SlotGrid } from '../../components/ui/Pills.jsx'
import { ConflictAlert, EmptyState } from '../../components/ui/States.jsx'

function duracaoDe({ horario_inicio, horario_fim }) {
  const [hi, mi] = horario_inicio.split(':').map(Number)
  const [hf, mf] = horario_fim.split(':').map(Number)
  return hf * 60 + mf - (hi * 60 + mi)
}

export default function AppointmentFormPage() {
  const params = useParams({ strict: false })
  const novo = !params.id
  const navigate = useNavigate()
  const servicos = useStore((state) => state.servicos)
  useStore((state) => state.agendaEquipe)
  const original = novo ? null : encontrarAtendimento(params.id)

  const [cliente, setCliente] = useState('')
  const [servicoId, setServicoId] = useState(servicos[0].id)
  const [profissional, setProfissional] = useState(original?.profissional ?? profissionais[0].nome)
  const [data, setData] = useState(novo ? DATA_AGENDA : '2026-10-27')
  const [horario, setHorario] = useState()
  const [conflito, setConflito] = useState(false)

  if (!novo && !original) {
    return <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/admin/agendamentos" size="sm">Voltar à lista</ButtonLink>} />
  }

  const servico = novo ? servicos.find((s) => s.id === servicoId) : servicos.find((s) => s.nome === original.servico)
  const duracao = novo ? servico.duracao_estimada : duracaoDe(original)
  const valor = novo ? servico.preco : original.valor
  const candidato = (h) => ({ id: original?.id, profissional, data, horario_inicio: h, horario_fim: somarMinutos(h, duracao) })
  const slots = (horariosLivres[data] ?? []).filter((h) => !conflitoNaEquipe(candidato(h)))

  function salvar(event) {
    event.preventDefault()
    const dados = candidato(horario)
    if (novo) {
      const resultado = criarAtendimento({ ...dados, cliente: cliente.trim(), telefone: '—', servico: servico.nome, valor })
      if (!resultado.ok) { setConflito(true); return }
    } else {
      if (conflitoNaEquipe(dados)) { setConflito(true); return }
      atualizarAtendimento(original.id, dados)
    }
    navigate({ to: '/admin/agendamentos' })
  }

  return (
    <form onSubmit={salvar}>
      <PageTitle
        title={novo ? 'Novo agendamento' : 'Editar agendamento'}
        description={novo ? 'Registre um atendimento marcado por telefone ou no balcão.' : 'A alteração exige uma nova verificação de disponibilidade.'}
      />
      {conflito ? <div className="mb-6"><ConflictAlert horario={horario} onChooseAnother={() => { setConflito(false); setHorario(undefined) }} /></div> : null}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_448px]">
        <Card className="min-h-[530px] sm:!px-6 sm:!py-8">
          <CardTitle className="!text-[20px]">Dados do atendimento</CardTitle>
          {novo ? (
            <div className="mt-6 space-y-4">
              <Field label="Cliente" value={cliente} onChange={(event) => setCliente(event.target.value)} placeholder="Nome do cliente" required />
              <Field label="Serviço" as="select" value={servicoId} onChange={(event) => { setServicoId(event.target.value); setHorario(undefined) }}>
                {servicos.filter((s) => s.ativo).map((s) => <option key={s.id} value={s.id}>{s.nome} • {duracaoCurta(s.duracao_estimada)} • {moeda(s.preco)}</option>)}
              </Field>
            </div>
          ) : (
            <>
              <div className="mt-3"><StatusBadge status={original.status} /></div>
              <p className="mt-9 text-[13px] text-muted">Cliente</p>
              <p className="text-[17px] font-bold">{original.cliente}</p>
              <p className="mt-6 text-[13px] text-muted">Serviço</p>
              <p className="border-b border-line pb-7 text-[16px]">{original.servico} • {duracaoCurta(duracao)} • {moeda(valor)}</p>
              <p className="mt-6 text-[14px] text-muted">Agendamento original</p>
              <p className="mt-1 text-[15px] font-bold">{dataNumerica(original.data ?? DATA_AGENDA)} às {original.horario_inicio} • {original.profissional}</p>
            </>
          )}
        </Card>

        <Card className="sm:!px-6 sm:!py-8">
          <CardTitle className="!text-[20px]">Novo horário</CardTitle>
          <div className="mt-6 space-y-4">
            <Field label="Profissional" as="select" value={profissional} onChange={(event) => { setProfissional(event.target.value); setHorario(undefined) }}>
              {profissionais.filter((p) => p.status === 'Ativo').map((p) => <option key={p.id}>{p.nome}</option>)}
            </Field>
            <Field label="Data" as="select" value={data} onChange={(event) => { setData(event.target.value); setHorario(undefined) }}>
              {Object.keys(horariosLivres).map((d) => <option key={d} value={d}>{dataNumerica(d)}</option>)}
            </Field>
          </div>
          <p className="mt-7 mb-2.5 text-[13.5px] font-bold">Horários disponíveis</p>
          {slots.length
            ? <SlotGrid slots={slots} value={horario} onChange={setHorario} />
            : <p className="text-[13px] text-muted">Nenhum horário livre para este profissional nesta data.</p>}
          <Notice className="mt-5">A disponibilidade é conferida novamente ao salvar.<br />Conflitos impedem a alteração.</Notice>
          <Button type="submit" block className="mt-8" disabled={!horario || (novo && !cliente.trim())}>
            {novo ? 'Salvar agendamento' : 'Salvar alteração'}
          </Button>
          {!novo && ['confirmado', 'pendente'].includes(original.status) ? (
            <Button
              variant="dangerSoft"
              block
              className="mt-3"
              onClick={() => { atualizarAtendimento(original.id, { status: 'cancelado' }); navigate({ to: '/admin/agendamentos' }) }}
            >
              Cancelar agendamento
            </Button>
          ) : null}
        </Card>
      </div>
      <ButtonLink to="/admin/agendamentos" variant="outline" className="mt-7 w-full sm:w-[242px]">Voltar à lista</ButtonLink>
    </form>
  )
}
