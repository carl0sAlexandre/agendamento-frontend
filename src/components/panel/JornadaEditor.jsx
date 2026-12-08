import { Badge } from '../ui/Badge.jsx'
import { Checkbox, Field } from '../ui/Field.jsx'

const CAMPOS_HORARIO = ['inicio', 'fim', 'pausa', 'pausaInicio', 'pausaFim']

/**
 * `funcionamento` (opcional): { abertura, fechamento, dias_funcionamento, funcionamento } do
 * estabelecimento. A jornada precisa caber nele; o servidor recusa o que ficar de fora.
 * A pausa (ex.: almoço) divide o dia em dois turnos e vale toda semana.
 */
export function JornadaEditor({ dias, onChange, editando, funcionamento }) {
  function alterar(valor, campo, novo) {
    onChange(dias.map((d) => (d.valor === valor ? { ...d, [campo]: novo } : d)))
  }
  const fechado = (d) => Boolean(funcionamento) && !funcionamento.dias_funcionamento.includes(d.valor)
  const ativos = dias.filter((d) => d.ativo)
  const modelo = ativos[0]

  function repetirEmTodos() {
    const horario = Object.fromEntries(CAMPOS_HORARIO.map((c) => [c, modelo[c]]))
    onChange(dias.map((d) => (d.ativo ? { ...d, ...horario } : d)))
  }

  const limites = { min: funcionamento?.abertura, max: funcionamento?.fechamento }
  const campo = 'w-28 [&_label]:text-[12px]'

  return (
    <>
      {funcionamento ? (
        <p className="mt-2 text-[12.5px] text-muted">
          Funcionamento do estabelecimento: <strong className="text-ink">{funcionamento.funcionamento}</strong>. A jornada precisa ficar dentro desse horário.
        </p>
      ) : null}
      {editando && ativos.length > 1 ? (
        <button type="button" onClick={repetirEmTodos} className="mt-3 cursor-pointer text-left text-[13px] font-bold text-primary hover:underline">
          Repetir o horário de {modelo.nome.toLowerCase()} (com a pausa) em todos os dias que atende
        </button>
      ) : null}
      <ul className="mt-2">
        {dias.map((d) => (
          <li key={d.valor} className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-line py-3">
            <p className="text-[15px] font-bold">{d.nome}</p>
            {editando && fechado(d) && !d.ativo ? (
              <Badge tone="muted" className="w-[190px] justify-center">Estabelecimento fechado</Badge>
            ) : editando ? (
              <div className="flex flex-col items-end gap-2">
                <div className="flex flex-wrap items-end gap-3">
                  <Checkbox checked={d.ativo} onChange={(event) => alterar(d.valor, 'ativo', event.target.checked)} className="pb-3">Atende</Checkbox>
                  {d.ativo ? (
                    <>
                      <Field label="Início" type="time" {...limites} value={d.inicio} onChange={(event) => alterar(d.valor, 'inicio', event.target.value)} className={campo} />
                      <Field label="Fim" type="time" {...limites} value={d.fim} onChange={(event) => alterar(d.valor, 'fim', event.target.value)} className={campo} />
                    </>
                  ) : null}
                </div>
                {d.ativo ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <Checkbox checked={d.pausa} onChange={(event) => alterar(d.valor, 'pausa', event.target.checked)} className="pb-3">Pausa (almoço)</Checkbox>
                    {d.pausa ? (
                      <>
                        <Field label="Sai às" type="time" min={d.inicio} max={d.fim} value={d.pausaInicio} onChange={(event) => alterar(d.valor, 'pausaInicio', event.target.value)} className={campo} />
                        <Field label="Volta às" type="time" min={d.inicio} max={d.fim} value={d.pausaFim} onChange={(event) => alterar(d.valor, 'pausaFim', event.target.value)} className={campo} />
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col items-end gap-1">
                <Badge tone={d.ativo ? 'primary' : fechado(d) ? 'muted' : 'warning'} className="w-[190px] justify-center">
                  {d.ativo ? `${d.inicio}–${d.fim}` : fechado(d) ? 'Estabelecimento fechado' : 'Indisponível'}
                </Badge>
                {d.ativo && d.pausa ? <span className="text-[12px] text-muted">Pausa {d.pausaInicio}–{d.pausaFim}</span> : null}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
