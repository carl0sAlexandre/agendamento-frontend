import { useState } from 'react'
import { auditoria } from '../../data/mock.js'
import { baixarCsv } from '../../lib/download.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const PERIODOS = [
  { value: 'hoje', label: 'Hoje' },
  { value: '7dias', label: 'Últimos 7 dias' },
]

function exportarCsv(linhas) {
  baixarCsv('auditoria.csv', [['Hora', 'Usuário', 'Ação', 'Categoria'], ...linhas.map((l) => [l.hora, l.usuario, l.acao, l.categoria])])
}

export default function AuditPage() {
  const [periodo, setPeriodo] = useState('hoje')
  const [tipo, setTipo] = useState('')
  const lista = auditoria.filter((a) => !tipo || a.categoria.startsWith(tipo))

  return (
    <>
      <PageTitle title="Auditoria de acesso" description="Histórico de ações administrativas para rastreabilidade." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Pills options={PERIODOS} value={periodo} onChange={setPeriodo} label="Período" />
        <label className="sr-only" htmlFor="tipo-acao">Tipo de ação</label>
        <select id="tipo-acao" value={tipo} onChange={(event) => setTipo(event.target.value)} className={`${inputClass} !w-auto !rounded-full !border-0 !bg-primary-light !py-1.5 text-[13px] font-bold !text-primary`}>
          <option value="">Tipo de ação</option>
          <option value="Agenda">Agenda</option>
          <option value="Autenticação">Autenticação</option>
          <option value="Usuários">Usuários</option>
        </select>
        <Button variant="ghost" size="sm" className="sm:ml-auto" onClick={() => exportarCsv(lista)}>Exportar registro</Button>
      </div>

      {lista.length ? (
        <Card className="overflow-x-auto !px-4">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead className="bg-primary-light text-primary">
              <tr>
                {['Hora', 'Usuário', 'Ação', 'Categoria'].map((h, i) => (
                  <th key={h} scope="col" className={`px-4 py-4 font-bold ${i === 0 ? 'rounded-l-lg' : ''} ${i === 3 ? 'rounded-r-lg' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {lista.map((a) => (
                <tr key={`${a.hora}-${a.acao}`}>
                  <td className="px-4 py-6 font-bold">{a.hora}</td>
                  <td className="px-4 font-bold">{a.usuario}</td>
                  <td className="px-4">{a.acao}</td>
                  <td className="px-4 text-muted">{a.categoria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="Nenhum registro encontrado" description="Tente outro tipo de ação." />
      )}
      <p className="mt-6 rounded-lg bg-primary-light px-5 py-4 text-[12px] text-muted">
        Os registros são gerados pelo servidor a cada login, logout e operação sensível, e não podem ser editados.
      </p>
    </>
  )
}
