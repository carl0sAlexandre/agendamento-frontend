import { parseData } from './format.js'

export const ANTECEDENCIA_MINIMA_HORAS = 2

export function inicioDoAgendamento({ data, horario_inicio }) {
  const inicio = parseData(data)
  const [h, m] = horario_inicio.split(':').map(Number)
  inicio.setHours(h, m, 0, 0)
  return inicio
}

export function podeAlterar(agendamento, agora = new Date()) {
  if (!['confirmado', 'pendente'].includes(agendamento.status)) return false
  const limite = ANTECEDENCIA_MINIMA_HORAS * 60 * 60 * 1000
  return inicioDoAgendamento(agendamento) - agora >= limite
}
