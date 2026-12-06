import { useState } from 'react'
import { atualizarUsuarioSessao } from '../../auth/requireAuth.js'
import { atualizarPerfil, buscarMinhaEscala, buscarPerfil, enviarMinhaFoto, removerMinhaFoto, salvarMinhaEscala } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { diasParaJornadas, escalaParaDias } from '../../lib/negocio.js'
import { JornadaEditor } from '../../components/panel/JornadaEditor.jsx'
import { TrocarSenha } from '../../components/panel/TrocarSenha.jsx'
import { FotoUpload } from '../../components/panel/FotoUpload.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

function Disponibilidade({ escala, funcionamento }) {
  const padrao = funcionamento ? { inicio: funcionamento.abertura, fim: funcionamento.fechamento } : undefined
  const [dias, setDias] = useState(() => escalaParaDias(escala, padrao))
  const [editando, setEditando] = useState(false)
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function salvar() {
    setEnviando(true)
    try {
      setDias(escalaParaDias(await salvarMinhaEscala(diasParaJornadas(dias)), padrao))
      setEditando(false)
      setMensagem({ tom: 'success', texto: 'Disponibilidade salva. Os novos horários já aparecem para os clientes.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível salvar a disponibilidade.') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card className="sm:!px-7 sm:!py-8">
      <CardTitle className="!text-[21px]">Disponibilidade semanal</CardTitle>
      <JornadaEditor dias={dias} onChange={setDias} editando={editando} funcionamento={funcionamento} />
      {mensagem.texto ? <Notice tone={mensagem.tom} className="mt-5">{mensagem.texto}</Notice> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        {editando ? (
          <>
            <Button className="w-full sm:w-[230px]" onClick={salvar} disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar disponibilidade'}</Button>
            <Button variant="outline" className="w-full sm:w-[160px]" onClick={() => { setDias(escalaParaDias(escala, padrao)); setEditando(false); setMensagem({ tom: 'info', texto: '' }) }}>Cancelar</Button>
          </>
        ) : (
          <Button className="w-full sm:w-[283px]" onClick={() => { setEditando(true); setMensagem({ tom: 'info', texto: '' }) }}>Editar disponibilidade</Button>
        )}
      </div>
    </Card>
  )
}

function Dados({ perfil, onSalvo }) {
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })

  async function salvar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      onSalvo(await atualizarPerfil({ telefone: form.get('telefone'), especialidade: form.get('especialidade') }))
      setMensagem({ tom: 'success', texto: 'Dados salvos.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error) })
    }
  }

  return (
    <form onSubmit={salvar} className="mt-8 space-y-4">
      <div><p className="text-[12.5px] text-muted">E-mail</p><p className="mt-1 text-[15px] font-bold">{perfil.email}</p></div>
      <PhoneField label="Telefone" name="telefone" defaultValue={perfil.telefone ?? ''} />
      <Field label="Especialidade" name="especialidade" defaultValue={perfil.especialidade ?? ''} placeholder="Ex.: cortes clássicos" maxLength={LIMITES.especialidade} />
      {mensagem.texto ? <Notice tone={mensagem.tom}>{mensagem.texto}</Notice> : null}
      <Button type="submit" variant="outline">Salvar dados</Button>
    </form>
  )
}

export default function ProfessionalProfilePage() {
  const perfil = useApi('perfil', buscarPerfil)
  const escala = useApi('minha-escala', buscarMinhaEscala)

  return (
    <>
      <PageTitle title="Perfil e disponibilidade" description="Dados do profissional e preferências de atendimento." />
      <div className="grid items-start gap-7 xl:grid-cols-[440px_1fr]">
        <div className="space-y-7">
          <Carregando estado={perfil} label="Carregando perfil...">
            {(dados) => (
              <Card className="sm:!px-7 sm:!py-10">
                <div className="flex items-center gap-5 border-b border-line pb-5">
                  <Avatar nome={dados.nome} foto={dados.foto} className="!size-[88px] !text-[22px]" />
                  <div>
                    <p className="text-[24px] font-bold">{dados.nome}</p>
                    <p className="mt-1 text-[14px] text-muted">Profissional • {dados.estabelecimento?.nome}</p>
                  </div>
                </div>
                <div className="mt-6">
                  <FotoUpload
                    titulo="Foto de perfil (aparece para os clientes ao agendar)"
                    foto={dados.foto}
                    nome={dados.nome}
                    enviar={enviarMinhaFoto}
                    remover={removerMinhaFoto}
                    onSalvo={(atualizado) => { perfil.definir(atualizado); atualizarUsuarioSessao(atualizado) }}
                  />
                </div>
                <Dados perfil={dados} onSalvo={perfil.definir} />
              </Card>
            )}
          </Carregando>
          <TrocarSenha />
        </div>

        <Carregando estado={escala} label="Carregando disponibilidade...">
          {(lista) => <Disponibilidade escala={lista} funcionamento={perfil.data?.estabelecimento} />}
        </Carregando>
      </div>
    </>
  )
}
