import { Link } from '@tanstack/react-router'
import { Icon } from '../ui/Icon.jsx'

export function BottomTabs({ items, label }) {
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11.5px] text-muted"
              activeProps={{ className: 'font-bold text-primary', 'aria-current': 'page' }}
            >
              <Icon name={item.icon} className="size-6" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function MobileTopBar({ title, children }) {
  return (
    <header className="sticky top-0 z-20 flex h-15 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
      <Link to="/" aria-label="Agenda Local — início" className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary text-[17px] font-extrabold text-white">A</Link>
      <p className="min-w-0 flex-1 truncate text-[16px] font-bold">{title}</p>
      {children}
    </header>
  )
}
