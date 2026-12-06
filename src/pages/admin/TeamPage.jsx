import { useState } from 'react'
import { atualizarProfissional, convidarProfissional, listarProfissionais } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge, StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

const PERMISSOES = ['Visualizar agenda', 'Gerenciar seus horários', 'Consultar clientes', 'Acessar relatórios']

export default function TeamPage() {
  const estado = useApi('equipe', listarProfissionais)
  const [convidando, setConvidando] = useState(false)
  const [convite, setConvite] = useState(null)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function convidar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setEnviando(true)
    setErro('')
    try {
      const criado = await convidarProfissional({ nome: form.get('nome'), email: form.get('email'), especialidade: form.get('especialidade') || undefined })
      setConvite(criado)
      setConvidando(false)
      estado.recarregar()
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível convidar.'))
    } finally {
      setEnviando(false)
    }
  }

  async function alternarAtivo(p) {
    setErro('')
    try {
      const atualizado = await atualizarProfissional(p.id, { ativo: p.status === 'inativo' })
      estado.definir(estado.data.map((x) => (x.id === p.id ? atualizado : x)))
    } catch (error) {
      setErro(mensagemErro(error))
    }
  }

  return (
    <>
      <PageTitle
        title="Profissionais da equipe"
        description="Gerencie quem atende os clientes e os serviços oferecidos."
        action={<Button className="w-full sm:w-[194px]" onClick={() => { setConvidando(true); setConvite(null) }}>+ Convidar profissional</Button>}
      />

      {convite ? (
        <Notice tone="success" title={`${convite.nome} foi adicionado à equipe`} className="mb-6">
          Repasse o acesso: e-mail <strong>{convite.email}</strong> e senha temporária <strong className="font-mono">{convite.senha_temporaria}</strong>.
          Ela só é mostrada agora — o profissional deve trocá-la no primeiro acesso, em Perfil.
        </Notice>
      ) : null}
      {erro ? <Notice tone="danger" className="mb-6">{erro}</Notice> : null}

      {convidando ? (
        <Card className="mb-6">
          <CardTitle>Convidar profissional</CardTitle>
          <form onSubmit={convidar} className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
            <Field label="Nome" name="nome" maxLength={LIMITES.nome} required />
            <Field label="E-mail" name="email" type="email" required />
            <Field label="Especialidade" name="especialidade" maxLength={LIMITES.especialidade} />
            <div className="flex gap-3 sm:col-span-3">
              <Button type="submit" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar convite'}</Button>
              <Button variant="outline" onClick={() => setConvidando(false)}>Cancelar</Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="grid items-start gap-7 xl:grid-cols-[1fr_300px]">
        <Carregando estado={estado} label="Carregando equipe...">
          {(equipe) => (
            <ul className="space-y-3.5">
              {equipe.map((p) => (
                <li key={p.id}>
                  <Card as="article" className="!px-4 !py-4">
                    <div className="flex gap-4">
                      <Avatar nome={p.nome} foto={p.foto} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[17px] font-bold">{p.nome}</p>
                        <p className="mt-1.5 text-[13px] text-muted">{p.especialidade || 'Sem especialidade informada'}</p>
                        <p className="mt-1 text-[12px] text-muted">{p.jornada}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <StatusBadge status={p.status} />
                      {p.administrador ? <Badge tone="primary">Administrador</Badge> : (
                        <Button variant="ghost" size="sm" onClick={() => alternarAtivo(p)}>{p.status === 'inativo' ? 'Reativar' : 'Desativar'}</Button>
                      )}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </Carregando>

        <Card as="aside">
          <CardTitle>Permissões da equipe</CardTitle>
          <ul className="mt-6 space-y-6 text-[14px]">
            {PERMISSOES.map((p) => <li key={p}>✓ {p}</li>)}
          </ul>
          <ButtonLink to="/admin/usuarios" variant="outline" block className="mt-12">Configurar permissões</ButtonLink>
        </Card>
      </div>
    </>
  )
}
