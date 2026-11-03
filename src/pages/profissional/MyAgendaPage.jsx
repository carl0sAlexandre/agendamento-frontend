import { Link } from '@tanstack/react-router'
import { DATA_AGENDA } from '../../data/mock.js'
import { useStore } from '../../data/store.js'
import { dataComDiaSemana } from '../../lib/format.js'
import { PROFISSIONAL_DEMO } from '../../components/panel/demo.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

export function AtendimentoLista({ itens, vazio }) {
  if (!itens.length) {
    return <EmptyState icon="calendar" title={vazio.titulo} description={vazio.descricao} />
  }
  return (
    <ul className="space-y-3">
      {itens.map((a) => (
        <li key={a.id}>
          <Link to="/profissional/atendimentos/$id" params={{ id: String(a.id) }} className="block rounded-2xl focus-visible:outline-offset-4">
            <Card as="article" className="flex flex-wrap items-center gap-x-6 gap-y-2 !py-4 transition-colors hover:border-primary-line">
              <p className="w-28 text-[15px] font-bold text-primary">{a.horario_inicio}–{a.horario_fim}</p>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold">{a.cliente}</p>
                <p className="text-[13px] text-muted">{a.servico}</p>
              </div>
              <StatusBadge status={a.status} />
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function MyAgendaPage() {
  const agenda = useStore((state) => state.agendaEquipe).filter((a) => a.profissional === PROFISSIONAL_DEMO)
  const ativos = agenda.filter((a) => a.status !== 'cancelado')
  const proximo = ativos.find((a) => ['confirmado', 'pendente'].includes(a.status))

  return (
    <>
      <PageTitle title="Minha agenda" description={`${dataComDiaSemana(DATA_AGENDA)} • ${ativos.length} atendimentos`} />
      {proximo ? (
        <Card className="mb-6 !border-0 bg-linear-to-br from-primary to-primary-mid text-white">
          <p className="text-[12.5px] font-bold tracking-wide text-[#c7dbdf] uppercase">Próximo atendimento</p>
          <p className="mt-2 text-[22px] font-bold">{proximo.horario_inicio} • {proximo.cliente}</p>
          <p className="mt-1 text-[14px] text-white/85">{proximo.servico}</p>
          <Link to="/profissional/atendimentos/$id" params={{ id: String(proximo.id) }} className="mt-4 inline-block text-[14px] font-bold text-accent hover:underline">
            Ver detalhes →
          </Link>
        </Card>
      ) : null}
      <AtendimentoLista itens={agenda} vazio={{ titulo: 'Nenhum agendamento hoje', descricao: 'Quando houver reservas, elas aparecerão aqui.' }} />
    </>
  )
}
