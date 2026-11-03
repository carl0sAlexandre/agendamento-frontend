
export const estabelecimentos = [
  {
    id: 'dom-vitor',
    nome: 'Barbearia Dom Vitor',
    descricao: 'Cortes clássicos, barba e cuidado masculino.',
    categoria: 'Barbearia',
    nota: '4,9',
    avaliacoes: 212,
    endereco: 'Rua 7, 118 — Centro, Acreúna',
    funcionamento: 'Seg a sáb, 09:00–19:00',
    telefone: '(64) 99999-0000',
  },
  {
    id: 'bela-face',
    nome: 'Clínica Bela Face',
    descricao: 'Estética facial e cuidados com a pele.',
    categoria: 'Clínica de estética',
    nota: '4,8',
    avaliacoes: 87,
    endereco: 'Av. Goiás, 450 — Centro, Acreúna',
    funcionamento: 'Seg a sex, 08:00–18:00',
    telefone: '(64) 99888-1212',
  },
  {
    id: 'auto-center-silva',
    nome: 'Auto Center Silva',
    descricao: 'Revisão preventiva e manutenção automotiva.',
    categoria: 'Oficina',
    nota: '4,7',
    avaliacoes: 54,
    endereco: 'Rod. GO-164, km 2 — Acreúna',
    funcionamento: 'Seg a sáb, 08:00–17:30',
    telefone: '(64) 99777-3434',
  },
]

export const profissionais = [
  {
    id: 'vitor',
    nome: 'Vitor Souza',
    especialidade: 'Especialista em cortes clássicos',
    resumo: 'Cortes clássicos, barba',
    jornada: 'Seg a sáb, 09:00–19:00',
    email: 'vitor@exemplo.com',
    telefone: '(64) 99812-4477',
    status: 'Ativo',
  },
  {
    id: 'marcos',
    nome: 'Marcos Reis',
    especialidade: 'Barba e degradê',
    resumo: 'Barba e degradê',
    jornada: 'Seg a sex, 10:00–18:00',
    email: 'marcos@exemplo.com',
    telefone: '(64) 99654-1020',
    status: 'Ativo',
  },
  {
    id: 'renata',
    nome: 'Renata Alves',
    especialidade: 'Estética e cuidados',
    resumo: 'Estética e cuidados',
    jornada: 'Ter a sáb, 09:00–17:00',
    email: 'renata@exemplo.com',
    telefone: '(64) 99321-7788',
    status: 'Convidado',
  },
]

export const servicos = [
  { id: 'corte-barba', nome: 'Corte + barba', descricao: 'Corte personalizado e barba com toalha quente', duracao_estimada: 70, preco: 75, profissionais: ['vitor', 'marcos'], ativo: true },
  { id: 'corte-social', nome: 'Corte social', descricao: 'Corte tradicional na tesoura e máquina', duracao_estimada: 40, preco: 45, profissionais: ['vitor'], ativo: true },
  { id: 'barba-terapia', nome: 'Barba terapia', descricao: 'Barba com toalha quente e hidratação', duracao_estimada: 35, preco: 40, profissionais: ['marcos'], ativo: true },
  { id: 'pezinho', nome: 'Pezinho', descricao: 'Acabamento do contorno', duracao_estimada: 15, preco: 20, profissionais: ['vitor', 'marcos'], ativo: true },
]

export const clienteAtual = {
  nome: 'Ana Beatriz Lima',
  email: 'ana.lima@email.com',
  telefone: '(64) 99812-4477',
}

export const meusAgendamentos = [
  { id: 101, servico: 'Corte + barba', estabelecimento: 'Barbearia Dom Vitor', profissional: 'Vitor Souza', data: '2026-10-22', horario_inicio: '15:20', horario_fim: '16:30', valor: 75, status: 'confirmado' },
  { id: 102, servico: 'Limpeza de pele', estabelecimento: 'Clínica Bela Face', profissional: 'Renata Alves', data: '2026-10-28', horario_inicio: '09:00', horario_fim: '10:00', valor: 120, status: 'pendente' },
  { id: 103, servico: 'Revisão preventiva', estabelecimento: 'Auto Center Silva', profissional: 'Equipe', data: '2026-11-04', horario_inicio: '08:30', horario_fim: '09:20', valor: 180, status: 'confirmado' },
  { id: 90, servico: 'Corte social', estabelecimento: 'Barbearia Dom Vitor', profissional: 'Vitor Souza', data: '2026-09-21', horario_inicio: '10:00', horario_fim: '10:40', valor: 45, status: 'concluido' },
  { id: 85, servico: 'Barba terapia', estabelecimento: 'Barbearia Dom Vitor', profissional: 'Marcos Reis', data: '2026-07-12', horario_inicio: '14:00', horario_fim: '14:35', valor: 40, status: 'cancelado' },
]

export const notificacoes = [
  { id: 1, tipo: 'confirmado', titulo: 'Agendamento confirmado', detalhe: 'Corte + barba • 22/10 às 15:20', quando: '18/10 • 11:30', lida: false },
  { id: 2, tipo: 'alterado', titulo: 'Horário alterado', detalhe: 'Corte + barba mudou para 27/10 às 14:30', quando: '18/10 • 10:20', lida: false },
  { id: 3, tipo: 'cancelado', titulo: 'Agendamento cancelado', detalhe: 'Limpeza de pele de 28/10 foi cancelada', quando: '17/10 • 17:42', lida: true },
  { id: 4, tipo: 'lembrete', titulo: 'Lembrete de atendimento', detalhe: 'Você tem um horário amanhã às 09:00', quando: '17/10 • 09:00', lida: true },
]

