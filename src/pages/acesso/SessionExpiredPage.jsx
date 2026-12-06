import { useSearch } from '@tanstack/react-router'
import { StandaloneLayout } from '../../components/layout/AuthLayouts.jsx'
import { ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

export default function SessionExpiredPage() {
  const { perfil } = useSearch({ strict: false })
  const cliente = perfil === 'cliente'
  return (
    <StandaloneLayout>
      <PageTitle title="Sessão expirada" description="Por segurança, é necessário entrar novamente." />
      <Card className="flex flex-col items-center px-6 py-14 text-center">
        <span className="grid size-[100px] place-items-center rounded-2xl bg-primary-light text-primary">
          <Icon name="clock" className="size-10" />
        </span>
        <h2 className="mt-8 text-[26px] font-bold">Sua sessão expirou</h2>
        <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-muted">
          {cliente
            ? 'Por segurança, sua sessão foi encerrada. Entre novamente para continuar.'
            : 'Por segurança, o acesso administrativo é encerrado após 30 minutos de inatividade. Entre novamente para continuar.'}
        </p>
        <ButtonLink to={cliente ? '/login' : '/login-equipe'} className="mt-10 w-full max-w-[360px]">Entrar novamente</ButtonLink>
        <p className="mt-6 text-[12.5px] text-muted">Os dados não salvos podem ter sido perdidos.</p>
      </Card>
    </StandaloneLayout>
  )
}
