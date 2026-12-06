import { ANTECEDENCIA_MINIMA_HORAS } from './regras.js'

/** Texto da ajuda, também usado como termos e política de privacidade no cadastro */
export const SECOES_AJUDA = [
  {
    titulo: 'Como agendar',
    texto: 'Escolha o estabelecimento, o serviço, o profissional (ou “Sem preferência”) e um horário livre. Revise os dados e confirme. Você recebe a confirmação na central de notificações.',
  },
  {
    titulo: 'Reagendar e cancelar',
    texto: `Você pode reagendar ou cancelar pelo menu “Meus horários” até ${ANTECEDENCIA_MINIMA_HORAS} horas antes do atendimento. Depois desse prazo, fale diretamente com o estabelecimento.`,
  },
  {
    titulo: 'Horários ocupados',
    texto: 'Um horário só pode ser reservado por uma pessoa. Se outra pessoa confirmar o mesmo horário antes de você, o sistema avisa e mostra outras opções.',
  },
  {
    titulo: 'Seus dados (LGPD)',
    texto: 'Usamos nome, telefone e e-mail apenas para gerenciar seus agendamentos. O estabelecimento é o controlador dos dados e a plataforma atua como operadora. Você pode solicitar a exportação ou a exclusão dos seus dados ao estabelecimento.',
  },
]
