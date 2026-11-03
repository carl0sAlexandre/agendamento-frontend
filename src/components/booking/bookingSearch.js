import { estabelecimentos, profissionais } from '../../data/mock.js'
import { getState } from '../../data/store.js'
import { somarMinutos } from '../../lib/format.js'

export const SEM_PREFERENCIA = 'sem-preferencia'

export function validateBookingSearch(search) {
  const texto = (valor) => (typeof valor === 'string' && valor ? valor : undefined)
  return {
    estabelecimento: texto(search.estabelecimento) ?? estabelecimentos[0].id,
    servico: texto(search.servico),
    profissional: texto(search.profissional),
    data: texto(search.data),
    horario: texto(search.horario),
  }
}

export function resolveBooking(search) {
  const estabelecimento = estabelecimentos.find((e) => e.id === search.estabelecimento) ?? estabelecimentos[0]
  const servico = getState().servicos.find((s) => s.id === search.servico)
  const profissional = profissionais.find((p) => p.id === search.profissional)
  const horarioFim = servico && search.horario ? somarMinutos(search.horario, servico.duracao_estimada) : undefined
  return { estabelecimento, servico, profissional, horarioFim }
}

export function profissionaisDoServico(servico) {
  return profissionais.filter((p) => servico?.profissionais.includes(p.id))
}
