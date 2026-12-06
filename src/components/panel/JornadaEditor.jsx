import { Badge } from '../ui/Badge.jsx'
import { Checkbox, Field } from '../ui/Field.jsx'

/**
 * `funcionamento` (opcional): { abertura, fechamento, dias_funcionamento, funcionamento } do
 * estabelecimento. A jornada precisa caber nele; o servidor recusa o que ficar de fora.
 */
export function JornadaEditor({ dias, onChange, editando, funcionamento }) {
  function alterar(valor, campo, novo) {
    onChange(dias.map((d) => (d.valor === valor ? { ...d, [campo]: novo } : d)))
  }
  const fechado = (d) => Boolean(funcionamento) && !funcionamento.dias_funcionamento.includes(d.valor)

  return (
    <>
      {funcionamento ? (
        <p className="mt-2 text-[12.5px] text-muted">
          Funcionamento do estabelecimento: <strong className="text-ink">{funcionamento.funcionamento}</strong>. A jornada precisa ficar dentro desse horário.
        </p>
      ) : null}
      <ul className="mt-2">
        {dias.map((d) => (
          <li key={d.valor} className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-line py-3">
            <p className="text-[15px] font-bold">{d.nome}</p>
            {editando && fechado(d) && !d.ativo ? (
              <Badge tone="muted" className="w-[190px] justify-center">Estabelecimento fechado</Badge>
            ) : editando ? (
              <div className="flex flex-wrap items-end gap-3">
                <Checkbox checked={d.ativo} onChange={(event) => alterar(d.valor, 'ativo', event.target.checked)} className="pb-3">Atende</Checkbox>
                {d.ativo ? (
                  <>
                    <Field label="Início" type="time" min={funcionamento?.abertura} max={funcionamento?.fechamento} value={d.inicio} onChange={(event) => alterar(d.valor, 'inicio', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                    <Field label="Fim" type="time" min={funcionamento?.abertura} max={funcionamento?.fechamento} value={d.fim} onChange={(event) => alterar(d.valor, 'fim', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                  </>
                ) : null}
              </div>
            ) : (
              <Badge tone={d.ativo ? 'primary' : fechado(d) ? 'muted' : 'warning'} className="w-[190px] justify-center">
                {d.ativo ? `${d.inicio}–${d.fim}` : fechado(d) ? 'Estabelecimento fechado' : 'Indisponível'}
              </Badge>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
