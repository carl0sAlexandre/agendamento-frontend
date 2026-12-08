import { useEffect, useState } from 'react'
import { Link, Outlet, useRouter, useRouterState } from '@tanstack/react-router'
import { useUsuarioSessao } from '../../auth/useUsuarioSessao.js'
import { useIdleLogout } from '../../auth/useIdleLogout.js'
import { atualizarPermissoesSessao, homeProfissional } from '../../auth/requireAuth.js'
import { buscarPerfil } from '../../services/recursos.js'
import { logout } from '../../services/auth.js'
import { Avatar, BrandMark } from '../ui/Avatar.jsx'
import { Icon } from '../ui/Icon.jsx'
import { BottomTabs, MobileTopBar } from './BottomTabs.jsx'
import { usePageTitle } from './usePageTitle.js'

const AREAS = {
  admin: {
    label: 'Gestão do negócio',
    nomePadrao: 'Administrador',
    contaTo: '/admin/configuracoes',
    menu: [
      { to: '/admin', label: 'Painel', icon: 'grid', exact: true },
      { to: '/admin/agendamentos', label: 'Agendamentos', icon: 'calendar' },
      { to: '/admin/servicos', label: 'Serviços', icon: 'scissors' },
      { to: '/admin/profissionais', label: 'Profissionais', icon: 'users' },
      { to: '/admin/escala', label: 'Escala', icon: 'clock' },
      { to: '/admin/minha-jornada', label: 'Minha jornada', icon: 'user', atende: true },
      { to: '/admin/meus-bloqueios', label: 'Meus bloqueios', icon: 'ban', atende: true },
      { to: '/admin/relatorios', label: 'Relatórios', icon: 'chart' },
      { to: '/admin/usuarios', label: 'Usuários', icon: 'lock' },
      { to: '/admin/configuracoes', label: 'Configurações', icon: 'settings' },
      { to: '/admin/privacidade', label: 'Privacidade', icon: 'shield' },
    ],
    tabs: [
      { to: '/admin', label: 'Painel', icon: 'grid', exact: true },
      { to: '/admin/agendamentos', label: 'Agenda', icon: 'calendar' },
      { to: '/admin/servicos', label: 'Serviços', icon: 'scissors' },
      { to: '/admin/configuracoes', label: 'Perfil', icon: 'user' },
    ],
  },
  profissional: {
    label: 'Área do profissional',
    nomePadrao: 'Profissional',
    contaTo: '/profissional/perfil',
    menu: [
      { to: '/profissional', label: 'Minha agenda', icon: 'list', exact: true, permissao: 'agenda' },
      { to: '/profissional/atendimentos', label: 'Atendimentos', icon: 'calendar', permissao: 'agenda' },
      { to: '/profissional/bloqueios', label: 'Bloqueios', icon: 'ban', permissao: 'bloquear' },
      { to: '/profissional/clientes', label: 'Clientes', icon: 'users', permissao: 'agenda' },
      { to: '/profissional/historico', label: 'Histórico', icon: 'history', permissao: 'agenda' },
      { to: '/profissional/perfil', label: 'Perfil', icon: 'user' },
    ],
    tabs: [
      { to: '/profissional', label: 'Agenda', icon: 'calendar', exact: true, permissao: 'agenda' },
      { to: '/profissional/clientes', label: 'Clientes', icon: 'users', permissao: 'agenda' },
      { to: '/profissional/historico', label: 'Resumo', icon: 'chart', permissao: 'agenda' },
      { to: '/profissional/perfil', label: 'Perfil', icon: 'user' },
    ],
  },
}

