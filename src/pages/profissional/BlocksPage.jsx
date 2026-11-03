import { useState } from 'react'
import { adicionarBloqueio, removerBloqueio, useStore } from '../../data/store.js'
import { dataExtenso } from '../../lib/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Icon } from '../../components/ui/Icon.jsx'

const TIPOS = [
  { value: 'dia', label: 'Dia inteiro' },
  { value: 'intervalo', label: 'Intervalo' },
]

function descrever({ tipo, inicio, fim, horaInicio, horaFim }) {
  const periodo = inicio === fim ? dataExtenso(inicio) : `${dataExtenso(inicio)} a ${dataExtenso(fim)}`
  return tipo === 'dia' ? periodo : `${periodo}, ${horaInicio}–${horaFim}`
}

export default function BlocksPage() {
  const bloqueios = useStore((state) => state.bloqueios)
  const [tipo, setTipo] = useState('dia')
  const [erro, setErro] = useState('')

  function bloquear(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const dados = {
      tipo,
      inicio: form.get('inicio'),
      fim: form.get('fim'),
      horaInicio: form.get('horaInicio'),
      horaFim: form.get('horaFim'),
    }
    if (dados.fim < dados.inicio || (tipo === 'intervalo' && dados.horaFim <= dados.horaInicio)) {
      setErro('O fim do bloqueio precisa ser depois do início.')
      return
    }
    adicionarBloqueio({ titulo: descrever(dados), motivo: `${form.get('motivo') || 'Indisponível'} • ${tipo === 'dia' ? 'dia inteiro' : 'intervalo'}` })
    setErro('')
    event.currentTarget.reset()
  }

  return (
    <>
      <PageTitle title="Bloquear horários" description="Evite que novos agendamentos sejam feitos em períodos indisponíveis." />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_484px]">
        <Card className="sm:!px-[18px]">
          <Pills options={TIPOS} value={tipo} onChange={setTipo} label="Tipo de bloqueio" variant="outline" className="[&_button]:min-w-24" />
          <form onSubmit={bloquear} className="mt-7 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="Data inicial" name="inicio" type="date" defaultValue="2026-10-24" required />
            <Field label="Data final" name="fim" type="date" defaultValue="2026-10-26" required />
            {tipo === 'intervalo' ? (
              <>
                <Field label="Início" name="horaInicio" type="time" defaultValue="09:00" required />
                <Field label="Fim" name="horaFim" type="time" defaultValue="18:00" required />
              </>
            ) : null}
            <Field label="Motivo (opcional)" name="motivo" placeholder="Ex.: curso, consulta" className="sm:col-span-2" />
            {erro ? <Notice tone="danger" className="sm:col-span-2">{erro}</Notice> : null}
            <Button type="submit" block className="mt-4 sm:col-span-2">Bloquear período</Button>
          </form>
        </Card>

        <section aria-labelledby="bloqueios-ativos">
          <h2 id="bloqueios-ativos" className="mb-6 text-[19px] font-bold">Bloqueios ativos</h2>
          {bloqueios.length ? (
            <ul className="space-y-3.5">
              {bloqueios.map((b) => (
                <li key={b.id}>
                  <Card as="article" className="relative !px-4 !py-5">
                    <p className="pr-8 text-[13.5px] font-bold">{b.titulo}</p>
                    <p className="mt-2 text-[11.5px] text-muted">{b.motivo}</p>
                    <button
                      type="button"
                      onClick={() => removerBloqueio(b.id)}
                      aria-label={`Remover bloqueio: ${b.titulo}`}
                      className="absolute right-2 bottom-2 grid size-9 cursor-pointer place-items-center rounded-lg text-danger hover:bg-danger-light"
                    >
                      <Icon name="x" className="size-4" />
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13.5px] text-muted">Nenhum bloqueio ativo.</p>}
        </section>
      </div>
    </>
  )
}
