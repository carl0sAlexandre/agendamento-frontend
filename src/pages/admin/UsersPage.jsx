import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { usuarios } from '../../data/mock.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const PERMISSOES = [
  { id: 'agenda', label: 'Visualizar minha agenda', ativo: true },
  { id: 'confirmar', label: 'Confirmar atendimentos', ativo: true },
  { id: 'bloquear', label: 'Bloquear horários', ativo: true },
  { id: 'contas', label: 'Gerenciar contas e usuários', ativo: false },
  { id: 'relatorios', label: 'Consultar relatórios gerais', ativo: false },
]

export default function UsersPage() {
  const [permissoes, setPermissoes] = useState(PERMISSOES)
  const [mensagem, setMensagem] = useState('')

  function alternar(id) {
    setPermissoes(permissoes.map((p) => (p.id === id ? { ...p, ativo: !p.ativo } : p)))
    setMensagem('')
  }

  return (
    <>
      <PageTitle
        title="Usuários e permissões"
        description="Controle os níveis de acesso aos dados do estabelecimento."
        action={<Button className="w-full sm:w-[194px]" onClick={() => setMensagem('Use “Profissionais” para convidar alguém da equipe.')}>Convidar usuário</Button>}
      />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_366px]">
        <ul className="space-y-4">
          {usuarios.map((u) => (
            <li key={u.nome}>
              <Card as="article" className="flex gap-4 !px-3.5 !py-4">
                <Avatar nome={u.nome} size="md" className="!size-11" />
                <div>
                  <p className="text-[16px] font-bold">{u.nome}</p>
                  <p className="mt-1.5 text-[13px] text-muted">{u.perfil}</p>
                  <div className="mt-2"><StatusBadge status={u.status} /></div>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        <Card as="aside">
          <CardTitle>Permissões do profissional</CardTitle>
          <fieldset className="mt-6 space-y-5">
            <legend className="sr-only">Permissões</legend>
            {permissoes.map((p) => (
              <Checkbox key={p.id} checked={p.ativo} onChange={() => alternar(p.id)} className={`!text-[14px] ${p.ativo ? '!text-ink' : ''}`}>{p.label}</Checkbox>
            ))}
          </fieldset>
          <Button block className="mt-8" onClick={() => setMensagem('Permissões salvas. A alteração fica registrada na auditoria.')}>Salvar permissões</Button>
          <p className="mt-3 min-h-5 text-[12.5px] text-primary" role="status">{mensagem}</p>
          <Link to="/admin/auditoria" className="text-[13px] font-bold text-primary hover:underline">Ver auditoria de acessos →</Link>
        </Card>
      </div>
    </>
  )
}
