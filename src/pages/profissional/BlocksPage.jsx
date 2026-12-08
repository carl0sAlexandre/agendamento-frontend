import { useState } from 'react'
import { criarBloqueio, listarBloqueios, removerBloqueio } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { dataExtenso, hoje, somarDias } from '../../lib/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { Carregando } from '../../components/ui/States.jsx'

const DIAS_MAXIMOS = 365

function horaAgora() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const TIPOS = [
  { value: 'dia', label: 'Dia inteiro' },
  { value: 'intervalo', label: 'Intervalo' },
]

function descrever(b) {
  const periodo = b.data_inicio === b.data_fim ? dataExtenso(b.data_inicio) : `${dataExtenso(b.data_inicio)} a ${dataExtenso(b.data_fim)}`
  return b.tipo === 'dia' ? periodo : `${periodo}, ${b.hora_inicio}–${b.hora_fim}`
}

export default function BlocksPage() {
  const estado = useApi('bloqueios', listarBloqueios)
  const [tipo, setTipo] = useState('dia')
  const [mensagem, setMensagem] = useState({ tom: 'danger', texto: '' })
  const [enviando, setEnviando] = useState(false)
  const [inicio, setInicio] = useState(hoje)
  const limite = somarDias(hoje(), DIAS_MAXIMOS)

  async function bloquear(event) {
    event.preventDefault()
    const formulario = event.currentTarget
    const form = new FormData(formulario)
    const dados = {
      tipo,
      data_inicio: form.get('inicio'),
      data_fim: form.get('fim'),
      hora_inicio: tipo === 'intervalo' ? form.get('horaInicio') : undefined,
      hora_fim: tipo === 'intervalo' ? form.get('horaFim') : undefined,
      motivo: form.get('motivo') || undefined,
    }
    const erro = dados.data_inicio < hoje() ? 'Não é possível bloquear datas que já passaram.'
      : dados.data_fim < dados.data_inicio ? 'A data final precisa ser igual ou depois da data inicial.'
        : dados.data_fim > limite ? `O bloqueio pode ir no máximo ${DIAS_MAXIMOS} dias à frente.`
          : tipo === 'intervalo' && dados.hora_fim <= dados.hora_inicio ? 'O fim do bloqueio precisa ser depois do início.'
            : tipo === 'intervalo' && dados.data_fim === hoje() && dados.hora_fim <= horaAgora() ? 'Esse horário de hoje já passou.'
              : ''
    if (erro) {
      setMensagem({ tom: 'danger', texto: erro })
      return
    }
    setEnviando(true)
    try {
      const criado = await criarBloqueio(dados)
      estado.recarregar()
      formulario.reset()
      setInicio(hoje())
      setMensagem(criado.agendamentos_afetados
        ? { tom: 'warning', texto: `Período bloqueado. Atenção: ${criado.agendamentos_afetados} agendamento(s) já marcado(s) neste período continuam ativos — combine com os clientes.` }
        : { tom: 'success', texto: 'Período bloqueado.' })
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error, 'Não foi possível bloquear.') })
    } finally {
      setEnviando(false)
    }
  }

  async function remover(id) {
    try {
      await removerBloqueio(id)
      estado.definir(estado.data.filter((b) => b.id !== id))
    } catch (error) {
      setMensagem({ tom: 'danger', texto: mensagemErro(error) })
    }
  }

  return (
    <>
      <PageTitle title="Bloquear horários" description="Evite que novos agendamentos sejam feitos em períodos indisponíveis." />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_484px]">
        <Card className="sm:!px-[18px]">
          <Pills options={TIPOS} value={tipo} onChange={setTipo} label="Tipo de bloqueio" variant="outline" className="[&_button]:min-w-24" />
          <form onSubmit={bloquear} className="mt-7 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="Data inicial" name="inicio" type="date" min={hoje()} max={limite} defaultValue={hoje()} onChange={(e) => setInicio(e.target.value)} required />
            <Field label="Data final" name="fim" type="date" min={inicio && inicio > hoje() ? inicio : hoje()} max={limite} defaultValue={hoje()} required />
            {tipo === 'intervalo' ? (
              <>
                <Field label="Início" name="horaInicio" type="time" defaultValue="12:00" required />
                <Field label="Fim" name="horaFim" type="time" defaultValue="13:00" required />
              </>
            ) : null}
            <Field label="Motivo (opcional)" name="motivo" placeholder="Ex.: curso, consulta" maxLength={LIMITES.motivo} className="sm:col-span-2" />
            {mensagem.texto ? <Notice tone={mensagem.tom} className="sm:col-span-2">{mensagem.texto}</Notice> : null}
            <Button type="submit" block className="mt-4 sm:col-span-2" disabled={enviando}>{enviando ? 'Bloqueando...' : 'Bloquear período'}</Button>
          </form>
        </Card>

        <section aria-labelledby="bloqueios-ativos">
          <h2 id="bloqueios-ativos" className="mb-6 text-[19px] font-bold">Bloqueios ativos</h2>
          <Carregando estado={estado} rows={2}>
            {(bloqueios) => (bloqueios.length ? (
              <ul className="space-y-3.5">
                {bloqueios.map((b) => (
                  <li key={b.id}>
                    <Card as="article" className="relative !px-4 !py-5">
                      <p className="pr-8 text-[13.5px] font-bold">{descrever(b)}</p>
                      <p className="mt-2 text-[11.5px] text-muted">{b.motivo || 'Indisponível'} • {b.tipo === 'dia' ? 'dia inteiro' : 'intervalo'}</p>
                      <button
                        type="button"
                        onClick={() => remover(b.id)}
                        aria-label={`Remover bloqueio: ${descrever(b)}`}
                        className="absolute right-2 bottom-2 grid size-9 cursor-pointer place-items-center rounded-lg text-danger hover:bg-danger-light"
                      >
                        <Icon name="x" className="size-4" />
                      </button>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[13.5px] text-muted">Nenhum bloqueio ativo.</p>)}
          </Carregando>
        </section>
      </div>
    </>
  )
}
