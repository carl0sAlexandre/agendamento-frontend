import { Link } from '@tanstack/react-router'
import { DATA_AGENDA } from '../../data/mock.js'
import { useStore } from '../../data/store.js'
import { dataComDiaSemana, moeda } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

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
  const agenda = useStore((state) => state.agendaEquipe)
  const ativos = agenda.filter((a) => a.status !== 'cancelado')
  const concluidos = agenda.filter((a) => a.status === 'concluido')
  const previsto = ativos.reduce((total, a) => total + a.valor, 0)
  const realizado = concluidos.reduce((total, a) => total + a.valor, 0)
  const pendentes = agenda.filter((a) => a.status === 'pendente').length
  const porProfissional = Object.entries(Object.groupBy(ativos, (a) => a.profissional))

  return (
    <>
      <PageTitle
        title="Painel do dia"
        description={dataComDiaSemana(DATA_AGENDA)}
        action={<ButtonLink to="/admin/agendamentos/novo" className="w-full sm:w-[194px]">+ Novo agendamento</ButtonLink>}
      />

      <section aria-label="Indicadores do dia" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Agendamentos hoje" value={ativos.length} detail={`${concluidos.length} concluídos`} />
        <StatCard label="Faturamento estimado" value={moeda(previsto)} detail={`${moeda(realizado)} já realizado`} />
        <StatCard label="Pendentes" value={pendentes} detail="Aguardando confirmação" />
        <StatCard label="Profissionais em atendimento" value={porProfissional.length} />
      </section>

      <div className="mt-8 grid items-start gap-7 xl:grid-cols-[1fr_360px]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Agenda do dia</CardTitle>
            <Link to="/admin/agendamentos" className="text-[13px] font-bold text-primary hover:underline">Ver todos</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {agenda.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3">
                <span className="w-14 text-[14px] font-bold">{a.horario_inicio}</span>
                <span className="min-w-0 flex-1 text-[13.5px]">{a.cliente} <span className="text-muted">• {a.servico} • {a.profissional}</span></span>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>Produtividade por profissional</CardTitle>
          <ul className="mt-5 space-y-5">
            {porProfissional.map(([nome, itens]) => (
              <li key={nome}>
                <div className="flex justify-between text-[13.5px]">
                  <span className="font-bold">{nome}</span>
                  <span className="text-muted">{itens.length} atendimentos</span>
                </div>
                <p className="mt-1 text-[12.5px] text-muted">{moeda(itens.reduce((t, a) => t + a.valor, 0))} estimados</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[12px] text-muted">Valores estimados a partir dos serviços agendados; não há processamento de pagamentos.</p>
        </Card>
      </div>
    </>
  )
}
