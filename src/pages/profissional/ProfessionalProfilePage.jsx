import { useState } from 'react'
import { atualizarUsuarioSessao } from '../../auth/requireAuth.js'
import { atualizarPerfil, buscarMinhaEscala, buscarPerfil, enviarMinhaFoto, removerMinhaFoto } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { Disponibilidade } from '../../components/panel/MinhaDisponibilidade.jsx'
import { TrocarSenha } from '../../components/panel/TrocarSenha.jsx'
import { FotoUpload } from '../../components/panel/FotoUpload.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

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
