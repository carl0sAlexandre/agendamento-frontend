import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { buscarAtendimento, salvarObservacoes } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Checkbox, inputClass } from '../../components/ui/Field.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

function Formulario({ atendimento }) {
  const navigate = useNavigate()
  const [texto, setTexto] = useState(atendimento.observacoes ?? '')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const voltar = { to: '/profissional/atendimentos/$id', params: { id: String(atendimento.id) } }

  async function salvar(event) {
    event.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      await salvarObservacoes(atendimento.id, { observacoes: texto.trim(), base_legal: true })
      navigate(voltar)
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível salvar a observação.'))
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={salvar}>
      <label htmlFor="observacao" className="sr-only">Observação técnica</label>
      <textarea
        id="observacao"
        value={texto}
        onChange={(event) => setTexto(event.target.value)}
        rows={5}
        maxLength={1000}
        placeholder="Descreva apenas informações necessárias para a prestação do serviço."
        className={`${inputClass} mt-7 min-h-[156px] resize-y !bg-surface !px-5 !py-5`}
      />
      <Checkbox name="base_legal" required className="mt-7 !text-[13px] !text-ink">
        Confirmo que tenho permissão e base legal adequada para este registro.
      </Checkbox>
      {erro ? <Notice tone="danger" className="mt-5">{erro}</Notice> : null}
      <div className="mt-14 flex flex-wrap gap-3">
        <Button type="submit" className="w-full sm:w-[300px]" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar observação'}</Button>
        <ButtonLink {...voltar} variant="outline" className="w-full sm:w-[260px]">Cancelar</ButtonLink>
      </div>
    </form>
  )
}

export default function RestrictedNotesPage() {
  const { id } = useParams({ from: '/_profissional/profissional/atendimentos/$id/observacoes' })
  const estado = useApi(`atendimento:${id}`, () => buscarAtendimento(id))
  const naoEncontrado = <EmptyState icon="calendar" title="Atendimento não encontrado" action={<ButtonLink to="/profissional" size="sm">Voltar à agenda</ButtonLink>} />

  return (
    <>
      <PageTitle title="Observações com acesso restrito" description="Tratamento responsável de informações dos clientes." />
      <Carregando estado={estado} naoEncontrado={naoEncontrado}>
        {(atendimento) => (
          <Card className="sm:!px-[34px] sm:!py-8">
            <Badge tone="warning" className="px-6 uppercase">Acesso controlado</Badge>
            <h2 className="mt-3 text-[24px] font-bold">Registro de observação técnica</h2>
            <p className="mt-3 text-[14px] text-muted">Cliente: {atendimento.cliente} • Profissional autorizado: {atendimento.profissional}</p>
            {atendimento.cliente_autorizou_observacoes
              ? <Formulario atendimento={atendimento} />
              : <Notice className="mt-7">O cliente ainda não autorizou o registro de observações técnicas (LGPD, art. 11). Peça que ele ative a autorização no perfil.</Notice>}
            <p className="mt-3 text-[12px] text-muted">Somente o profissional responsável e administradores autorizados podem ver estas observações.</p>
          </Card>
        )}
      </Carregando>
    </>
  )
}
