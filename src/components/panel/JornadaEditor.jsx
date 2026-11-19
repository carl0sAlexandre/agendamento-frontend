import { Badge } from '../ui/Badge.jsx'
import { Checkbox, Field } from '../ui/Field.jsx'

export function JornadaEditor({ dias, onChange, editando }) {
  function alterar(valor, campo, novo) {
    onChange(dias.map((d) => (d.valor === valor ? { ...d, [campo]: novo } : d)))
  }

  return (
    <ul className="mt-2">
      {dias.map((d) => (
        <li key={d.valor} className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-line py-3">
          <p className="text-[15px] font-bold">{d.nome}</p>
          {editando ? (
            <div className="flex flex-wrap items-end gap-3">
              <Checkbox checked={d.ativo} onChange={(event) => alterar(d.valor, 'ativo', event.target.checked)} className="pb-3">Atende</Checkbox>
              {d.ativo ? (
                <>
                  <Field label="Início" type="time" value={d.inicio} onChange={(event) => alterar(d.valor, 'inicio', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                  <Field label="Fim" type="time" value={d.fim} onChange={(event) => alterar(d.valor, 'fim', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                </>
              ) : null}
            </div>
          ) : (
            <Badge tone={d.ativo ? 'primary' : 'warning'} className="w-[190px] justify-center">
              {d.ativo ? `${d.inicio}–${d.fim}` : 'Indisponível'}
            </Badge>
          )}
        </li>
      ))}
    </ul>
  )
}
