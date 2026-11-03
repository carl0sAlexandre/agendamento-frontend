import { useState } from 'react'
import { useStore } from '../../data/store.js'
import { PROFISSIONAL_DEMO } from '../../components/panel/demo.js'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { AtendimentoLista } from './MyAgendaPage.jsx'

const FILTROS = [
  { value: 'abertos', label: 'Em aberto', status: ['confirmado', 'pendente'] },
  { value: 'concluidos', label: 'Concluídos', status: ['concluido'] },
  { value: 'cancelados', label: 'Cancelados', status: ['cancelado', 'no_show'] },
]

export function AppointmentsPage() {
  const [filtro, setFiltro] = useState('abertos')
  const agenda = useStore((state) => state.agendaEquipe).filter((a) => a.profissional === PROFISSIONAL_DEMO)
  const atual = FILTROS.find((f) => f.value === filtro)

  return (
    <>
      <PageTitle title="Atendimentos" description="Confirme presenças e registre a conclusão dos atendimentos." />
      <Pills options={FILTROS} value={filtro} onChange={setFiltro} label="Filtrar atendimentos" className="mb-6" />
      <AtendimentoLista
        itens={agenda.filter((a) => atual.status.includes(a.status))}
        vazio={{ titulo: 'Nenhum atendimento aqui', descricao: 'Tente outro filtro.' }}
      />
    </>
  )
}

export function HistoryPage() {
  const agenda = useStore((state) => state.agendaEquipe).filter((a) => a.profissional === PROFISSIONAL_DEMO)
  const encerrados = agenda.filter((a) => ['concluido', 'cancelado', 'no_show'].includes(a.status))
  const faturado = encerrados.filter((a) => a.status === 'concluido').reduce((total, a) => total + a.valor, 0)

  return (
    <>
      <PageTitle title="Histórico" description={`${encerrados.length} atendimentos encerrados hoje • R$ ${faturado} em serviços concluídos`} />
      <AtendimentoLista itens={encerrados} vazio={{ titulo: 'Nenhum atendimento encerrado', descricao: 'Os atendimentos concluídos ou cancelados aparecerão aqui.' }} />
    </>
  )
}
