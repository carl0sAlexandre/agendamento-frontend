// Mesmas listas validadas pelo backend (EstabelecimentoModel::CATEGORIAS e Jwt::PERMISSOES)

export const CATEGORIAS = ['Barbearia', 'Salão de beleza', 'Clínica de estética', 'Oficina', 'Pet shop', 'Outro']

/** Dias como a API usa: 0 = domingo ... 6 = sábado, na ordem de exibição (seg → dom) */
export const DIAS_SEMANA = [
  { valor: 1, curto: 'Seg', nome: 'Segunda' },
  { valor: 2, curto: 'Ter', nome: 'Terça' },
  { valor: 3, curto: 'Qua', nome: 'Quarta' },
  { valor: 4, curto: 'Qui', nome: 'Quinta' },
  { valor: 5, curto: 'Sex', nome: 'Sexta' },
  { valor: 6, curto: 'Sáb', nome: 'Sábado' },
  { valor: 0, curto: 'Dom', nome: 'Domingo' },
]

export const PERMISSOES = [
  { id: 'agenda', label: 'Visualizar a própria agenda e o histórico de clientes' },
  { id: 'confirmar', label: 'Confirmar, concluir e cancelar atendimentos' },
  { id: 'bloquear', label: 'Bloquear horários' },
  { id: 'contas', label: 'Consultar os usuários do estabelecimento' },
  { id: 'relatorios', label: 'Consultar relatórios gerais' },
]

/** Escala da API ([{dia_semana, hora_inicio, hora_fim}]) → uma linha por dia para edição */
export function escalaParaDias(escala, padrao = { inicio: '09:00', fim: '18:00' }) {
  return DIAS_SEMANA.map((dia) => {
    const jornada = escala.find((e) => e.dia_semana === dia.valor)
    return {
      ...dia,
      ativo: Boolean(jornada),
      inicio: jornada?.hora_inicio ?? padrao.inicio,
      fim: jornada?.hora_fim ?? padrao.fim,
    }
  })
}

/** Linhas da tela → corpo aceito por PUT /MinhaEscala e PUT /Escala/{id} */
export function diasParaJornadas(dias) {
  return dias.filter((d) => d.ativo).map((d) => ({ dia_semana: d.valor, hora_inicio: d.inicio, hora_fim: d.fim }))
}
