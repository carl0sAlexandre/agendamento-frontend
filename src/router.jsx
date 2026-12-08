import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router'
import App from './App.jsx'
import { getToken, getUsuario, homeFor, requireAtende, requirePermissao, requireRole } from './auth/requireAuth.js'
import { validateBookingSearch } from './components/booking/bookingSearch.js'
import ClientLayout from './components/layout/ClientLayout.jsx'
import PanelLayout from './components/layout/PanelLayout.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import LoginPage from './pages/acesso/LoginPage.jsx'
import ClientRegisterPage from './pages/acesso/ClientRegisterPage.jsx'
import BusinessRegisterPage from './pages/acesso/BusinessRegisterPage.jsx'
import TeamLoginPage from './pages/acesso/TeamLoginPage.jsx'
import ForgotPasswordPage from './pages/acesso/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/acesso/ResetPasswordPage.jsx'
import SessionExpiredPage from './pages/acesso/SessionExpiredPage.jsx'
import TermsPage from './pages/acesso/TermsPage.jsx'
import ExplorePage from './pages/cliente/ExplorePage.jsx'
import LocationDetailPage from './pages/cliente/LocationDetailPage.jsx'
import BookingServicePage from './pages/cliente/BookingServicePage.jsx'
import BookingProfessionalPage from './pages/cliente/BookingProfessionalPage.jsx'
import BookingTimePage from './pages/cliente/BookingTimePage.jsx'
import BookingReviewPage from './pages/cliente/BookingReviewPage.jsx'
import BookingConfirmedPage from './pages/cliente/BookingConfirmedPage.jsx'
import MyAppointmentsPage from './pages/cliente/MyAppointmentsPage.jsx'
import ReschedulePage from './pages/cliente/ReschedulePage.jsx'
import CancelAppointmentPage from './pages/cliente/CancelAppointmentPage.jsx'
import NotificationsPage from './pages/cliente/NotificationsPage.jsx'
import ProfilePage from './pages/cliente/ProfilePage.jsx'
import HelpPage from './pages/cliente/HelpPage.jsx'
import MyAgendaPage from './pages/profissional/MyAgendaPage.jsx'
import { AppointmentsPage, HistoryPage } from './pages/profissional/AppointmentsPage.jsx'
import AppointmentDetailPage from './pages/profissional/AppointmentDetailPage.jsx'
import RestrictedNotesPage from './pages/profissional/RestrictedNotesPage.jsx'
import BlocksPage from './pages/profissional/BlocksPage.jsx'
import ClientsHistoryPage from './pages/profissional/ClientsHistoryPage.jsx'
import ProfessionalProfilePage from './pages/profissional/ProfessionalProfilePage.jsx'
import DashboardPage from './pages/admin/DashboardPage.jsx'
import ManageAppointmentsPage from './pages/admin/ManageAppointmentsPage.jsx'
import AppointmentFormPage from './pages/admin/AppointmentFormPage.jsx'
import ServicesPage from './pages/admin/ServicesPage.jsx'
import ServiceFormPage from './pages/admin/ServiceFormPage.jsx'
import TeamPage from './pages/admin/TeamPage.jsx'
import SchedulePage from './pages/admin/SchedulePage.jsx'
import MyWorkPage from './pages/admin/MyWorkPage.jsx'
import ReportsPage from './pages/admin/ReportsPage.jsx'
import UsersPage from './pages/admin/UsersPage.jsx'
import SettingsPage from './pages/admin/SettingsPage.jsx'
import PrivacyPage from './pages/admin/PrivacyPage.jsx'
import AuditPage from './pages/admin/AuditPage.jsx'
import OnboardingPage from './pages/admin/OnboardingPage.jsx'

const rootRoute = createRootRoute({
  component: App,
  notFoundComponent: NotFoundPage,
})

function filhas(parent, definicoes) {
  return definicoes.map(([path, component, title, extra = {}]) => createRoute({
    getParentRoute: () => parent,
    path,
    component,
    staticData: { title },
    ...extra,
  }))
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: getToken() ? homeFor(getUsuario()) : '/login', replace: true })
  },
})

const loginEquipeSearch = {
  validateSearch: (search) => ({ perfil: search.perfil === 'administrador' ? 'administrador' : 'profissional' }),
}
const sessaoExpiradaSearch = {
  validateSearch: (search) => ({ perfil: search.perfil === 'cliente' ? 'cliente' : 'equipe' }),
}
const redefinirSenhaSearch = {
  validateSearch: (search) => ({ token: typeof search.token === 'string' && /^[a-f0-9]{64}$/.test(search.token) ? search.token : undefined }),
}
const acessoRoutes = filhas(rootRoute, [
  ['/login', LoginPage, 'Entrar'],
  ['/cadastro', ClientRegisterPage, 'Criar conta'],
  ['/cadastro-negocio', BusinessRegisterPage, 'Cadastrar negócio'],
  ['/login-equipe', TeamLoginPage, 'Acesso à equipe', loginEquipeSearch],
  ['/recuperar-senha', ForgotPasswordPage, 'Recuperar senha'],
  ['/redefinir-senha', ResetPasswordPage, 'Criar nova senha', redefinirSenhaSearch],
  ['/sessao-expirada', SessionExpiredPage, 'Sessão expirada', sessaoExpiradaSearch],
  ['/termos', TermsPage, 'Termos e privacidade'],
])

const clienteLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: '_cliente',
  beforeLoad: requireRole('cliente'),
  component: ClientLayout,
})
const booking = { validateSearch: validateBookingSearch }
const clienteRoutes = filhas(clienteLayout, [
  ['/explorar', ExplorePage, 'Buscar'],
  ['/estabelecimento/$id', LocationDetailPage, 'Estabelecimento'],
  ['/agendar/servico', BookingServicePage, 'Escolher serviço', booking],
  ['/agendar/profissional', BookingProfessionalPage, 'Escolher profissional', booking],
  ['/agendar/horario', BookingTimePage, 'Escolher horário', booking],
  ['/agendar/revisar', BookingReviewPage, 'Revisar agendamento', booking],
  ['/agendar/confirmado/$id', BookingConfirmedPage, 'Confirmação'],
  ['/meus-agendamentos', MyAppointmentsPage, 'Meus horários'],
  ['/meus-agendamentos/$id/reagendar', ReschedulePage, 'Reagendar atendimento'],
  ['/meus-agendamentos/$id/cancelar', CancelAppointmentPage, 'Confirmar cancelamento'],
  ['/notificacoes', NotificationsPage, 'Notificações e alterações'],
  ['/perfil', ProfilePage, 'Meu perfil'],
  ['/ajuda', HelpPage, 'Ajuda'],
])

const profissionalLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: '_profissional',
  beforeLoad: requireRole('prestador'),
  component: () => <PanelLayout area="profissional" />,
})
const precisa = (permissao) => ({ beforeLoad: requirePermissao(permissao) })
const profissionalRoutes = filhas(profissionalLayout, [
  ['/profissional', MyAgendaPage, 'Minha agenda', precisa('agenda')],
  ['/profissional/atendimentos', AppointmentsPage, 'Atendimentos', precisa('agenda')],
  ['/profissional/atendimentos/$id', AppointmentDetailPage, 'Atendimento', precisa('agenda')],
  ['/profissional/atendimentos/$id/observacoes', RestrictedNotesPage, 'Observações e permissão', precisa('agenda')],
  ['/profissional/bloqueios', BlocksPage, 'Bloquear horários', precisa('bloquear')],
  ['/profissional/clientes', ClientsHistoryPage, 'Histórico de clientes', precisa('agenda')],
  ['/profissional/historico', HistoryPage, 'Histórico', precisa('agenda')],
  ['/profissional/perfil', ProfessionalProfilePage, 'Perfil e disponibilidade'],
])

const adminLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: '_admin',
  beforeLoad: requireRole('administrador'),
  component: () => <PanelLayout area="admin" />,
})
const adminRoutes = filhas(adminLayout, [
  ['/admin', DashboardPage, 'Painel'],
  ['/admin/agendamentos', ManageAppointmentsPage, 'Gerenciar agendamentos'],
  ['/admin/agendamentos/novo', AppointmentFormPage, 'Novo agendamento'],
  ['/admin/agendamentos/$id', AppointmentFormPage, 'Editar agendamento'],
  ['/admin/servicos', ServicesPage, 'Serviços'],
  ['/admin/servicos/novo', ServiceFormPage, 'Novo serviço'],
  ['/admin/servicos/$id', ServiceFormPage, 'Editar serviço'],
  ['/admin/profissionais', TeamPage, 'Minha equipe'],
  ['/admin/escala', SchedulePage, 'Escala da equipe'],
  ['/admin/minha-jornada', MyWorkPage, 'Minha jornada', { beforeLoad: requireAtende() }],
  ['/admin/meus-bloqueios', BlocksPage, 'Bloquear horários', { beforeLoad: requireAtende() }],
  ['/admin/relatorios', ReportsPage, 'Relatórios'],
  ['/admin/usuarios', UsersPage, 'Usuários'],
  ['/admin/configuracoes', SettingsPage, 'Configurações'],
  ['/admin/privacidade', PrivacyPage, 'Privacidade e dados'],
  ['/admin/auditoria', AuditPage, 'Auditoria de acessos'],
  ['/admin/configurar-negocio', OnboardingPage, 'Cadastrar negócio'],
])

export const routeTree = rootRoute.addChildren([
  indexRoute,
  ...acessoRoutes,
  clienteLayout.addChildren(clienteRoutes),
  profissionalLayout.addChildren(profissionalRoutes),
  adminLayout.addChildren(adminRoutes),
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
})
