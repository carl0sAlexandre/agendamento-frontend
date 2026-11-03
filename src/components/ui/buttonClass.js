const base = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg text-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60'

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-dark',
  outline: 'border border-line bg-white text-primary hover:bg-primary-light',
  soft: 'bg-primary-light text-primary hover:bg-primary-line',
  danger: 'bg-danger text-white hover:brightness-95',
  dangerSoft: 'bg-danger-light text-danger hover:brightness-95',
  ghost: 'text-primary hover:underline',
}

const sizes = {
  md: 'min-h-11 px-5 py-3 text-[15px]',
  sm: 'min-h-9 px-4 py-2 text-[13.5px]',
}

export function buttonClass({ variant = 'primary', size = 'md', block = false, className = '' } = {}) {
  return [base, variants[variant], sizes[size], block ? 'w-full' : '', className].join(' ')
}
