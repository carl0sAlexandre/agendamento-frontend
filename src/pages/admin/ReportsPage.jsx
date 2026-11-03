import { useState } from 'react'
import { profissionais, relatorio } from '../../data/mock.js'
import { baixarCsv } from '../../lib/download.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { StatCard } from './DashboardPage.jsx'

const NOMES_DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

function exportarCsv() {
  baixarCsv('relatorio.csv', [
    ['Indicador', 'Valor'],
    ...relatorio.indicadores.map((i) => [i.rotulo, i.valor]),
    [],
    ['Dia', 'Agendamentos'],
    ...relatorio.porDia.map((d, i) => [NOMES_DIAS[i], d.total]),
  ])
}

export default function ReportsPage() {
  const [periodo, setPeriodo] = useState('mes')
  const maior = Math.max(...relatorio.porDia.map((d) => d.total))

  return (
    <>
      <PageTitle
        title="Relatórios e desempenho"
        description={`Indicadores estimados • ${relatorio.periodo}`}
        action={<Button className="w-full sm:w-[194px]" onClick={exportarCsv}>Exportar relatório</Button>}
      />

      <form className="mb-6 flex flex-wrap gap-3" onSubmit={(event) => event.preventDefault()}>
        <label className="sr-only" htmlFor="filtro-periodo">Período</label>
        <select id="filtro-periodo" value={periodo} onChange={(event) => setPeriodo(event.target.value)} className={`${inputClass} !w-auto !rounded-full !border-primary !bg-primary !py-2 text-[13px] font-bold !text-white`}>
          <option value="mes">Este mês</option>
          <option value="semana">Esta semana</option>
        </select>
        <label className="sr-only" htmlFor="filtro-profissional">Profissional</label>
        <select id="filtro-profissional" className={`${inputClass} !w-auto !rounded-full !py-2 text-[13px] font-bold !text-primary`}>
          <option>Todos os profissionais</option>
          {profissionais.map((p) => <option key={p.id}>{p.nome}</option>)}
        </select>
        <Button type="submit" variant="outline" size="sm" className="!rounded-full">Aplicar filtros</Button>
      </form>

      <section aria-label="Indicadores" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {relatorio.indicadores.map((i) => <StatCard key={i.rotulo} label={i.rotulo} value={i.valor} detail={i.variacao} />)}
      </section>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[1fr_366px]">
        <Card>
          <CardTitle>Agendamentos por dia</CardTitle>
          <div className="mt-6 flex h-60 items-end gap-2 sm:gap-4" role="img" aria-label={relatorio.porDia.map((d, i) => `${NOMES_DIAS[i]}: ${d.total}`).join(', ')}>
            {relatorio.porDia.map((d, i) => (
              <div key={NOMES_DIAS[i]} className="flex h-full flex-1 flex-col justify-end text-center">
                <div className={`rounded-t ${d.destaque ? 'bg-accent' : 'bg-primary'}`} style={{ height: `${(d.total / maior) * 100}%` }} title={`${NOMES_DIAS[i]}: ${d.total}`} />
                <span className="mt-2 text-[11px] text-muted" aria-hidden="true">{d.dia}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] text-muted">Valores estimados, sem processamento de pagamentos.</p>
        </Card>

        <Card>
          <CardTitle>Serviços mais procurados</CardTitle>
          <ul className="mt-6 space-y-6">
            {relatorio.maisProcurados.map((s) => (
              <li key={s.servico}>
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
        </Card>
      </div>
    </>
  )
}
