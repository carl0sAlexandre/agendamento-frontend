import { useState } from 'react'
import { buscarEscalaSemana, salvarEscalaProfissional } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { dataCurta, hoje, parseData, somarDias } from '../../lib/format.js'
import { diasParaJornadas, escalaParaDias, validarDias } from '../../lib/negocio.js'
import { JornadaEditor } from '../../components/panel/JornadaEditor.jsx'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

const NOMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

/** Linha da grade → escala semanal no formato da API (para abrir o editor) */
function escalaDaLinha(linha) {
  return linha.turnos.flatMap((t) => t.jornadas.map((j) => ({ dia_semana: parseData(t.data).getDay(), ...j })))
}

function EditarJornada({ linha, funcionamento, onSalvo, onCancelar }) {
  const [dias, setDias] = useState(() => escalaParaDias(escalaDaLinha(linha), funcionamento ? { inicio: funcionamento.abertura, fim: funcionamento.fechamento } : undefined))
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar() {
    const invalido = validarDias(dias)
    if (invalido) {
      setErro(invalido)
      return
    }
    setEnviando(true)
    setErro('')
    try {
      await salvarEscalaProfissional(linha.prestador_id, diasParaJornadas(dias))
      onSalvo(`Jornada de ${linha.profissional} atualizada.`)
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível salvar a jornada.'))
      setEnviando(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardTitle>Jornada semanal de {linha.profissional}</CardTitle>
      <JornadaEditor dias={dias} onChange={setDias} editando funcionamento={funcionamento} />
      {erro ? <Notice tone="danger" className="mt-4">{erro}</Notice> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={salvar} disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar jornada'}</Button>
        <Button variant="outline" onClick={onCancelar}>Cancelar</Button>
      </div>
    </Card>
  )
}

export default function SchedulePage() {
  const [semana, setSemana] = useState(hoje)
  const estado = useApi(`escala:${semana}`, () => buscarEscalaSemana({ semana }))
  const [editando, setEditando] = useState(null)
  const [mensagem, setMensagem] = useState('')

  return (
    <>
      <PageTitle title="Escala da equipe" description="Defina as jornadas e identifique conflitos de horário. Clique em um profissional para editar a jornada." />
      <p className="-mt-3 mb-4 min-h-5 text-[13px] text-success" role="status">{mensagem}</p>

      <Carregando estado={estado} label="Carregando escala...">
        {(escala) => (
          <>
            <div className="mb-8 flex flex-wrap items-center gap-4 lg:gap-20">
              <Button variant="outline" size="sm" className="!rounded-full" onClick={() => setSemana(somarDias(escala.semana_inicio, -7))}>‹ Semana anterior</Button>
              <Badge className="!bg-primary px-5 py-1.5 !text-white">{dataCurta(escala.semana_inicio)} – {dataCurta(escala.semana_fim)}</Badge>
              <Button variant="outline" size="sm" className="!rounded-full" onClick={() => setSemana(somarDias(escala.semana_inicio, 7))}>Próxima semana ›</Button>
            </div>

            {editando ? (
              <EditarJornada
                key={editando.prestador_id}
                linha={editando}
                funcionamento={escala.funcionamento}
                onCancelar={() => setEditando(null)}
                onSalvo={(texto) => { setEditando(null); setMensagem(texto); estado.recarregar() }}
              />
            ) : null}

            <Card className="overflow-x-auto !px-4">
              {escala.linhas.length ? (
                <table className="w-full min-w-[960px] text-left">
                  <caption className="sr-only">Escala semanal por profissional</caption>
                  <thead>
                    <tr className="border-b border-line text-[12.5px] text-muted">
                      <th scope="col" className="pb-6 font-bold">Profissional</th>
                      {escala.dias.map((d) => <th key={d} scope="col" className="pb-6 pl-2 font-bold">{NOMES[parseData(d).getDay()]} {d.slice(8)}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {escala.linhas.map((linha) => (
                      <tr key={linha.prestador_id}>
                        <th scope="row" className="py-5 pr-3 align-top">
                          <button type="button" onClick={() => { setEditando(linha); setMensagem('') }} className="flex cursor-pointer items-center gap-2 text-left text-[14px] font-bold hover:text-primary">
                            <Avatar nome={linha.profissional} size="sm" className="!size-9" />
                            {linha.profissional}
                          </button>
                        </th>
                        {linha.turnos.map((turno) => {
                          const diaTodo = turno.bloqueios.some((b) => b.tipo === 'dia')
                          return (
                            <td key={turno.data} className="py-5 pr-3.5">
                              <div className={`grid h-[66px] place-content-center rounded-lg text-center ${diaTodo ? 'bg-warning-light' : turno.jornadas.length ? 'bg-primary-light' : 'bg-[#eff2f4]'}`}>
                                {diaTodo ? <span className="text-[12px] font-bold text-warning">Bloqueado</span> : turno.jornadas.length ? (
                                  <>
                                    <span className="text-[12.5px] font-bold text-primary">{turno.jornadas[0].hora_inicio}</span>
                                    <span className="mt-1 text-[11.5px] text-muted">{turno.jornadas.at(-1).hora_fim}</span>
                                    {turno.bloqueios.length ? <span className="text-[10.5px] text-warning">com bloqueio</span> : turno.jornadas.length > 1 ? (
                                      <span className="text-[10.5px] text-muted" title={`Pausa ${turno.jornadas[0].hora_fim}–${turno.jornadas[1].hora_inicio}`}>pausa {turno.jornadas[0].hora_fim}</span>
                                    ) : null}
                                  </>
                                ) : <span className="text-[12px] text-muted">Folga</span>}
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="py-10 text-center text-[14px] text-muted">Nenhum profissional na equipe. Convide em Profissionais.</p>}
              <div className="border-t border-line pt-5">
                <Badge tone={escala.conflitos ? 'danger' : 'success'} className="px-6 py-1.5">{escala.conflitos} conflitos identificados</Badge>
                {escala.agendamentos_em_conflito.length ? (
                  <ul className="mt-4 space-y-1 text-[13px]">
                    {escala.agendamentos_em_conflito.map((c) => (
                      <li key={c.agendamento_id}>{dataCurta(c.data)} {c.horario_inicio} • {c.cliente} com {c.profissional} — {c.motivo}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Card>
          </>
        )}
      </Carregando>
    </>
  )
}