export const agendaEquipe = [
  { id: 201, horario_inicio: '09:00', horario_fim: '09:40', cliente: 'Diego Martins', telefone: '(64) 99100-2030', servico: 'Corte social', profissional: 'Vitor Souza', valor: 45, status: 'concluido' },
  { id: 202, horario_inicio: '10:20', horario_fim: '11:30', cliente: 'Ana Beatriz Lima', telefone: '(64) 99812-4477', servico: 'Corte + barba', profissional: 'Vitor Souza', valor: 75, status: 'confirmado' },
  { id: 203, horario_inicio: '11:00', horario_fim: '11:30', cliente: 'Juliana Prado', telefone: '(64) 99234-5566', servico: 'Sobrancelha', profissional: 'Marcos Reis', valor: 30, status: 'pendente' },
  { id: 204, horario_inicio: '13:00', horario_fim: '13:15', cliente: 'Rafael Costa', telefone: '(64) 99345-6677', servico: 'Pezinho', profissional: 'Vitor Souza', valor: 20, status: 'confirmado' },
  { id: 205, horario_inicio: '15:20', horario_fim: '16:30', cliente: 'Ana Beatriz Lima', telefone: '(64) 99812-4477', servico: 'Corte + barba', profissional: 'Vitor Souza', valor: 75, status: 'confirmado' },
  { id: 206, horario_inicio: '15:20', horario_fim: '15:55', cliente: 'Carla Farias', telefone: '(64) 99456-7788', servico: 'Barba terapia', profissional: 'Marcos Reis', valor: 40, status: 'confirmado' },
]
export const DATA_AGENDA = '2026-10-22'

export const historicoClientes = [
  { nome: 'Ana Beatriz Lima', atendimentos: 4, ultimo: '22/10 • Corte + barba' },
  { nome: 'Diego Martins', atendimentos: 7, ultimo: '20/10 • Corte social' },
  { nome: 'Rafael Costa', atendimentos: 3, ultimo: '18/10 • Pezinho' },
  { nome: 'Juliana Prado', atendimentos: 2, ultimo: '11/10 • Sobrancelha' },
]

export const historicoComProfissional = [
  { data: '21/09', servico: 'Corte social', status: 'Concluído' },
  { data: '16/08', servico: 'Corte + barba', status: 'Concluído' },
  { data: '12/07', servico: 'Barba terapia', status: 'Cancelado' },
]

export const bloqueios = [
  { id: 1, titulo: '24 a 26 de outubro', motivo: 'Curso • dia inteiro' },
  { id: 2, titulo: 'Todo dia, 12:00 às 13:00', motivo: 'Intervalo de almoço' },
  { id: 3, titulo: '05 de novembro, 15:00–18:00', motivo: 'Compromisso pessoal' },
]

export const usuarios = [
  { nome: 'Vitor Souza', perfil: 'Administrador', status: 'Ativo' },
  { nome: 'Marcos Reis', perfil: 'Profissional', status: 'Ativo' },
  { nome: 'Ana Beatriz Lima', perfil: 'Cliente', status: 'Ativo' },
]

export const auditoria = [
  { hora: '14:25', usuario: 'Vitor Souza', acao: 'Alterou horário de atendimento', categoria: 'Agenda • Atualização' },
  { hora: '13:10', usuario: 'Marcos Reis', acao: 'Entrou na área profissional', categoria: 'Autenticação • Login' },
  { hora: '11:40', usuario: 'Vitor Souza', acao: 'Modificou permissões', categoria: 'Usuários • Edição' },
  { hora: '09:01', usuario: 'Vitor Souza', acao: 'Entrou no sistema', categoria: 'Autenticação • Login' },
]

export const relatorio = {
  periodo: '1 a 22 de outubro de 2026',
  indicadores: [
    { rotulo: 'Faturamento estimado', valor: 'R$ 8.450', variacao: '+ 12% no período' },
    { rotulo: 'Atendimentos', valor: '126', variacao: '+ 8% no período' },
    { rotulo: 'Ticket médio', valor: 'R$ 67', variacao: '+ 5% no período' },
    { rotulo: 'Cancelamentos', valor: '09', variacao: '7% dos horários' },
  ],
  porDia: [
    { dia: 'S', total: 14 },
    { dia: 'T', total: 20 },
    { dia: 'Q', total: 11 },
    { dia: 'Q', total: 22 },
    { dia: 'S', total: 28, destaque: true },
    { dia: 'S', total: 19 },
    { dia: 'D', total: 31 },
  ],
  maisProcurados: [
    { servico: 'Corte + barba', percentual: 46 },
    { servico: 'Corte social', percentual: 29 },
    { servico: 'Barba terapia', percentual: 15 },
    { servico: 'Pezinho', percentual: 10 },
  ],
}

export const escalaSemana = {
  rotulo: '22–28 outubro',
  dias: ['Seg 22', 'Ter 23', 'Qua 24', 'Qui 25', 'Sex 26', 'Sáb 27', 'Dom 28'],
  linhas: [
    { profissional: 'Vitor Souza', turnos: [['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], null] },
    { profissional: 'Marcos Reis', turnos: [['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], null] },
    { profissional: 'Renata Alves', turnos: [['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], null] },
  ],
}

export const horariosLivres = {
  '2026-10-22': ['09:00', '10:10', '14:30', '16:40'],
  '2026-10-23': ['09:00', '10:10', '11:10', '14:30', '16:00'],
  '2026-10-24': ['09:00', '11:10', '16:00'],
  '2026-10-27': ['09:00', '10:10', '11:10', '14:30', '16:00'],
  '2026-10-28': ['10:10', '14:30'],
}
