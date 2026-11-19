import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { buscarPermissoes, listarUsuarios, salvarPermissoes } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { PERMISSOES } from '../../lib/negocio.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

function Permissoes({ iniciais }) {
  const [ativas, setAtivas] = useState(iniciais)
  const [mensagem, setMensagem] = useState('')
  const [enviando, setEnviando] = useState(false)

  function alternar(id) {
    setAtivas(ativas.includes(id) ? ativas.filter((p) => p !== id) : [...ativas, id])
    setMensagem('')
  }

  async function salvar() {
    setEnviando(true)
    try {
      setAtivas((await salvarPermissoes(ativas)).permissoes)
      setMensagem('Permissões salvas. A alteração vale na próxima ação dos profissionais e fica registrada na auditoria.')
    } catch (error) {
      setMensagem(mensagemErro(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <fieldset className="mt-6 space-y-5">
        <legend className="sr-only">Permissões</legend>
        {PERMISSOES.map((p) => (
          <Checkbox key={p.id} checked={ativas.includes(p.id)} onChange={() => alternar(p.id)} className={`!text-[14px] ${ativas.includes(p.id) ? '!text-ink' : ''}`}>{p.label}</Checkbox>
        ))}
      </fieldset>
      <Button block className="mt-8" onClick={salvar} disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar permissões'}</Button>
      <p className="mt-3 min-h-5 text-[12.5px] text-primary" role="status">{mensagem}</p>
    </>
  )
}

export default function UsersPage() {
  const usuarios = useApi('usuarios', listarUsuarios)
  const permissoes = useApi('permissoes', buscarPermissoes)

  return (
    <>
      <PageTitle
        title="Usuários e permissões"
        description="Controle os níveis de acesso aos dados do estabelecimento."
        action={<ButtonLink to="/admin/profissionais" className="w-full sm:w-[194px]">Convidar usuário</ButtonLink>}
      />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_366px]">
        <Carregando estado={usuarios} label="Carregando usuários...">
          {(lista) => (
            <ul className="space-y-4">
              {lista.map((u) => (
                <li key={u.id}>
                  <Card as="article" className="flex gap-4 !px-3.5 !py-4">
                    <Avatar nome={u.nome} foto={u.foto} size="md" className="!size-11" />
                    <div>
                      <p className="text-[16px] font-bold">{u.nome}</p>
                      <p className="mt-1.5 text-[13px] text-muted">{u.perfil} • {u.email}</p>
                      <div className="mt-2"><StatusBadge status={u.status} /></div>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </Carregando>

        <Card as="aside">
          <CardTitle>Permissões dos profissionais</CardTitle>
          <Carregando estado={permissoes} rows={3}>
            {(dados) => <Permissoes iniciais={dados.permissoes} />}
          </Carregando>
          <Link to="/admin/auditoria" className="text-[13px] font-bold text-primary hover:underline">Ver auditoria de acessos →</Link>
        </Card>
      </div>
    </>
  )
}
