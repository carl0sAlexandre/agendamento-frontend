import { profissionais } from './mock.js'

export function nomesProfissionais(ids) {
  const nomes = profissionais.filter((p) => ids.includes(p.id)).map((p) => p.nome)
  return nomes.length > 1 ? nomes.join(', ') : nomes[0] ?? 'Equipe'
}
