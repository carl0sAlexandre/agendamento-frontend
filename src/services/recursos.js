import { api } from './api.js'

// Uma função por endpoint do backend (agendamento-backend/routes/Routes.php).
// Todas devolvem o corpo da resposta; erros chegam como erro do Axios.

const dados = (promessa) => promessa.then((resposta) => resposta.data)

// Conta
export const buscarPerfil = () => dados(api.get('/Me'))
export const atualizarPerfil = (campos) => dados(api.put('/Perfil', campos))
export const alterarSenha = (campos) => dados(api.put('/Senha', campos))
export const exportarMeusDados = () => dados(api.get('/MeusDados'))
export const excluirMinhaConta = (senha) => dados(api.delete('/MinhaConta', { data: { senha } }))
const comFoto = (arquivo) => {
  const form = new FormData()
  form.append('foto', arquivo)
  return form
}
export const enviarMinhaFoto = (arquivo) => dados(api.post('/Foto', comFoto(arquivo)))
export const removerMinhaFoto = () => dados(api.delete('/Foto'))
export const enviarFotoEstabelecimento = (arquivo) => dados(api.post('/MeuEstabelecimento/Foto', comFoto(arquivo)))
export const removerFotoEstabelecimento = () => dados(api.delete('/MeuEstabelecimento/Foto'))
export const listarNotificacoes =(params) => dados(api.get('/Notificacoes', { params }))
export const marcarNotificacoesLidas = () => dados(api.put('/NotificacoesLidas'))

// Busca e disponibilidade
export const listarEstabelecimentos = (params) => dados(api.get('/Estabelecimentos', { params }))
export const buscarEstabelecimento = (id) => dados(api.get(`/Estabelecimentos/${id}`))
export const listarHorariosLivres = (params) => dados(api.get('/Disponibilidade', { params }))
export const listarDiasDisponiveis = (params) => dados(api.get('/DisponibilidadeDias', { params }))

// Cliente
export const listarMeusAgendamentos = (params) => dados(api.get('/MeusAgendamentos', { params }))
export const buscarMeuAgendamento = (id) => dados(api.get(`/MeusAgendamentos/${id}`))
export const criarMeuAgendamento = (campos) => dados(api.post('/MeusAgendamentos', campos))
export const reagendarMeuAgendamento = (id, campos) => dados(api.put(`/MeusAgendamentos/${id}/Reagendar`, campos))
export const cancelarMeuAgendamento = (id) => dados(api.put(`/MeusAgendamentos/${id}/Cancelar`))

// Profissional
export const listarAtendimentos = (params) => dados(api.get('/Atendimentos', { params }))
export const buscarAtendimento = (id) => dados(api.get(`/Atendimentos/${id}`))
export const alterarStatusAtendimento = (id, campos) => dados(api.put(`/Atendimentos/${id}/Status`, campos))
export const salvarObservacoes = (id, campos) => dados(api.put(`/Atendimentos/${id}/Observacoes`, campos))
export const buscarResumoAtendimentos = (params) => dados(api.get('/ResumoAtendimentos', { params }))
export const listarHistoricoClientes = (params) => dados(api.get('/HistoricoClientes', { params }))
export const listarBloqueios = () => dados(api.get('/Bloqueios'))
export const criarBloqueio = (campos) => dados(api.post('/Bloqueios', campos))
export const removerBloqueio = (id) => dados(api.delete(`/Bloqueios/${id}`))
export const buscarMinhaEscala = () => dados(api.get('/MinhaEscala'))
export const salvarMinhaEscala = (jornadas) => dados(api.put('/MinhaEscala', { jornadas }))

// Administrador
export const buscarPainel = (params) => dados(api.get('/Painel', { params }))
export const listarAgendamentos = (params) => dados(api.get('/Agendamentos', { params }))
export const buscarAgendamento = (id) => dados(api.get(`/Agendamentos/${id}`))
export const criarAgendamento = (campos) => dados(api.post('/Agendamentos', campos))
export const remarcarAgendamento = (id, campos) => dados(api.put(`/Agendamentos/${id}`, campos))
export const alterarStatusAgendamento = (id, campos) => dados(api.put(`/Agendamentos/${id}/Status`, campos))
export const listarServicos = (params) => dados(api.get('/Servicos', { params }))
export const buscarServico = (id) => dados(api.get(`/Servicos/${id}`))
export const salvarServico = (id, campos) => dados(id ? api.put(`/Servicos/${id}`, campos) : api.post('/Servicos', campos))
export const listarProfissionais = () => dados(api.get('/Profissionais'))
export const convidarProfissional = (campos) => dados(api.post('/Profissionais', campos))
export const atualizarProfissional = (id, campos) => dados(api.put(`/Profissionais/${id}`, campos))
export const buscarEscalaSemana = (params) => dados(api.get('/Escala', { params }))
export const salvarEscalaProfissional = (id, jornadas) => dados(api.put(`/Escala/${id}`, { jornadas }))
export const buscarMeuEstabelecimento = () => dados(api.get('/MeuEstabelecimento'))
export const atualizarMeuEstabelecimento = (campos) => dados(api.put('/MeuEstabelecimento', campos))
export const buscarPermissoes = () => dados(api.get('/Permissoes'))
export const salvarPermissoes = (permissoes) => dados(api.put('/Permissoes', { permissoes }))
export const listarAuditoria = (params) => dados(api.get('/Auditoria', { params }))
export const buscarRelatorio = (params) => dados(api.get('/Relatorios', { params }))
export const listarUsuarios = () => dados(api.get('/Usuarios'))
