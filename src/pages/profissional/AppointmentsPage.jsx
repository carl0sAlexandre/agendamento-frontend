import { useState } from 'react'
import { buscarResumoAtendimentos, listarAtendimentos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { moeda } from '../../lib/format.js'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Carregando } from '../../components/ui/States.jsx'
import { AtendimentoLista } from './MyAgendaPage.jsx'

const FILTROS = [
  { value: 'abertos', label: 'Em aberto', status: 'confirmado,pendente' },
  { value: 'concluidos', label: 'Concluídos', status: 'concluido' },
  { value: 'cancelados', label: 'Cancelados', status: 'cancelado,no_show' },
]

export function AppointmentsPage() {
  const [filtro, setFiltro] = useState('abertos')
  const atual = FILTROS.find((f) => f.value === filtro)
  const estado = useApi(`atendimentos:${filtro}`, () => listarAtendimentos({ status: atual.status }))

  return (
    <>
      <PageTitle title="Atendimentos" description="Confirme presenças e registre a conclusão dos atendimentos." />
      <Pills options={FILTROS} value={filtro} onChange={setFiltro} label="Filtrar atendimentos" className="mb-6" />
      <Carregando estado={estado} label="Carregando atendimentos...">
        {(itens) => <AtendimentoLista itens={itens} mostrarData vazio={{ titulo: 'Nenhum atendimento aqui', descricao: 'Tente outro filtro.' }} />}
      </Carregando>
    </>
  )
}

export function HistoryPage() {
  const lista = useApi('historico', () => listarAtendimentos({ status: 'concluido,cancelado,no_show' }))
  const resumo = useApi('historico-resumo', () => buscarResumoAtendimentos())
  const r = resumo.data
  const encerrados = r ? r.concluidos + r.cancelados + r.no_show : null

  return (
    <>
      <PageTitle
        title="Histórico"
        description={r ? `${encerrados} atendimentos encerrados • ${moeda(r.faturado)} em serviços concluídos` : 'Carregando resumo...'}
      />
      <Carregando estado={lista} label="Carregando histórico...">
        {(itens) => (
          <AtendimentoLista
            itens={[...itens].reverse()}
            mostrarData
            vazio={{ titulo: 'Nenhum atendimento encerrado', descricao: 'Os atendimentos concluídos ou cancelados aparecerão aqui.' }}
          />
        )}
      </Carregando>
    </>
  )
}
