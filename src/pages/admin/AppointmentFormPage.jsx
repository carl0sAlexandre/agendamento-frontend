import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { alterarStatusAgendamento, buscarAgendamento, criarAgendamento, listarHorariosLivres, listarProfissionais, listarServicos, remarcarAgendamento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { ehConflito, mensagemErro } from '../../lib/erros.js'
import { dataNumerica, duracaoCurta, hoje, moeda, somarDias } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field, PhoneField } from '../../components/ui/Field.jsx'
import { formatarTelefone, LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { SlotGrid } from '../../components/ui/Pills.jsx'
import { Carregando, ConflictAlert, EmptyState, LoadingState } from '../../components/ui/States.jsx'

export default function AppointmentFormPage() {
  const params = useParams({ strict: false })
  const novo = !params.id
  const navigate = useNavigate()
  const servicos = useApi('servicos', () => listarServicos())
  const equipe = useApi('equipe', listarProfissionais)
  const original = useApi(novo ? null : `agendamento:${params.id}`, () => buscarAgendamento(params.id))

  const [cliente, setCliente] = useState('')
  const [telefone, setTelefone] = useState('')
  const [servicoEscolhido, setServicoId] = useState()
  const [profissionalEscolhido, setProfissional] = useState()
  const [dataEscolhida, setData] = useState()
  const [horario, setHorario] = useState()
  const [conflito, setConflito] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Valores padrão vindos dos dados carregados (sem efeitos)
  const ativos = (servicos.data ?? []).filter((s) => s.ativo)
  const servicoId = novo ? (servicoEscolhido ?? ativos[0]?.id) : original.data?.servico_id
  const servico = servicos.data?.find((s) => s.id === servicoId)
  const possiveis = (equipe.data ?? []).filter((p) => p.status === 'ativo' && servico?.profissionais.includes(p.id))
  const profissionalId = profissionalEscolhido ?? original.data?.prestador_id ?? possiveis[0]?.id
  const data = dataEscolhida ?? original.data?.data ?? hoje()
  const slots = useApi(
    servico && profissionalId ? `horarios-admin:${servico.id}:${profissionalId}:${data}:${params.id ?? ''}` : null,
    () => listarHorariosLivres({ servico_id: servico.id, prestador_id: profissionalId, data, ignorar: params.id }),
  )

  const prontos = servicos.data && equipe.data && (novo || original.data)
  const naoEncontrado = <EmptyState icon="calendar" title="Agendamento não encontrado" action={<ButtonLink to="/admin/agendamentos" size="sm">Voltar à lista</ButtonLink>} />
  if (original.error) return <Carregando estado={original} naoEncontrado={naoEncontrado}>{() => null}</Carregando>
  if (servicos.error || equipe.error) return <Carregando estado={servicos.error ? servicos : equipe}>{() => null}</Carregando>
  if (!prontos) return <LoadingState label="Carregando..." />
  if (novo && !ativos.length) {
    return <EmptyState title="Cadastre um serviço primeiro" description="Os agendamentos usam a duração e o valor dos serviços." action={<ButtonLink to="/admin/servicos/novo" size="sm">Novo serviço</ButtonLink>} />
  }

  async function salvar(event) {
    event.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      if (novo) {
        await criarAgendamento({ cliente_nome: cliente.trim(), cliente_telefone: telefone.trim() || undefined, servico_id: servico.id, prestador_id: profissionalId, data, horario_inicio: horario })
      } else {
        await remarcarAgendamento(params.id, { prestador_id: profissionalId, data, horario_inicio: horario })
      }
      navigate({ to: '/admin/agendamentos' })
    } catch (error) {
      setEnviando(false)
      if (ehConflito(error)) {
        setConflito(true)
        slots.recarregar()
        return
      }
      setErro(mensagemErro(error, 'Não foi possível salvar.'))
    }
  }

  async function mudarStatus(status) {
    setErro('')
    try {
      await alterarStatusAgendamento(params.id, { status })
      if (status === 'cancelado') navigate({ to: '/admin/agendamentos' })
      else original.recarregar()
    } catch (error) {
      setErro(mensagemErro(error))
    }
  }

  const atual = original.data
  const duracao = servico?.duracao_estimada ?? atual?.duracao
  const valor = novo ? servico?.preco : atual.valor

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
              <Field label="Cliente" value={cliente} onChange={(event) => setCliente(event.target.value)} placeholder="Nome do cliente" maxLength={LIMITES.nome} required />
              <PhoneField label="Telefone (opcional)" value={telefone} onChange={(event) => setTelefone(event.target.value)} />
              <Field label="Serviço" as="select" value={servicoId} onChange={(event) => { setServicoId(Number(event.target.value)); setProfissional(undefined); setHorario(undefined) }}>
                {ativos.map((s) => <option key={s.id} value={s.id}>{s.nome} • {duracaoCurta(s.duracao_estimada)} • {moeda(s.preco)}</option>)}
              </Field>
            </div>
          ) : (
            <>
              <div className="mt-3"><StatusBadge status={atual.status} /></div>
              <p className="mt-9 text-[13px] text-muted">Cliente</p>
              <p className="text-[17px] font-bold">{atual.cliente}{atual.telefone ? <span className="ml-2 text-[13px] font-normal text-muted">{formatarTelefone(atual.telefone)}</span> : null}</p>
              <p className="mt-6 text-[13px] text-muted">Serviço</p>
              <p className="border-b border-line pb-7 text-[16px]">{atual.servico} • {duracaoCurta(duracao)} • {moeda(valor)}</p>
              <p className="mt-6 text-[14px] text-muted">Agendamento original</p>
              <p className="mt-1 text-[15px] font-bold">{dataNumerica(atual.data)} às {atual.horario_inicio} • {atual.profissional}</p>
              {atual.observacoes ? <Notice tone="info" className="mt-6" title="Observações técnicas (acesso restrito)">{atual.observacoes}</Notice> : null}
            </>
          )}
        </Card>

        <Card className="sm:!px-6 sm:!py-8">
          <CardTitle className="!text-[20px]">{novo ? 'Horário' : 'Novo horário'}</CardTitle>
          <div className="mt-6 space-y-4">
            <Field label="Profissional" as="select" value={profissionalId ?? ''} onChange={(event) => { setProfissional(Number(event.target.value)); setHorario(undefined) }}>
              {possiveis.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </Field>
            <Field label="Data" type="date" min={hoje()} max={somarDias(hoje(), 90)} value={data} onChange={(event) => { setData(event.target.value); setHorario(undefined) }} required />
          </div>
          <p className="mt-7 mb-2.5 text-[13.5px] font-bold">Horários disponíveis</p>
          {!possiveis.length ? <p className="text-[13px] text-muted">Nenhum profissional ativo atende este serviço.</p> : (
            <Carregando estado={slots} rows={2}>
              {(lista) => (lista.length
                ? <SlotGrid slots={lista.map((h) => h.horario_inicio)} value={horario} onChange={setHorario} />
                : <p className="text-[13px] text-muted">Nenhum horário livre para este profissional nesta data.</p>)}
            </Carregando>
          )}
          <Notice className="mt-5">A disponibilidade é conferida novamente ao salvar.<br />Conflitos impedem a alteração.</Notice>
          {erro ? <Notice tone="danger" className="mt-3">{erro}</Notice> : null}
          {novo || ['confirmado', 'pendente'].includes(atual.status) ? (
            <Button type="submit" block className="mt-8" disabled={enviando || !horario || (novo && !cliente.trim())}>
              {enviando ? 'Salvando...' : novo ? 'Salvar agendamento' : 'Salvar alteração'}
            </Button>
          ) : null}
          {!novo && atual.status === 'pendente' ? (
            <Button variant="outline" block className="mt-3" onClick={() => mudarStatus('confirmado')}>Confirmar agendamento</Button>
          ) : null}
          {!novo && ['confirmado', 'pendente'].includes(atual.status) ? (
            <Button variant="dangerSoft" block className="mt-3" onClick={() => mudarStatus('cancelado')}>Cancelar agendamento</Button>
          ) : null}
        </Card>
      </div>
      <ButtonLink to="/admin/agendamentos" variant="outline" className="mt-7 w-full sm:w-[242px]">Voltar à lista</ButtonLink>
    </form>
  )
}
