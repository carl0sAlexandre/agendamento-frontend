import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { atualizarUsuarioSessao, clearSession } from '../../auth/requireAuth.js'
import { atualizarPerfil, buscarPerfil, enviarMinhaFoto, excluirMinhaConta, exportarMeusDados, listarNotificacoes, removerMinhaFoto } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { baixarArquivo } from '../../lib/download.js'
import { logout } from '../../services/auth.js'
import { NotificationIcon } from '../../components/booking/NotificationIcon.jsx'
import { FotoUpload } from '../../components/panel/FotoUpload.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

function DadosPessoais({ perfil, onSalvo }) {
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function salvar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setEnviando(true)
    try {
      const atualizado = await atualizarPerfil({ nome: form.get('nome'), email: form.get('email'), telefone: form.get('telefone') })
      atualizarUsuarioSessao(atualizado)
      onSalvo(atualizado)
      setMensagem({ tom: 'success', texto: 'Dados atualizados.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível salvar.') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={salvar} className="mt-7 space-y-4">
      <Field label="Nome completo" name="nome" defaultValue={perfil.nome} autoComplete="name" maxLength={LIMITES.nome} required />
      <Field label="E-mail" name="email" type="email" defaultValue={perfil.email} autoComplete="email" required />
      <PhoneField label="Telefone" name="telefone" defaultValue={perfil.telefone ?? ''} />
      <Button type="submit" block className="!mt-10" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar meus dados'}</Button>
      {mensagem.texto ? <Notice tone={mensagem.tom}>{mensagem.texto}</Notice> : null}
    </form>
  )
}

function Privacidade({ perfil, onSalvo, onSair }) {
  const router = useRouter()
  const [aviso, setAviso] = useState('')
  const [excluindo, setExcluindo] = useState(false)
  const [erroExclusao, setErroExclusao] = useState('')

  async function alternarConsentimento(event) {
    try {
      onSalvo(await atualizarPerfil({ consentimento_observacoes: event.target.checked }))
      setAviso('')
    } catch (error) {
      setAviso(mensagemErro(error))
    }
  }

  async function baixarDados() {
    try {
      const dados = await exportarMeusDados()
      baixarArquivo('meus-dados.json', JSON.stringify(dados, null, 2), 'application/json')
    } catch (error) {
      setAviso(mensagemErro(error))
    }
  }

  async function excluir(event) {
    event.preventDefault()
    setErroExclusao('')
    try {
      await excluirMinhaConta(new FormData(event.currentTarget).get('senha'))
      clearSession()
      router.navigate({ to: '/login', replace: true })
    } catch (error) {
      setErroExclusao(mensagemErro(error, 'Não foi possível excluir a conta.'))
    }
  }

  return (
    <Card>
      <CardTitle>Privacidade e acesso</CardTitle>
      <p className="mt-2 text-[13.5px] text-muted">
        Seus dados são usados apenas para gerenciar seus agendamentos. Você pode baixar uma cópia ou excluir a conta a qualquer momento.
      </p>
      <Checkbox checked={Boolean(perfil.consentimento_observacoes_em)} onChange={alternarConsentimento} className="mt-5 !text-ink">
        Autorizo o registro de observações técnicas (como alergias ou restrições) nos meus atendimentos. Só o profissional e o estabelecimento têm acesso.
      </Checkbox>
      {aviso ? <Notice tone="danger" className="mt-3">{aviso}</Notice> : null}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        <Link to="/ajuda" className="text-[13.5px] font-bold text-primary hover:underline">Como tratamos seus dados</Link>
        <button type="button" onClick={baixarDados} className="cursor-pointer text-[13.5px] font-bold text-primary hover:underline">Baixar meus dados</button>
        <button type="button" onClick={() => setExcluindo(!excluindo)} className="cursor-pointer text-[13.5px] font-bold text-danger hover:underline">Excluir minha conta</button>
      </div>
      {excluindo ? (
        <form onSubmit={excluir} className="mt-5 space-y-3 rounded-lg border border-danger/25 p-4">
          <p className="text-[13px]">Seus horários futuros serão cancelados e seus dados pessoais anonimizados. Esta ação não pode ser desfeita.</p>
          <Field label="Confirme com sua senha" name="senha" type="password" autoComplete="current-password" required />
          {erroExclusao ? <Notice tone="danger">{erroExclusao}</Notice> : null}
          <Button type="submit" variant="danger" size="sm">Excluir definitivamente</Button>
        </form>
      ) : null}
      <Button variant="outline" block className="mt-6" onClick={onSair}>Sair da conta</Button>
    </Card>
  )
}

export default function ProfilePage() {
  const perfil = useApi('perfil', buscarPerfil)
  const notificacoes = useApi('notificacoes', () => listarNotificacoes())
  const router = useRouter()

  async function sair() {
    await logout()
    router.navigate({ to: '/login', replace: true })
  }

  return (
    <>
      <PageTitle title="Meu perfil e notificações" description="Mantenha seus dados atualizados e acompanhe seus avisos." />
      <Carregando estado={perfil} label="Carregando seu perfil...">
        {(dados) => (
          <div className="grid items-start gap-7 lg:grid-cols-2">
            <Card className="sm:!px-5">
              <div className="flex items-center gap-4">
                <Avatar nome={dados.nome} foto={dados.foto} size="lg" />
                <div>
                  <p className="text-[18px] font-bold">{dados.nome}</p>
                  <Badge tone="success" className="mt-2">Conta cliente</Badge>
                </div>
              </div>
              <div className="mt-6">
                <FotoUpload
                  titulo="Foto de perfil"
                  foto={dados.foto}
                  nome={dados.nome}
                  enviar={enviarMinhaFoto}
                  remover={removerMinhaFoto}
                  onSalvo={(atualizado) => { perfil.definir(atualizado); atualizarUsuarioSessao(atualizado) }}
                />
              </div>
              <DadosPessoais perfil={dados} onSalvo={perfil.definir} />
            </Card>

            <div className="space-y-7">
              <Card>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>Notificações recentes</CardTitle>
                  <Link to="/notificacoes" className="text-[13px] font-bold text-primary hover:underline">Ver todas</Link>
                </div>
                <Carregando estado={notificacoes} rows={2}>
                  {(lista) => (lista.length ? (
                    <ul className="mt-6 space-y-7">
                      {lista.slice(0, 3).map((n) => (
                        <li key={n.id} className="flex items-center gap-3">
                          <NotificationIcon tipo={n.tipo} className="size-8 rounded-full [&_svg]:size-4" />
                          <div>
                            <p className="text-[13.5px] font-bold">{n.titulo}</p>
                            <p className="mt-1 text-[12.5px] text-muted">{n.detalhe}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-4 text-[13px] text-muted">Nenhuma notificação por enquanto.</p>)}
                </Carregando>
              </Card>

              <Privacidade perfil={dados} onSalvo={perfil.definir} onSair={sair} />
            </div>
          </div>
        )}
      </Carregando>
    </>
  )
}
