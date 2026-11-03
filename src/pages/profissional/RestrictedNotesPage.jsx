import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { atualizarAtendimento, encontrarAtendimento } from '../../data/store.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Checkbox, inputClass } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

export default function RestrictedNotesPage() {
  const { id } = useParams({ from: '/_profissional/profissional/atendimentos/$id/observacoes' })
  const navigate = useNavigate()
  const atendimento = encontrarAtendimento(id)
  const [texto, setTexto] = useState(atendimento?.observacoes ?? '')

  if (!atendimento) {
    return <EmptyState icon="calendar" title="Atendimento não encontrado" action={<ButtonLink to="/profissional" size="sm">Voltar à agenda</ButtonLink>} />
  }

  const voltar = { to: '/profissional/atendimentos/$id', params: { id: String(atendimento.id) } }

  function salvar(event) {
    event.preventDefault()
    atualizarAtendimento(atendimento.id, { observacoes: texto.trim() })
    navigate(voltar)
  }

  return (
    <>
      <PageTitle title="Observações com acesso restrito" description="Tratamento responsável de informações dos clientes." />
      <Card className="sm:!px-[34px] sm:!py-8">
        <Badge tone="warning" className="px-6 uppercase">Acesso controlado</Badge>
        <h2 className="mt-3 text-[24px] font-bold">Registro de observação técnica</h2>
        <p className="mt-3 text-[14px] text-muted">Cliente: {atendimento.cliente} • Profissional autorizado: {atendimento.profissional}</p>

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
          <div className="mt-14 flex flex-wrap gap-3">
            <Button type="submit" className="w-full sm:w-[300px]">Salvar observação</Button>
            <ButtonLink {...voltar} variant="outline" className="w-full sm:w-[260px]">Cancelar</ButtonLink>
          </div>
        </form>
        <p className="mt-3 text-[12px] text-muted">Somente o profissional responsável e administradores autorizados podem ver estas observações.</p>
      </Card>
    </>
  )
}
