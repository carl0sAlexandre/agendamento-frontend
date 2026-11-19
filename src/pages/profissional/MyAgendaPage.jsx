import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { listarAtendimentos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataComDiaSemana, hoje, somarDias } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

export function AtendimentoLista({ itens, vazio, mostrarData = false }) {
  if (!itens.length) {
    return <EmptyState icon="calendar" title={vazio.titulo} description={vazio.descricao} />
  }
  return (
    <ul className="space-y-3">
      {itens.map((a) => (
        <li key={a.id}>
          <Link to="/profissional/atendimentos/$id" params={{ id: String(a.id) }} className="block rounded-2xl focus-visible:outline-offset-4">
            <Card as="article" className="flex flex-wrap items-center gap-x-6 gap-y-2 !py-4 transition-colors hover:border-primary-line">
              <p className="w-28 text-[15px] font-bold text-primary">
                {a.horario_inicio}–{a.horario_fim}
                {mostrarData ? <span className="block text-[11.5px] font-normal text-muted">{a.data.split('-').reverse().slice(0, 2).join('/')}</span> : null}
              </p>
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
  const [data, setData] = useState(hoje)
  const estado = useApi(`agenda:${data}`, () => listarAtendimentos({ data }))
  const ehHoje = data === hoje()

  return (
    <Carregando estado={estado} label="Carregando sua agenda...">
      {(agenda) => {
        const ativos = agenda.filter((a) => !['cancelado', 'no_show'].includes(a.status))
        const proximo = ativos.find((a) => ['confirmado', 'pendente'].includes(a.status))
        return (
          <>
            <PageTitle
              title="Minha agenda"
              description={`${dataComDiaSemana(data)} • ${ativos.length} atendimentos`}
              action={(
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setData(somarDias(data, -1))} aria-label="Dia anterior">‹</Button>
                  <Button variant="outline" size="sm" onClick={() => setData(hoje())} disabled={ehHoje}>Hoje</Button>
                  <Button variant="outline" size="sm" onClick={() => setData(somarDias(data, 1))} aria-label="Próximo dia">›</Button>
                </div>
              )}
            />
            {proximo ? (
              <Card className="mb-6 !border-0 bg-linear-to-br from-primary to-primary-mid text-white">
                <p className="text-[12.5px] font-bold tracking-wide text-[#c7dbdf] uppercase">{ehHoje ? 'Próximo atendimento' : 'Primeiro atendimento do dia'}</p>
                <p className="mt-2 text-[22px] font-bold">{proximo.horario_inicio} • {proximo.cliente}</p>
                <p className="mt-1 text-[14px] text-white/85">{proximo.servico}</p>
                <Link to="/profissional/atendimentos/$id" params={{ id: String(proximo.id) }} className="mt-4 inline-block text-[14px] font-bold text-accent hover:underline">
                  Ver detalhes →
                </Link>
              </Card>
            ) : null}
            <AtendimentoLista itens={agenda} vazio={{ titulo: 'Nenhum agendamento neste dia', descricao: 'Quando houver reservas, elas aparecerão aqui.' }} />
          </>
        )
      }}
    </Carregando>
  )
}
