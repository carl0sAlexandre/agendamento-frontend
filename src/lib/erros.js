/** Mensagem legível de um erro da API (o backend sempre devolve `message`). */
export function mensagemErro(error, padrao = 'Não foi possível concluir. Tente novamente.') {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') return 'O servidor demorou para responder. Tente novamente.'
    if (error?.isAxiosError) return 'Não conseguimos falar com o servidor. Confira sua conexão.'
    return error?.message || padrao
  }
  return error.response.data?.message || error.response.data?.error?.message || padrao
}

/** Conflito de horário (409): outro agendamento ocupou o horário */
export const ehConflito = (error) => error?.response?.status === 409

export const ehNaoEncontrado = (error) => error?.response?.status === 404
