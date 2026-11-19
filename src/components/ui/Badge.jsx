const tones = {
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  primary: 'bg-primary-light text-primary',
  muted: 'bg-[#eff2f4] text-muted',
}

const STATUS = {
  confirmado: ['Confirmado', 'success'],
  concluido: ['Concluído', 'success'],
  pendente: ['Pendente', 'warning'],
  cancelado: ['Cancelado', 'danger'],
  no_show: ['Não compareceu', 'danger'],
  ativo: ['Ativo', 'success'],
  convidado: ['Convidado', 'warning'],
  inativo: ['Inativo', 'muted'],
}

export function Badge({ tone = 'primary', className = '', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3.5 py-1 text-[12.5px] font-bold whitespace-nowrap ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ status, upper = false }) {
  const [label, tone] = STATUS[status?.toLowerCase()] ?? [status, 'muted']
  return <Badge tone={tone} className={upper ? 'uppercase' : ''}>{label}</Badge>
}
