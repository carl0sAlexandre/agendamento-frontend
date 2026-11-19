import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { listarAgendamentos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { useDebounced } from '../../lib/useDebounced.js'
import { dataNumerica, hoje, somarDias } from '../../lib/format.js'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const FILTROS = [
  { value: 'todos', label: 'Todos' },
  { value: 'hoje', label: 'Hoje' },
  { value: 'pendentes', label: 'Pendentes' },
]

/** "Todos" mostra dos últimos 30 dias em diante, para a lista não crescer sem limite */
function parametros(filtro, busca) {
  const base = { busca: busca || undefined }
  if (filtro === 'hoje') return { ...base, data: hoje() }
  if (filtro === 'pendentes') return { ...base, status: 'pendente' }
  return { ...base, de: somarDias(hoje(), -30) }
}

export default function ManageAppointmentsPage() {
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')
  const termo = useDebounced(busca.trim())
  const estado = useApi(`agendamentos:${filtro}:${termo}`, () => listarAgendamentos(parametros(filtro, termo)))
  const limpar = () => { setBusca(''); setFiltro('todos') }
  const dataHoje = hoje()

  return (
    <>
      <PageTitle title="Gerenciar agendamentos" description="Consulte, altere e cancele os horários da equipe." />

      <Card className="mb-6 flex flex-wrap items-end gap-4 !px-4 !py-5">
        <div className="min-w-0 flex-1 basis-80">
          <label htmlFor="busca-agendamentos" className="mb-2 flex items-center gap-1.5 text-[14px] text-muted">
            <Icon name="search" className="size-4" /> Buscar cliente, serviço ou profissional
          </label>
          <input id="busca-agendamentos" type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Pesquisar agendamentos" className={`${inputClass} !border-0 !bg-surface !py-2.5 text-[13.5px]`} />
        </div>
        <Pills options={FILTROS} value={filtro} onChange={setFiltro} label="Filtrar" className="gap-4 [&_button]:min-w-[92px]" />
        <ButtonLink to="/admin/agendamentos/novo" className="w-full sm:ml-auto sm:w-[187px] sm:self-start">+ Novo agendamento</ButtonLink>
      </Card>

      <Carregando estado={estado} label="Carregando agendamentos...">
        {(lista) => (lista.length ? (
          <Card className="!p-0 sm:!px-5 sm:!py-5">
            <table className="hidden w-full text-left text-[13.5px] md:table">
              <thead className="bg-primary-light text-primary">
                <tr>
                  {['Horário', 'Cliente', 'Serviço', 'Profissional', 'Status', 'Ações'].map((h, i) => (
                    <th key={h} scope="col" className={`px-4 py-4 font-bold ${i === 0 ? 'rounded-l-lg' : ''} ${i === 5 ? 'rounded-r-lg' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lista.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-5 font-bold">{a.horario_inicio}{a.data !== dataHoje ? <span className="block text-[11.5px] font-normal text-muted">{dataNumerica(a.data)}</span> : null}</td>
                    <td className="px-4">{a.cliente}</td>
                    <td className="px-4">{a.servico}</td>
                    <td className="px-4">{a.profissional}</td>
                    <td className="px-4"><StatusBadge status={a.status} /></td>
                    <td className="px-4">
                      <Link to="/admin/agendamentos/$id" params={{ id: String(a.id) }} className="font-bold text-primary hover:underline" aria-label={`Editar agendamento de ${a.cliente} às ${a.horario_inicio}`}>
                        Editar ›
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-line md:hidden">
              {lista.map((a) => (
                <li key={a.id} className="flex items-start gap-3 px-4 py-4">
                  <span className="rounded-full bg-primary px-3 py-1 text-[12.5px] font-bold text-white">{a.horario_inicio}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold">{a.cliente}</p>
                    <p className="text-[12.5px] text-muted">{a.data !== dataHoje ? `${dataNumerica(a.data)} • ` : ''}{a.servico} • {a.profissional}</p>
                    <div className="mt-2"><StatusBadge status={a.status} /></div>
                  </div>
                  <Link to="/admin/agendamentos/$id" params={{ id: String(a.id) }} className="self-end text-[13px] font-bold text-primary">Editar ›</Link>
                </li>
              ))}
            </ul>
            <p className="px-4 pb-4 text-[12px] text-muted sm:px-1.5 sm:pb-0 md:pt-3">
              {lista.length} agendamentos{filtro === 'todos' ? ' · desde ' + dataNumerica(somarDias(dataHoje, -30)) : ''}
            </p>
          </Card>
        ) : (
          <EmptyState title="Nenhum resultado encontrado" description="Tente alterar os filtros ou a busca." action={<Button variant="outline" size="sm" onClick={limpar}>Limpar filtros</Button>} />
        ))}
      </Carregando>
    </>
  )
}
