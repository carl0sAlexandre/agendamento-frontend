import { Link } from '@tanstack/react-router'
import { buscarPainel } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataComDiaSemana, hoje, moeda } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

export function StatCard({ label, value, detail }) {
  return (
    <Card as="article" className="!px-3.5 !py-4">
      <p className="text-[12.5px] text-muted">{label}</p>
      <p className="mt-2 text-[24px] font-bold">{value}</p>
      {detail ? <p className="mt-2 text-[11px] text-success">{detail}</p> : null}
    </Card>
  )
}

export default function DashboardPage() {
  const data = hoje()
  const estado = useApi(`painel:${data}`, () => buscarPainel({ data }))

  return (
    <>
      <PageTitle
        title="Painel do dia"
        description={dataComDiaSemana(data)}
        action={<ButtonLink to="/admin/agendamentos/novo" className="w-full sm:w-[194px]">+ Novo agendamento</ButtonLink>}
      />

      <Carregando estado={estado} label="Carregando o painel...">
        {(painel) => {
          const i = painel.indicadores
          return (
            <>
              <section aria-label="Indicadores do dia" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Agendamentos hoje" value={i.agendamentos} detail={`${i.concluidos} concluídos`} />
                <StatCard label="Faturamento estimado" value={moeda(i.faturamento_estimado)} detail={`${moeda(i.faturamento_realizado)} já realizado`} />
                <StatCard label="Pendentes" value={i.pendentes} detail="Aguardando confirmação" />
                <StatCard label="Profissionais em atendimento" value={painel.produtividade.length} />
              </section>

              <div className="mt-8 grid items-start gap-7 xl:grid-cols-[1fr_360px]">
                <Card>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle>Agenda do dia</CardTitle>
                    <Link to="/admin/agendamentos" className="text-[13px] font-bold text-primary hover:underline">Ver todos</Link>
                  </div>
                  {painel.agenda.length ? (
                    <ul className="mt-4 divide-y divide-line">
                      {painel.agenda.map((a) => (
                        <li key={a.id}>
                          <Link to="/admin/agendamentos/$id" params={{ id: String(a.id) }} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3 hover:bg-surface">
                            <span className="w-14 text-[14px] font-bold">{a.horario_inicio}</span>
                            <span className="min-w-0 flex-1 text-[13.5px]">{a.cliente} <span className="text-muted">• {a.servico} • {a.profissional}</span></span>
                            <StatusBadge status={a.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-4 text-[13.5px] text-muted">Nenhum agendamento para hoje.</p>}
                </Card>

                <Card>
                  <CardTitle>Produtividade por profissional</CardTitle>
                  {painel.produtividade.length ? (
                    <ul className="mt-5 space-y-5">
                      {painel.produtividade.map((p) => (
                        <li key={p.prestador_id}>
                          <div className="flex justify-between text-[13.5px]">
                            <span className="font-bold">{p.profissional}</span>
                            <span className="text-muted">{p.atendimentos} atendimentos</span>
                          </div>
                          <p className="mt-1 text-[12.5px] text-muted">{moeda(p.faturamento_estimado)} estimados</p>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-4 text-[13px] text-muted">Sem atendimentos hoje.</p>}
                  <p className="mt-6 text-[12px] text-muted">Valores estimados a partir dos serviços agendados; não há processamento de pagamentos.</p>
                </Card>
              </div>
            </>
          )
        }}
      </Carregando>
    </>
  )
}
