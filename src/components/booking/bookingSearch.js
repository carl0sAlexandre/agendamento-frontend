import { buscarEstabelecimento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { somarMinutos } from '../../lib/format.js'

export const SEM_PREFERENCIA = 'sem-preferencia'

const inteiro = (valor) => {
  const numero = Number(valor)
  return Number.isInteger(numero) && numero > 0 ? numero : undefined
}
const texto = (valor) => (typeof valor === 'string' && valor ? valor : undefined)

export function validateBookingSearch(search) {
  return {
    estabelecimento: inteiro(search.estabelecimento),
    servico: inteiro(search.servico),
    profissional: search.profissional === SEM_PREFERENCIA ? SEM_PREFERENCIA : inteiro(search.profissional),
    data: texto(search.data),
    horario: texto(search.horario),
  }
}

// As quatro etapas usam o mesmo estabelecimento: guarda a busca por 1 minuto
const cache = new Map()
function estabelecimentoEmCache(id) {
  const guardado = cache.get(id)
  if (guardado && Date.now() - guardado.em < 60_000) return guardado.promessa
  const promessa = buscarEstabelecimento(id)
  promessa.catch(() => cache.delete(id))
  cache.set(id, { em: Date.now(), promessa })
  return promessa
}

/**
 * Carrega o estabelecimento do agendamento em andamento e resolve, a partir
 * da URL, o serviço e o profissional escolhidos.
 */
export function useBooking(search) {
  const estado = useApi(search.estabelecimento ? `estabelecimento:${search.estabelecimento}` : null, () => estabelecimentoEmCache(search.estabelecimento))
  const estabelecimento = estado.data
  const servico = estabelecimento?.servicos.find((s) => s.id === search.servico)
  const profissional = estabelecimento?.profissionais.find((p) => p.id === search.profissional)
  const profissionais = estabelecimento && servico
    ? estabelecimento.profissionais.filter((p) => servico.profissionais.includes(p.id))
    : []
  const horarioFim = servico && search.horario ? somarMinutos(search.horario, servico.duracao_estimada) : undefined
  return { estado, estabelecimento, servico, profissional, profissionais, horarioFim }
}
