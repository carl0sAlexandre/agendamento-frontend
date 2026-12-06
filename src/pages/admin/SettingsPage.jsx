import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { atualizarUsuarioSessao } from '../../auth/requireAuth.js'
import { useUsuarioSessao } from '../../auth/useUsuarioSessao.js'
import { atualizarMeuEstabelecimento, buscarMeuEstabelecimento, enviarFotoEstabelecimento, enviarMinhaFoto, removerFotoEstabelecimento, removerMinhaFoto } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { CATEGORIAS, DIAS_SEMANA } from '../../lib/negocio.js'
import { TrocarSenha } from '../../components/panel/TrocarSenha.jsx'
import { FotoUpload } from '../../components/panel/FotoUpload.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

function Formulario({ local, onSalvo }) {
  const [dias, setDias] = useState(local.dias_funcionamento)
  const [mensagem, setMensagem] = useState({ tom: 'info', texto: '' })
  const [enviando, setEnviando] = useState(false)

  async function salvar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setEnviando(true)
    try {
      const atualizado = await atualizarMeuEstabelecimento({
        nome: form.get('nome'),
        categoria: form.get('categoria'),
        descricao: form.get('descricao'),
        telefone: form.get('telefone'),
        endereco: form.get('endereco'),
        cidade: form.get('cidade'),
        abertura: form.get('abertura'),
        fechamento: form.get('fechamento'),
        dias_funcionamento: dias,
        antecedencia_reserva_min: Number(form.get('antecedencia_reserva_min')),
        antecedencia_cancelamento_horas: Number(form.get('antecedencia_cancelamento_horas')),
        intervalo_agenda_min: Number(form.get('intervalo_agenda_min')),
        confirmacao_automatica: form.get('confirmacao_automatica') === 'on',
      })
      onSalvo(atualizado)
      const ajustadas = atualizado.jornadas_ajustadas
      setMensagem({ tom: 'success', texto: ajustadas ? `Alterações salvas. ${ajustadas} jornada(s) da equipe foram ajustadas ao novo horário de funcionamento — confira em Escala.` : 'Alterações salvas.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível salvar.') })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-4">
      <Field label="Estabelecimento" name="nome" defaultValue={local.nome} required />
      <Field label="Categoria" name="categoria" as="select" defaultValue={local.categoria}>
        {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
      </Field>
      <Field label="Descrição" name="descricao" defaultValue={local.descricao ?? ''} placeholder="Ex.: cortes clássicos, barba e cuidado masculino" maxLength={LIMITES.descricao} />
      <PhoneField label="Telefone comercial" name="telefone" defaultValue={local.telefone ?? ''} />
      <Field label="Endereço" name="endereco" defaultValue={local.endereco ?? ''} maxLength={LIMITES.endereco} />
      <Field label="Cidade" name="cidade" defaultValue={local.cidade} maxLength={LIMITES.cidade} />
      <fieldset>
        <legend className="mt-2 mb-2 text-[13.5px] font-bold">Funcionamento</legend>
        <div className="mb-3 flex flex-wrap gap-4">
          {DIAS_SEMANA.map((d) => (
            <Checkbox key={d.valor} checked={dias.includes(d.valor)} onChange={() => setDias(dias.includes(d.valor) ? dias.filter((x) => x !== d.valor) : [...dias, d.valor])} className="!text-[14px] !text-ink">{d.curto}</Checkbox>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Abertura" name="abertura" type="time" defaultValue={local.abertura} required />
          <Field label="Fechamento" name="fechamento" type="time" defaultValue={local.fechamento} required />
        </div>
        <p className="mt-2 text-[12px] text-muted">A jornada de cada profissional é ajustada em Escala.</p>
      </fieldset>
      <fieldset>
        <legend className="mt-2 mb-2 text-[13.5px] font-bold">Regras de agendamento</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Reserva com antecedência (min)" name="antecedencia_reserva_min" type="number" min={0} max={10080} step={5} defaultValue={local.antecedencia_reserva_min} />
          <Field label="Cancelar até (horas antes)" name="antecedencia_cancelamento_horas" type="number" min={0} max={168} defaultValue={local.antecedencia_cancelamento_horas} />
          <Field label="Intervalo entre horários (min)" name="intervalo_agenda_min" type="number" min={5} max={240} step={5} defaultValue={local.intervalo_agenda_min} />
        </div>
        <Checkbox name="confirmacao_automatica" defaultChecked={local.confirmacao_automatica} className="mt-3 !text-[14px] !text-ink">
          Confirmar agendamentos automaticamente (sem aprovação manual)
        </Checkbox>
      </fieldset>
      <Button type="submit" block className="!mt-8" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar alterações'}</Button>
      {mensagem.texto ? <Notice tone={mensagem.tom}>{mensagem.texto}</Notice> : null}
    </form>
  )
}

export default function SettingsPage() {
  const estado = useApi('meu-estabelecimento', buscarMeuEstabelecimento)
  const usuario = useUsuarioSessao()

  return (
    <>
      <PageTitle title="Configurações do estabelecimento" description="Personalize dados, horários de funcionamento e regras de agendamento." />
      <Carregando estado={estado} label="Carregando configurações...">
        {(local) => (
          <div className="grid items-start gap-7 xl:grid-cols-[1fr_408px]">
            <Card className="sm:!px-4">
              <div className="mb-6">
                <FotoUpload
                  formato="capa"
                  titulo="Foto do estabelecimento (aparece na busca dos clientes)"
                  foto={local.foto}
                  nome={local.nome}
                  enviar={enviarFotoEstabelecimento}
                  remover={removerFotoEstabelecimento}
                  onSalvo={estado.definir}
                />
              </div>
              <Formulario local={local} onSalvo={estado.definir} />
            </Card>

            <div className="space-y-5">
              <Card as="aside">
                <CardTitle>Regras atuais</CardTitle>
                <dl className="mt-6 space-y-5">
                  {[
                    ['Antecedência de reserva', local.antecedencia_reserva_min ? `Até ${local.antecedencia_reserva_min} min antes` : 'Sem antecedência mínima'],
                    ['Cancelamento gratuito', `Até ${local.antecedencia_cancelamento_horas}h antes`],
                    ['Confirmação de horário', local.confirmacao_automatica ? 'Automática' : 'Manual'],
                    ['Período de funcionamento', local.funcionamento],
                  ].map(([rotulo, valor]) => (
                    <div key={rotulo}>
                      <dt className="text-[12.5px] text-muted">{rotulo}</dt>
                      <dd className="text-right text-[13.5px] font-bold text-primary">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <Card>
                <CardTitle>Minha conta</CardTitle>
                <p className="mt-2 mb-5 text-[13.5px] text-muted">{usuario?.nome} • {usuario?.email}</p>
                <FotoUpload
                  titulo="Minha foto"
                  foto={usuario?.foto}
                  nome={usuario?.nome ?? ''}
                  enviar={enviarMinhaFoto}
                  remover={removerMinhaFoto}
                  onSalvo={atualizarUsuarioSessao}
                />
              </Card>
              <TrocarSenha />
              <Link to="/admin/configurar-negocio" className="block text-[13.5px] font-bold text-primary hover:underline">Refazer configuração inicial do negócio →</Link>
            </div>
          </div>
        )}
      </Carregando>
    </>
  )
}
