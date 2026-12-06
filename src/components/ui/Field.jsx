import { useId } from 'react'
import { mascaraTelefone, PADRAO_TELEFONE } from '../../lib/mascaras.js'

export const inputClass = 'w-full rounded-lg border border-line bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-[#818892] focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-light)] focus:outline-none disabled:bg-surface'

export function Field({ label, hint, as: Tag = 'input', className = '', children, ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-semibold text-ink">{label}</label>
      {Tag === 'select' ? (
        <select id={id} className={inputClass} {...props}>{children}</select>
      ) : (
        <Tag id={id} className={`${inputClass} ${Tag === 'textarea' ? 'min-h-28 resize-y' : ''}`} {...props} />
      )}
      {hint ? <p className="mt-1.5 text-[12.5px] text-muted">{hint}</p> : null}
    </div>
  )
}

/**
 * Telefone com DDD e máscara automática "(64) 99999-0000".
 * Funciona controlado (value + onChange) ou não controlado (defaultValue + form).
 */
export function PhoneField({ value, defaultValue, onChange, ...props }) {
  const valor = value !== undefined ? { value: mascaraTelefone(value) } : { defaultValue: mascaraTelefone(defaultValue) }
  return (
    <Field
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      placeholder="(64) 99999-0000"
      maxLength={15}
      pattern={PADRAO_TELEFONE}
      title="Informe o telefone com DDD, por exemplo (64) 99999-0000"
      {...props}
      {...valor}
      onChange={(event) => {
        event.target.value = mascaraTelefone(event.target.value)
        onChange?.(event)
      }}
    />
  )
}

export function Checkbox({ children, className = '', ...props }) {
  return (
    <label className={`flex cursor-pointer items-start gap-2.5 text-[13px] text-muted ${className}`}>
      <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" {...props} />
      <span>{children}</span>
    </label>
  )
}
