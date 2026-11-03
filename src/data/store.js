import { useSyncExternalStore } from 'react'
import { dataCurta, somarMinutos } from '../lib/format.js'
import { agendaEquipe, bloqueios, DATA_AGENDA, horariosLivres, meusAgendamentos, notificacoes, servicos } from './mock.js'

let state = {
  agendamentos: meusAgendamentos,
  notificacoes,
  agendaEquipe: agendaEquipe.map((a) => ({ ...a, observacoes: a.id === 205 ? 'Prefere máquina nº 2 nas laterais.' : '' })),
  bloqueios,
  servicos,
}
const listeners = new Set()

export function getState() {
  return state
}

function setState(next) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state))
}

function agora() {
  const d = new Date()
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} • ${d.toTimeString().slice(0, 5)}`
}

function notificar(tipo, titulo, detalhe) {
  return [{ id: Date.now(), tipo, titulo, detalhe, quando: agora(), lida: false }, ...state.notificacoes]
}

function ocupado({ profissional, data, horario_inicio, horario_fim }, ignorarId) {
  return state.agendamentos.some((a) => a.id !== ignorarId
    && a.profissional === profissional
    && a.data === data
    && ['confirmado', 'pendente'].includes(a.status)
    && a.horario_inicio < horario_fim
    && horario_inicio < a.horario_fim)
}

export function horariosDisponiveis(data, profissional, duracao, ignorarId) {
  return (horariosLivres[data] ?? []).filter((horario) => !ocupado({
    profissional,
    data,
    horario_inicio: horario,
    horario_fim: somarMinutos(horario, duracao),
  }, ignorarId))
}

export function encontrarAgendamento(id) {
  return state.agendamentos.find((a) => a.id === Number(id))
}

export function criarAgendamento(dados) {
  if (ocupado(dados)) return { ok: false, conflito: true }
  const agendamento = { ...dados, id: Date.now(), status: 'confirmado' }
  setState({
    agendamentos: [agendamento, ...state.agendamentos],
    notificacoes: notificar('confirmado', 'Agendamento confirmado', `${dados.servico} • ${dataCurta(dados.data)} às ${dados.horario_inicio}`),
  })
  return { ok: true, agendamento }
}

export function reagendar(id, { data, horario_inicio, horario_fim }) {
  const atual = encontrarAgendamento(id)
  const novo = { ...atual, data, horario_inicio, horario_fim }
  if (ocupado(novo, atual.id)) return { ok: false, conflito: true }
  setState({
    agendamentos: state.agendamentos.map((a) => (a.id === atual.id ? novo : a)),
    notificacoes: notificar('alterado', 'Horário alterado', `${atual.servico} mudou para ${dataCurta(data)} às ${horario_inicio}`),
  })
  return { ok: true }
}

export function cancelar(id) {
  const atual = encontrarAgendamento(id)
  setState({
    agendamentos: state.agendamentos.map((a) => (a.id === atual.id ? { ...a, status: 'cancelado' } : a)),
    notificacoes: notificar('cancelado', 'Agendamento cancelado', `${atual.servico} de ${dataCurta(atual.data)} foi cancelado`),
  })
}

export function marcarTodasComoLidas() {
  setState({ notificacoes: state.notificacoes.map((n) => ({ ...n, lida: true })) })
}


export function encontrarAtendimento(id) {
  return state.agendaEquipe.find((a) => a.id === Number(id))
}

export function atualizarAtendimento(id, dados) {
  setState({ agendaEquipe: state.agendaEquipe.map((a) => (a.id === Number(id) ? { ...a, ...dados } : a)) })
}

export function criarAtendimento(dados) {
  if (conflitoNaEquipe(dados)) return { ok: false, conflito: true }
  setState({ agendaEquipe: [...state.agendaEquipe, { ...dados, id: Date.now(), status: 'confirmado', observacoes: '' }] })
  return { ok: true }
}

export function conflitoNaEquipe({ id, profissional, data = DATA_AGENDA, horario_inicio, horario_fim }) {
  return state.agendaEquipe.some((a) => a.id !== id
    && a.profissional === profissional
    && (a.data ?? DATA_AGENDA) === data
    && ['confirmado', 'pendente'].includes(a.status)
    && a.horario_inicio < horario_fim
    && horario_inicio < a.horario_fim)
}

export function salvarServico(servico) {
  const existe = state.servicos.some((s) => s.id === servico.id)
  setState({
    servicos: existe
      ? state.servicos.map((s) => (s.id === servico.id ? servico : s))
      : [...state.servicos, { ...servico, id: `servico-${Date.now()}` }],
  })
}

export function adicionarBloqueio(bloqueio) {
  setState({ bloqueios: [{ ...bloqueio, id: Date.now() }, ...state.bloqueios] })
}

export function removerBloqueio(id) {
  setState({ bloqueios: state.bloqueios.filter((b) => b.id !== id) })
}
