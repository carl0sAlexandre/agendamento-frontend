const tones = {
  warning: 'border-warning-line bg-warning-light text-warning',
  success: 'border-success/20 bg-success-light text-success',
  danger: 'border-danger/20 bg-danger-light text-danger',
  info: 'border-primary-line bg-primary-light text-primary',
}

export function Notice({ tone = 'warning', title, className = '', children }) {
  return (
    <div role={tone === 'danger' ? 'alert' : undefined} className={`rounded-lg border px-4 py-3 text-[13px] leading-relaxed ${tones[tone]} ${className}`}>
      {title ? <p className="font-bold">{title}</p> : null}
      {children}
    </div>
  )
}

export function PageTitle({ title, description, action, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-[-0.01em] text-ink sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1 text-[13.5px] text-muted">{description}</p> : null}
        {children}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