function SidebarContent({ area, nome, foto, onNavigate, onLogout }) {
  return (
    <>
      <Link to={area.inicio} onClick={onNavigate} className="flex items-center gap-3 px-2 text-[19px] font-bold text-white">
        <BrandMark tone="accent" />
        Agenda Local
      </Link>
      <p className="mt-8 mb-3 px-3 text-[11px] font-bold tracking-wide text-[#c7dbdf] uppercase">{area.label}</p>
      <nav aria-label={area.label}>
        <ul className="space-y-1">
          {area.menu.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                activeOptions={{ exact: item.exact }}
                className="flex min-h-11 items-center gap-3 rounded-lg px-4 text-[14px] text-white/90 hover:bg-white/10"
                activeProps={{ className: '!bg-white font-bold !text-primary', 'aria-current': 'page' }}
              >
                <Icon name={item.icon} className="size-[18px]" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto rounded-xl bg-white/8 p-3">
        <Link to={area.contaTo} onClick={onNavigate} className="flex items-center gap-3">
          <Avatar nome={nome} foto={foto} size="sm" className="!bg-white/90" />
          <span className="min-w-0">
            <span className="block truncate text-[13.5px] font-bold text-white">{nome}</span>
            <span className="block text-[11.5px] text-[#c7dbdf]">Configurações da conta</span>
          </span>
        </Link>
        <button type="button" onClick={onLogout} className="mt-3 flex w-full cursor-pointer items-center gap-2 rounded-lg px-1 py-1.5 text-[12.5px] font-semibold text-[#c7dbdf] hover:text-white">
          <Icon name="logout" className="size-4" />
          Sair
        </button>
      </div>
    </>
  )
}

/** Itens do menu que as permissões do usuário liberam (o administrador vê tudo) */
function liberados(itens, usuario) {
  if (usuario?.tipo !== 'prestador') return itens.filter((item) => !item.atende || usuario?.atende)
  return itens.filter((item) => !item.permissao || usuario.permissoes?.includes(item.permissao))
}

/**
 * As permissões mudam quando o administrador as altera, sem novo login:
 * relê GET /Me ao abrir o painel e ao voltar para a aba. Se a página atual
 * deixou de ser permitida, reavalia as rotas (o guarda redireciona).
 */
function usePermissoesAtualizadas(ativo, router) {
  useEffect(() => {
    if (!ativo) return undefined
    let cancelado = false
    const sincronizar = async () => {
      try {
        const perfil = await buscarPerfil()
        if (!cancelado && atualizarPermissoesSessao(perfil.permissoes, perfil.atende)) {
          await router.invalidate()
        }
      } catch {
        // Sem rede ou sessão encerrada: o interceptor da API já trata o 401
      }
    }
    sincronizar()
    const aoFocar = () => { if (document.visibilityState === 'visible') sincronizar() }
    document.addEventListener('visibilitychange', aoFocar)
    return () => {
      cancelado = true
      document.removeEventListener('visibilitychange', aoFocar)
    }
  }, [ativo, router])
}

export default function PanelLayout({ area: areaKey }) {
  const usuario = useUsuarioSessao()
  const base = AREAS[areaKey]
  const menu = liberados(base.menu, usuario)
  const area = { ...base, menu, tabs: liberados(base.tabs, usuario), inicio: areaKey === 'profissional' ? homeProfissional() : base.menu[0].to }
  const nome = usuario?.nome || area.nomePadrao
  const title = usePageTitle()
  const router = useRouter()
  usePermissoesAtualizadas(true, router)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [menuAberto, setMenuAberto] = useState({ aberto: false, pathname })

  useIdleLogout()

  if (menuAberto.aberto && menuAberto.pathname !== pathname) {
    setMenuAberto({ aberto: false, pathname })
  }

  async function sair() {
    await logout()
    router.navigate({ to: '/login', replace: true })
  }

  return (
    <div className="min-h-screen pb-20 lg:flex lg:pb-0">
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col overflow-y-auto bg-primary px-4 py-6 lg:flex">
        <SidebarContent area={area} nome={nome} foto={usuario?.foto} onLogout={sair} />
      </aside>

      <MobileTopBar title={title}>
        <button
          type="button"
          onClick={() => setMenuAberto({ aberto: true, pathname })}
          aria-label="Abrir menu"
          aria-expanded={menuAberto.aberto}
          className="grid size-10 cursor-pointer place-items-center rounded-lg text-primary hover:bg-primary-light"
        >
          <Icon name="menu" />
        </button>
      </MobileTopBar>

      {menuAberto.aberto ? (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Fechar menu" className="absolute inset-0 cursor-default bg-[#051c29]/60" onClick={() => setMenuAberto({ aberto: false, pathname })} />
          <aside className="relative flex h-full w-[270px] flex-col overflow-y-auto bg-primary px-4 py-6">
            <SidebarContent area={area} nome={nome} foto={usuario?.foto} onNavigate={() => setMenuAberto({ aberto: false, pathname })} onLogout={sair} />
          </aside>
        </div>
      ) : null}

      <main id="conteudo" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-[38px] lg:py-12">
        <div className="mx-auto max-w-[1120px]">
          <Outlet />
        </div>
      </main>

      <BottomTabs items={area.tabs} label={area.label} />
    </div>
  )
}
