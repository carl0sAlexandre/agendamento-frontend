import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { temPermissao } from '../../auth/requireAuth.js'
import { alterarStatusAtendimento, buscarAtendimento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { dataComDiaSemana, dataNumerica, moeda } from '../../lib/format.js'
import { formatarTelefone } from '../../lib/mascaras.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle, SummaryRow } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const ROTULOS = { concluido: 'Concluído', cancelado: 'Cancelado', no_show: 'Não compareceu', confirmado: 'Confirmado', pendente: 'Pendente' }

export default function AppointmentDetailPage() {
  const { id } = useParams({ from: '/_profissional/profissional/atendimentos/$id' })
  const estado = useApi(`atendimento:${id}`, () => buscarAtendimento(id))
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const podeMudarStatus = temPermissao('confirmar')
  const naoEncontrado = <EmptyState icon="calendar" title="Atendimento não encontrado" action={<ButtonLink to="/profissional" size="sm">Voltar à agenda</ButtonLink>} />

  async function mudarStatus(campos) {
    setEnviando(true)
    setAviso('')
    try {
      const atualizado = await alterarStatusAtendimento(id, campos)
      estado.definir({ ...estado.data, ...atualizado })
    } catch (error) {
      setAviso(mensagemErro(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Carregando estado={estado} naoEncontrado={naoEncontrado}>
      {(atendimento) => {
        const aberto = ['confirmado', 'pendente'].includes(atendimento.status)
        return (
          <>
            <PageTitle
              title="Detalhes do atendimento"
              description={`${dataComDiaSemana(atendimento.data)} • ${atendimento.horario_inicio}–${atendimento.horario_fim}`}
              action={<ButtonLink to="/profissional" className="w-full sm:w-[194px]">Voltar à agenda</ButtonLink>}
            />

            <div className="grid items-start gap-8 xl:grid-cols-[1fr_390px]">
              <div>
                <Card className="sm:!px-5">
                  <div className="flex items-center gap-4">
                    <Avatar nome={atendimento.cliente} size="lg" />
                    <div>
                      <p className="text-[18px] font-bold">{atendimento.cliente}</p>
                      {atendimento.telefone
                        ? <a href={`tel:${atendimento.telefone.replace(/\D/g, '')}`} className="mt-1 block text-[13px] text-muted hover:text-primary">{formatarTelefone(atendimento.telefone)}</a>
                        : <p className="mt-1 text-[13px] text-muted">Sem telefone</p>}
                    </div>
                  </div>
                  <div className="mt-6"><StatusBadge status={atendimento.status} /></div>
                  <dl className="mt-3">
                    <SummaryRow label="Serviço">{atendimento.servico}</SummaryRow>
                    <SummaryRow label="Profissional">{atendimento.profissional}</SummaryRow>
                    <SummaryRow label="Valor">{moeda(atendimento.valor)}</SummaryRow>
                  </dl>
                </Card>

                {aberto && podeMudarStatus ? (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {atendimento.status === 'pendente' || !atendimento.presenca_confirmada ? (
                      <Button className="w-full sm:w-[206px]" disabled={enviando} onClick={() => mudarStatus({ status: 'confirmado', presenca: true })}>
                        Confirmar presença
                      </Button>
                    ) : null}
                    <Button variant="outline" className="w-full sm:w-[232px]" disabled={enviando} onClick={() => mudarStatus({ status: 'concluido' })}>
                      Marcar como concluído
                    </Button>
                    {atendimento.status === 'confirmado' ? (
                      <Button variant="outline" className="w-full sm:w-[200px]" disabled={enviando} onClick={() => mudarStatus({ status: 'no_show' })}>
                        Não compareceu
                      </Button>
                    ) : null}
                    <Button variant="dangerSoft" className="w-full sm:w-[160px]" disabled={enviando} onClick={() => mudarStatus({ status: 'cancelado' })}>Cancelar</Button>
                  </div>
                ) : null}
                {aberto && !podeMudarStatus ? <p className="mt-3 text-[13px] text-muted">O administrador não liberou a alteração de status para profissionais.</p> : null}
                {atendimento.presenca_confirmada && aberto ? <p className="mt-3 text-[13px] font-semibold text-success" role="status">Presença confirmada.</p> : null}
                {aviso ? <Notice tone="danger" className="mt-3">{aviso}</Notice> : null}
              </div>

              <Card>
                <CardTitle>Histórico com o profissional</CardTitle>
                {atendimento.historico.length ? (
                  <ul className="mt-6 space-y-6 text-[12.5px] text-muted">
                    {atendimento.historico.map((h) => (
                      <li key={h.id}>{dataNumerica(h.data)} {h.servico} • {ROTULOS[h.status] ?? h.status}</li>
                    ))}
                  </ul>
                ) : <p className="mt-4 text-[12.5px] text-muted">Primeiro atendimento deste cliente com você.</p>}
              </Card>
            </div>

            <Card className="mt-9">
              <CardTitle>Observações técnicas — acesso restrito</CardTitle>
              <p className="mt-4 text-[13px] text-muted">
                {atendimento.observacoes || 'Nenhuma observação registrada.'} Dados exibidos apenas ao profissional autorizado.
              </p>
              {!atendimento.cliente_autorizou_observacoes ? (
                <Notice className="mt-4">O cliente ainda não autorizou o registro de observações técnicas no perfil dele.</Notice>
              ) : (
                <div className="mt-2 flex justify-end">
                  <Link to="/profissional/atendimentos/$id/observacoes" params={{ id: String(atendimento.id) }} className="inline-flex min-h-10 items-center rounded-lg border border-line px-9 text-[14px] font-semibold text-primary hover:bg-primary-light">
                    {atendimento.observacoes ? 'Editar notas' : 'Registrar notas'}
                  </Link>
                </div>
              )}
            </Card>
          </>
        )
      }}
    </Carregando>
  )
}
