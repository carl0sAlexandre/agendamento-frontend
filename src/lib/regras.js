// O prazo real de cada agendamento vem da API (`antecedencia_cancelamento_horas`,
// configurado pelo estabelecimento). Este valor só é usado em textos gerais.
export const ANTECEDENCIA_MINIMA_HORAS = 2

export const prazoDe = (agendamento) => agendamento?.antecedencia_cancelamento_horas ?? ANTECEDENCIA_MINIMA_HORAS
