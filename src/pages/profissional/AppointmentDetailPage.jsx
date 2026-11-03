import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { DATA_AGENDA, historicoComProfissional } from '../../data/mock.js'
import { atualizarAtendimento, encontrarAtendimento, useStore } from '../../data/store.js'
import { dataComDiaSemana, moeda } from '../../lib/format.js'
import { ANTECEDENCIA_MINIMA_HORAS, podeAlterar } from '../../lib/regras.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle, SummaryRow } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

export default function AppointmentDetailPage() {
  const { id } = useParams({ from: '/_profissional/profissional/atendimentos/$id' })
  useStore((state) => state.agendaEquipe)
  const atendimento = encontrarAtendimento(id)
  const [aviso, setAviso] = useState('')

  if (!atendimento) {
    return <EmptyState icon="calendar" title="Atendimento não encontrado" action={<ButtonLink to="/profissional" size="sm">Voltar à agenda</ButtonLink>} />
  }

  const aberto = ['confirmado', 'pendente'].includes(atendimento.status)

  function cancelar() {
    if (!podeAlterar({ ...atendimento, data: DATA_AGENDA })) {
      setAviso(`Não é possível cancelar com menos de ${ANTECEDENCIA_MINIMA_HORAS}h para o início. Combine diretamente com o cliente.`)
      return
    }
    atualizarAtendimento(atendimento.id, { status: 'cancelado' })
    setAviso('')
  }

  return (
    <>
      <PageTitle
        title="Detalhes do atendimento"
        description={`${dataComDiaSemana(DATA_AGENDA)} • ${atendimento.horario_inicio}–${atendimento.horario_fim}`}
        action={<ButtonLink to="/profissional" className="w-full sm:w-[194px]">Voltar à agenda</ButtonLink>}
      />

      <div className="grid items-start gap-8 xl:grid-cols-[1fr_390px]">
        <div>
          <Card className="sm:!px-5">
            <div className="flex items-center gap-4">
              <Avatar nome={atendimento.cliente} size="lg" />
              <div>
                <p className="text-[18px] font-bold">{atendimento.cliente}</p>
                <a href={`tel:${atendimento.telefone.replace(/\D/g, '')}`} className="mt-1 block text-[13px] text-muted hover:text-primary">{atendimento.telefone}</a>
              </div>
            </div>
            <div className="mt-6"><StatusBadge status={atendimento.status} /></div>
            <dl className="mt-3">
              <SummaryRow label="Serviço">{atendimento.servico}</SummaryRow>
              <SummaryRow label="Profissional">{atendimento.profissional}</SummaryRow>
              <SummaryRow label="Valor">{moeda(atendimento.valor)}</SummaryRow>
            </dl>
          </Card>

          {aberto ? (
            <div className="mt-3 flex flex-wrap gap-3">
              {atendimento.status === 'pendente' || !atendimento.presenca ? (
                <Button className="w-full sm:w-[206px]" onClick={() => atualizarAtendimento(atendimento.id, { status: 'confirmado', presenca: true })}>
                  Confirmar presença
                </Button>
              ) : null}
              <Button variant="outline" className="w-full sm:w-[232px]" onClick={() => atualizarAtendimento(atendimento.id, { status: 'concluido' })}>
                Marcar como concluído
              </Button>
              <Button variant="dangerSoft" className="w-full sm:w-[160px]" onClick={cancelar}>Cancelar</Button>
            </div>
          ) : null}
          {atendimento.presenca && aberto ? <p className="mt-3 text-[13px] font-semibold text-success" role="status">Presença confirmada.</p> : null}
          {aviso ? <Notice tone="danger" className="mt-3">{aviso}</Notice> : null}
        </div>

        <Card>
          <CardTitle>Histórico com o profissional</CardTitle>
          <ul className="mt-6 space-y-6 text-[12.5px] text-muted">
            {historicoComProfissional.map((h) => (
              <li key={h.data}>{h.data} {h.servico} • {h.status}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-9">
        <CardTitle>Observações técnicas — acesso restrito</CardTitle>
        <p className="mt-4 text-[13px] text-muted">
          {atendimento.observacoes || 'Nenhuma observação registrada.'} Dados exibidos apenas ao profissional autorizado.
        </p>
        <div className="mt-2 flex justify-end">
          <Link to="/profissional/atendimentos/$id/observacoes" params={{ id: String(atendimento.id) }} className="inline-flex min-h-10 items-center rounded-lg border border-line px-9 text-[14px] font-semibold text-primary hover:bg-primary-light">
            {atendimento.observacoes ? 'Editar notas' : 'Registrar notas'}
          </Link>
        </div>
      </Card>
    </>
  )
}
