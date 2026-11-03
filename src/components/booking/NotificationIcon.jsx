import { Icon } from '../ui/Icon.jsx'

const TIPOS = {
  confirmado: ['check', 'bg-success-light text-success'],
  alterado: ['refresh', 'bg-warning-light text-warning'],
  cancelado: ['x', 'bg-danger-light text-danger'],
  lembrete: ['clock', 'bg-primary-light text-primary'],
}

export function NotificationIcon({ tipo, className = 'size-[60px] rounded-lg' }) {
  const [icon, cores] = TIPOS[tipo] ?? TIPOS.lembrete
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center ${cores} ${className}`}>
      <Icon name={icon} className="size-5" />
    </span>
  )
}
