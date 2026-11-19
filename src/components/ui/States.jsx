import { Button } from './Button.jsx'
import { Card } from './Card.jsx'
import { Icon } from './Icon.jsx'


export function EmptyState({ icon = 'search', title, description, action }) {
  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-primary-light text-primary">
        <Icon name={icon} className="size-6" />
      </span>
      <h3 className="text-[16px] font-bold">{title}</h3>
      {description ? <p className="mt-1 text-[13.5px] text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  )
}

export function ErrorState({ title = 'Não foi possível carregar', description = 'Verifique sua conexão e tente novamente.', onRetry }) {
  return (
    <Card role="alert" className="text-center">
      <h3 className="text-[16px] font-bold">{title}</h3>
      <p className="mt-1 text-[13.5px] text-muted">{description}</p>
      {onRetry ? <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>Tentar novamente</Button> : null}
    </Card>
  )
}

export function LoadingState({ label = 'Carregando...', rows = 3 }) {
  return (
    <div role="status" aria-live="polite">
      <p className="mb-3 text-[14px] font-bold">{label}</p>
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-[#eff2f4]" />
        ))}
      </div>
    </div>
  )
}

/**
 * Mostra carregando/erro de um `useApi` e só renderiza o conteúdo com os dados.
 * `naoEncontrado` substitui o erro 404 (ex.: um EmptyState com link de volta).
 */
export function Carregando({ estado, label, rows, naoEncontrado, children }) {
  if (estado.error) {
    if (naoEncontrado && estado.error.response?.status === 404) return naoEncontrado
    const mensagem = estado.error.response?.data?.message
    return <ErrorState description={mensagem || undefined} onRetry={estado.recarregar} />
  }
  if (estado.data === undefined) return <LoadingState label={label} rows={rows} />
  return children(estado.data)
}

export function ConflictAlert({ horario, onChooseAnother }) {
  return (
    <div role="alert" className="rounded-2xl border border-danger/25 bg-white p-5">
      <div className="flex gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-light font-extrabold text-danger">!</span>
        <div>
          <h3 className="text-[15px] font-bold">Este horário não está mais livre</h3>
          <p className="mt-1 text-[13.5px] text-muted">
            Outro cliente reservou o horário das {horario}. Escolha uma opção disponível para continuar.
          </p>
          {onChooseAnother ? <Button size="sm" className="mt-4" onClick={onChooseAnother}>Escolher outro horário</Button> : null}
        </div>
      </div>
    </div>
  )
}
