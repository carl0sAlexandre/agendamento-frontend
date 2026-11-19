import { useState } from 'react'
import { buscarRelatorio, listarProfissionais } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { baixarCsv } from '../../lib/download.js'
import { dataNumerica, moeda } from '../../lib/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'
import { StatCard } from './DashboardPage.jsx'

const variacao = (v) => (v === null || v === undefined ? 'Sem período anterior para comparar' : `${v >= 0 ? '+' : ''}${v}% no período`)

function indicadores(r) {
  const i = r.indicadores
  return [
    { rotulo: 'Faturamento estimado', valor: moeda(i.faturamento_estimado.valor), variacao: variacao(i.faturamento_estimado.variacao_percentual) },
    { rotulo: 'Atendimentos', valor: String(i.atendimentos.valor), variacao: variacao(i.atendimentos.variacao_percentual) },
    { rotulo: 'Ticket médio', valor: moeda(i.ticket_medio.valor), variacao: variacao(i.ticket_medio.variacao_percentual) },
    { rotulo: 'Cancelamentos', valor: String(i.cancelamentos.valor).padStart(2, '0'), variacao: `${i.cancelamentos.percentual_dos_horarios}% dos horários` },
  ]
}

function exportarCsv(r) {
  baixarCsv('relatorio.csv', [
    ['Período', `${dataNumerica(r.periodo.de)} a ${dataNumerica(r.periodo.ate)}`],
    [],
    ['Indicador', 'Valor'],
    ...indicadores(r).map((i) => [i.rotulo, i.valor]),
    [],
    ['Dia', 'Agendamentos'],
    ...r.por_dia_semana.map((d) => [d.dia, d.total]),
    [],
    ['Serviço', 'Agendamentos', '%'],
    ...r.mais_procurados.map((s) => [s.servico, s.total, s.percentual]),
  ])
}

export default function ReportsPage() {
  const [periodo, setPeriodo] = useState('mes')
  const [profissional, setProfissional] = useState('')
  const estado = useApi(`relatorio:${periodo}:${profissional}`, () => buscarRelatorio({ periodo, prestador_id: profissional || undefined }))
  const equipe = useApi('equipe', listarProfissionais)

  return (
    <>
      <PageTitle
        title="Relatórios e desempenho"
        description={estado.data ? `Indicadores estimados • ${dataNumerica(estado.data.periodo.de)} a ${dataNumerica(estado.data.periodo.ate)}` : 'Indicadores estimados'}
        action={<Button className="w-full sm:w-[194px]" disabled={!estado.data} onClick={() => exportarCsv(estado.data)}>Exportar relatório</Button>}
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="filtro-periodo">Período</label>
        <select id="filtro-periodo" value={periodo} onChange={(event) => setPeriodo(event.target.value)} className={`${inputClass} !w-auto !rounded-full !border-primary !bg-primary !py-2 text-[13px] font-bold !text-white`}>
          <option value="mes">Este mês</option>
          <option value="semana">Esta semana</option>
        </select>
        <label className="sr-only" htmlFor="filtro-profissional">Profissional</label>
        <select id="filtro-profissional" value={profissional} onChange={(event) => setProfissional(event.target.value)} className={`${inputClass} !w-auto !rounded-full !py-2 text-[13px] font-bold !text-primary`}>
          <option value="">Todos os profissionais</option>
          {(equipe.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
        </select>
      </div>

      <Carregando estado={estado} label="Calculando indicadores...">
        {(r) => {
          const maior = Math.max(1, ...r.por_dia_semana.map((d) => d.total))
          const destaque = Math.max(...r.por_dia_semana.map((d) => d.total))
          return (
            <>
              <section aria-label="Indicadores" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {indicadores(r).map((i) => <StatCard key={i.rotulo} label={i.rotulo} value={i.valor} detail={i.variacao} />)}
              </section>

              <div className="mt-8 grid items-start gap-6 xl:grid-cols-[1fr_366px]">
                <Card>
                  <CardTitle>Agendamentos por dia da semana</CardTitle>
                  <div className="mt-6 flex h-60 items-end gap-2 sm:gap-4" role="img" aria-label={r.por_dia_semana.map((d) => `${d.dia}: ${d.total}`).join(', ')}>
                    {r.por_dia_semana.map((d) => (
                      <div key={d.dia} className="flex h-full flex-1 flex-col justify-end text-center">
                        <div className={`rounded-t ${d.total && d.total === destaque ? 'bg-accent' : 'bg-primary'}`} style={{ height: `${(d.total / maior) * 100}%` }} title={`${d.dia}: ${d.total}`} />
                        <span className="mt-2 text-[11px] text-muted" aria-hidden="true">{d.dia[0]}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11.5px] text-muted">Valores estimados, sem processamento de pagamentos.</p>
                </Card>

                <Card>
                  <CardTitle>Serviços mais procurados</CardTitle>
                  {r.mais_procurados.length ? (
                    <ul className="mt-6 space-y-6">
                      {r.mais_procurados.map((s) => (
                        <li key={s.servico_id}>
                          <div className="flex justify-between text-[13px] font-bold">
                            <span>{s.servico}</span>
                            <span className="text-primary">{s.percentual}%</span>
                          </div>
                          <div className="mt-2 h-2 rounded-full bg-primary-light">
                            <div className="h-2 rounded-full bg-primary" style={{ width: `${s.percentual}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-4 text-[13px] text-muted">Sem agendamentos no período.</p>}
                </Card>
              </div>
            </>
          )
        }}
      </Carregando>
    </>
  )
}
