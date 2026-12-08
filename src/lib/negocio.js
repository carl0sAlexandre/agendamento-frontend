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
    const turnos = escala
      .filter((e) => e.dia_semana === dia.valor)
      .sort((x, y) => x.hora_inicio.localeCompare(y.hora_inicio))
    const pausa = turnos.length > 1
    return {
      ...dia,
      ativo: turnos.length > 0,
      inicio: turnos[0]?.hora_inicio ?? padrao.inicio,
      fim: turnos.at(-1)?.hora_fim ?? padrao.fim,
      pausa,
      pausaInicio: pausa ? turnos[0].hora_fim : '12:00',
      pausaFim: pausa ? turnos[1].hora_inicio : '13:00',
    }
  })
}

/** Linhas da tela → corpo aceito por PUT /MinhaEscala e PUT /Escala/{id}; a pausa divide o dia em dois turnos */
export function diasParaJornadas(dias) {
  return dias.filter((d) => d.ativo).flatMap((d) => (d.pausa
    ? [
        { dia_semana: d.valor, hora_inicio: d.inicio, hora_fim: d.pausaInicio },
        { dia_semana: d.valor, hora_inicio: d.pausaFim, hora_fim: d.fim },
      ]
    : [{ dia_semana: d.valor, hora_inicio: d.inicio, hora_fim: d.fim }]))
}

/** Confere a jornada antes de enviar; devolve a mensagem do primeiro problema ou '' */
export function validarDias(dias) {
  for (const d of dias.filter((x) => x.ativo)) {
    if (!d.inicio || !d.fim || d.fim <= d.inicio) return `${d.nome}: o fim precisa ser depois do início.`
    if (d.pausa) {
      if (!d.pausaInicio || !d.pausaFim || d.pausaFim <= d.pausaInicio) return `${d.nome}: o fim da pausa precisa ser depois do início da pausa.`
      if (d.pausaInicio <= d.inicio || d.pausaFim >= d.fim) return `${d.nome}: a pausa precisa ficar dentro da jornada (${d.inicio}–${d.fim}).`
    }
  }
  return ''
}
