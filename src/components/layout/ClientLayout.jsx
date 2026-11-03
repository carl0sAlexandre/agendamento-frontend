import { Link, Outlet } from '@tanstack/react-router'
import { BrandMark } from '../ui/Avatar.jsx'
import { buttonClass } from '../ui/buttonClass.js'
import { BottomTabs, MobileTopBar } from './BottomTabs.jsx'
import { usePageTitle } from './usePageTitle.js'

const menu = [
  { to: '/explorar', label: 'Explorar' },
  { to: '/meus-agendamentos', label: 'Meus horários' },
  { to: '/ajuda', label: 'Ajuda' },
]

const tabs = [
  { to: '/explorar', label: 'Buscar', icon: 'search' },
  { to: '/meus-agendamentos', label: 'Horários', icon: 'calendar' },
  { to: '/notificacoes', label: 'Alertas', icon: 'bell' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
]

export default function ClientLayout() {
  const title = usePageTitle()

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <header className="sticky top-0 z-20 hidden border-b border-line bg-white lg:block">
        <div className="mx-auto flex h-20 max-w-[1336px] items-center gap-8 px-[52px]">
          <Link to="/explorar" className="flex items-center gap-3.5 text-xl font-bold text-primary">
            <BrandMark className="size-[38px]" />
            Agenda Local
          </Link>
          <nav aria-label="Navegação do cliente" className="ml-auto flex items-center gap-12 text-[14.5px]">
            {menu.map((item) => (
              <Link key={item.to} to={item.to} className="text-ink hover:text-primary" activeProps={{ className: 'font-bold text-primary', 'aria-current': 'page' }}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link to="/perfil" className={buttonClass({ variant: 'outline', className: 'ml-8 w-[172px]' })} activeProps={{ 'aria-current': 'page' }}>
            Minha conta
          </Link>
        </div>
      </header>

      <MobileTopBar title={title} />

      <main id="conteudo" className="mx-auto max-w-[1336px] px-4 py-6 sm:px-6 lg:px-[76px] lg:py-9">
        <Outlet />
      </main>

      <BottomTabs items={tabs} label="Navegação do cliente" />
    </div>
  )
}
