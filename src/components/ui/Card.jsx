export function Card({ as: Tag = 'section', className = '', children, ...props }) {
  return (
    <Tag className={`rounded-2xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,32,38,0.06)] sm:p-6 ${className}`} {...props}>
      {children}
    </Tag>
  )
}

export function CardTitle({ as: Tag = 'h2', className = '', children }) {
  return <Tag className={`text-[17px] font-bold text-ink ${className}`}>{children}</Tag>
}

export function SummaryRow({ label, children, strong = false }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-[13.5px]">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right font-bold ${strong ? 'text-primary' : 'text-ink'}`}>{children}</dd>
    </div>
  )
}
