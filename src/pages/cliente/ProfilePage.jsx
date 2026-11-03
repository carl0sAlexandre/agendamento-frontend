import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { getUsuario } from '../../auth/requireAuth.js'
import { clienteAtual } from '../../data/mock.js'
import { useStore } from '../../data/store.js'
import { logout } from '../../services/auth.js'
import { NotificationIcon } from '../../components/booking/NotificationIcon.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

export default function ProfilePage() {
  const usuario = { ...clienteAtual, ...getUsuario() }
  const notificacoes = useStore((state) => state.notificacoes).slice(0, 3)
  const [mensagem, setMensagem] = useState('')
  const router = useRouter()

  function salvar(event) {
    event.preventDefault()
    setMensagem('A atualização dos dados será habilitada quando a API estiver disponível.')
  }

  async function sair() {
    await logout()
    router.navigate({ to: '/login', replace: true })
  }

  return (
    <>
      <PageTitle title="Meu perfil e notificações" description="Mantenha seus dados atualizados e acompanhe seus avisos." />
      <div className="grid items-start gap-7 lg:grid-cols-2">
        <Card className="sm:!px-5">
          <div className="flex items-center gap-4">
            <Avatar nome={usuario.nome} size="lg" />
            <div>
              <p className="text-[18px] font-bold">{usuario.nome}</p>
              <Badge tone="success" className="mt-2">Conta cliente</Badge>
            </div>
          </div>
          <form onSubmit={salvar} className="mt-7 space-y-4">
            <Field label="Nome completo" name="nome" defaultValue={usuario.nome} autoComplete="name" required />
            <Field label="E-mail" name="email" type="email" defaultValue={usuario.email} autoComplete="email" required />
            <Field label="Telefone" name="telefone" type="tel" defaultValue={usuario.telefone} autoComplete="tel" />
            <Button type="submit" block className="!mt-10">Salvar meus dados</Button>
            <p className="min-h-5 text-center text-[13px] text-primary" role="status">{mensagem}</p>
          </form>
        </Card>

        <div className="space-y-7">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Notificações recentes</CardTitle>
              <Link to="/notificacoes" className="text-[13px] font-bold text-primary hover:underline">Ver todas</Link>
            </div>
            <ul className="mt-6 space-y-7">
              {notificacoes.map((n) => (
                <li key={n.id} className="flex items-center gap-3">
                  <NotificationIcon tipo={n.tipo} className="size-8 rounded-full [&_svg]:size-4" />
                  <div>
                    <p className="text-[13.5px] font-bold">{n.titulo}</p>
                    <p className="mt-1 text-[12.5px] text-muted">{n.detalhe}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>Privacidade e acesso</CardTitle>
            <p className="mt-2 text-[13.5px] text-muted">
              Seus dados são usados apenas para gerenciar seus agendamentos. Você pode pedir a exportação ou a exclusão a qualquer momento.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/ajuda" className="text-[13.5px] font-bold text-primary hover:underline">Como tratamos seus dados</Link>
            </div>
            <Button variant="outline" block className="mt-6" onClick={sair}>Sair da conta</Button>
          </Card>
        </div>
      </div>
    </>
  )
}
