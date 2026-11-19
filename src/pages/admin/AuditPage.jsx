import { useState } from 'react'
import { listarAuditoria } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { baixarCsv } from '../../lib/download.js'
import { dataNumerica } from '../../lib/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const PERIODOS = [
  { value: 'hoje', label: 'Hoje' },
  { value: '7dias', label: 'Últimos 7 dias' },
  { value: '30dias', label: 'Últimos 30 dias' },
]
const CATEGORIAS = ['Agenda', 'Autenticação', 'Usuários', 'Serviços', 'Configurações', 'Dados sensíveis', 'Privacidade']

function exportarCsv(linhas) {
  baixarCsv('auditoria.csv', [['Data', 'Hora', 'Usuário', 'Ação', 'Categoria', 'IP'], ...linhas.map((l) => [dataNumerica(l.data), l.hora, l.usuario, l.acao, l.categoria, l.ip_origem ?? ''])])
}

export default function AuditPage() {
  const [periodo, setPeriodo] = useState('hoje')
  const [tipo, setTipo] = useState('')
  const estado = useApi(`auditoria:${periodo}:${tipo}`, () => listarAuditoria({ periodo, categoria: tipo || undefined }))

  return (
    <>
      <PageTitle title="Auditoria de acesso" description="Histórico de ações administrativas para rastreabilidade." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Pills options={PERIODOS} value={periodo} onChange={setPeriodo} label="Período" />
        <label className="sr-only" htmlFor="tipo-acao">Tipo de ação</label>
        <select id="tipo-acao" value={tipo} onChange={(event) => setTipo(event.target.value)} className={`${inputClass} !w-auto !rounded-full !border-0 !bg-primary-light !py-1.5 text-[13px] font-bold !text-primary`}>
          <option value="">Tipo de ação</option>
          {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button variant="ghost" size="sm" className="sm:ml-auto" disabled={!estado.data?.length} onClick={() => exportarCsv(estado.data)}>Exportar registro</Button>
      </div>

      <Carregando estado={estado} label="Carregando registros...">
        {(lista) => (lista.length ? (
          <Card className="overflow-x-auto !px-4">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead className="bg-primary-light text-primary">
                <tr>
                  {['Quando', 'Usuário', 'Ação', 'Categoria'].map((h, i) => (
                    <th key={h} scope="col" className={`px-4 py-4 font-bold ${i === 0 ? 'rounded-l-lg' : ''} ${i === 3 ? 'rounded-r-lg' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lista.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-6 font-bold">{a.hora}{periodo !== 'hoje' ? <span className="block text-[11.5px] font-normal text-muted">{dataNumerica(a.data)}</span> : null}</td>
                    <td className="px-4 font-bold">{a.usuario}</td>
                    <td className="px-4">{a.acao}</td>
                    <td className="px-4 text-muted">{a.categoria}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ) : (
          <EmptyState title="Nenhum registro encontrado" description="Tente outro período ou tipo de ação." />
        ))}
      </Carregando>
      <p className="mt-6 rounded-lg bg-primary-light px-5 py-4 text-[12px] text-muted">
        Os registros são gerados pelo servidor a cada login, logout e operação sensível, e não podem ser editados.
      </p>
    </>
  )
}
