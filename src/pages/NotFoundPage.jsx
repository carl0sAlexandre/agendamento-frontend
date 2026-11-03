import { StandaloneLayout } from '../components/layout/AuthLayouts.jsx'
import { ButtonLink } from '../components/ui/Button.jsx'
import { EmptyState } from '../components/ui/States.jsx'

export default function NotFoundPage() {
  return (
    <StandaloneLayout>
      <EmptyState
        title="Página não encontrada"
        description="O endereço acessado não existe."
        action={<ButtonLink to="/" size="sm">Voltar ao início</ButtonLink>}
      />
    </StandaloneLayout>
  )
}
