import { ButtonLink } from '../ui/Button.jsx'
import { Carregando, EmptyState } from '../ui/States.jsx'

/** Envolve as etapas do agendamento: exige um estabelecimento na URL e espera ele carregar */
export function BookingGuard({ search, estado, children }) {
  const voltar = <ButtonLink to="/explorar" size="sm">Escolher estabelecimento</ButtonLink>
  if (!search.estabelecimento) {
    return <EmptyState icon="calendar" title="Escolha onde agendar" description="Comece escolhendo um estabelecimento." action={voltar} />
  }
  return (
    <Carregando
      estado={estado}
      label="Carregando estabelecimento..."
      naoEncontrado={<EmptyState title="Estabelecimento não encontrado" description="Ele pode ter sido removido." action={voltar} />}
    >
      {children}
    </Carregando>
  )
}
