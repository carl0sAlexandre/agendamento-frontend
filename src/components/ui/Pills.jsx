export function Pills({ options, value, onChange, label, variant = 'soft', className = '' }) {
  const idle = variant === 'outline'
    ? 'border border-line bg-white text-primary hover:bg-primary-light'
    : 'bg-primary-light text-primary hover:bg-primary-line'

  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-2.5 ${className}`}>
      {options.map((option) => {
        const { value: optionValue, label: optionLabel } = typeof option === 'string' ? { value: option, label: option } : option
        const active = optionValue === value
        return (
          <button
            key={optionValue}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(optionValue)}
            className={`min-h-9 cursor-pointer rounded-full px-5 py-1.5 text-[13px] font-bold transition-colors ${active ? 'bg-primary text-white' : idle}`}
          >
            {optionLabel}
          </button>
        )
      })}
    </div>
  )
}

export function SlotGrid({ slots, value, onChange, label = 'Horários disponíveis' }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
      {slots.map((slot) => {
        const active = slot === value
        return (
          <button
            key={slot}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(slot)}
            className={`min-h-11 cursor-pointer rounded-lg text-[13.5px] font-bold transition-colors ${active ? 'bg-primary text-white' : 'bg-primary-light text-primary hover:bg-primary-line'}`}
          >
            {slot}
          </button>
        )
      })}
    </div>
  )
}
