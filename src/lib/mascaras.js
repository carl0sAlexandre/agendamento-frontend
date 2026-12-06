/** Só os dígitos de um texto */
export const digitos = (valor) => String(valor ?? '').replace(/\D/g, '')

/**
 * Máscara de telefone brasileiro com DDD enquanto o usuário digita:
 * "6499990000" → "(64) 9999-0000" e "64999990000" → "(64) 99999-0000".
 */
export function mascaraTelefone(valor) {
  const d = digitos(valor).slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/** Para exibir telefones já salvos: formata quando tem 10 ou 11 dígitos, senão mostra como veio */
export function formatarTelefone(valor) {
  const d = digitos(valor)
  return d.length === 10 || d.length === 11 ? mascaraTelefone(d) : (valor ?? '')
}

/** Validação nativa do campo (atributo pattern): DDD + 8 ou 9 dígitos */
export const PADRAO_TELEFONE = '\\(\\d{2}\\) \\d{4,5}-\\d{4}'

/** Limites de tamanho iguais aos do backend (colunas do banco) */
export const LIMITES = {
  nome: 150,
  telefone: 15,
  especialidade: 120,
  endereco: 200,
  cidade: 100,
  descricao: 2000,
  motivo: 150,
}
