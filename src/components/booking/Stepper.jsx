const ETAPAS = ['Serviço', 'Profissional', 'Horário', 'Confirmar']

export function Stepper({ atual }) {
  return (
    <nav aria-label={`Etapa ${atual} de ${ETAPAS.length}`} className="mb-8">
      <ol className="flex items-center gap-3 lg:gap-[74px]">
        {ETAPAS.map((etapa, index) => {
          const numero = index + 1
          const ativa = numero === atual
          return (
            <li key={etapa} aria-current={ativa ? 'step' : undefined}>
              <span className={`grid size-9 place-items-center rounded-full text-[13px] font-bold lg:hidden ${ativa ? 'bg-primary text-white' : 'bg-primary-light text-primary'}`}>
                {numero}
              </span>
              <span className={`hidden min-h-9 items-center rounded-full px-6 text-[13px] font-bold lg:inline-flex ${ativa ? 'bg-primary text-white' : 'bg-primary-light text-primary'}`}>
                {String(numero).padStart(2, '0')} {etapa}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-[12.5px] text-muted lg:hidden">Etapa {atual} de 4: {ETAPAS[atual - 1]}</p>
    </nav>
  )
}
