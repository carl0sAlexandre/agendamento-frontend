import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const ETAPAS = ['Negócio', 'Funcionamento', 'Serviços', 'Equipe']
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [etapa, setEtapa] = useState(0)
  const [negocio, setNegocio] = useState({ nome: 'Barbearia Dom Vitor', categoria: 'Barbearia', telefone: '(64) 99999-0000', endereco: 'Rua 7, 118 — Centro', cidade: 'Acreúna — GO' })
  const alterar = (campo) => (event) => setNegocio({ ...negocio, [campo]: event.target.value })

  function avancar(event) {
    event.preventDefault()
    if (etapa < ETAPAS.length - 1) setEtapa(etapa + 1)
    else navigate({ to: '/admin' })
  }

  return (
    <>
      <PageTitle title="Configure seu negócio" description="Defina os dados básicos para disponibilizar sua agenda aos clientes." />
      <ol className="mb-9 flex flex-wrap gap-3 lg:gap-11">
        {ETAPAS.map((e, i) => (
          <li key={e}>
            <button
              type="button"
              onClick={() => i < etapa && setEtapa(i)}
              aria-current={i === etapa ? 'step' : undefined}
              className={`min-h-7 rounded-full px-5 py-1 text-[12.5px] font-bold ${i === etapa ? 'bg-primary text-white' : 'border border-line bg-white text-primary'} ${i < etapa ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {i + 1} {e}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-7 xl:grid-cols-[1fr_414px]">
        <Card className="sm:!px-5">
          <form onSubmit={avancar} className="space-y-4">
            {etapa === 0 ? (
              <>
                <Field label="Nome do estabelecimento" value={negocio.nome} onChange={alterar('nome')} required />
                <Field label="Categoria" as="select" value={negocio.categoria} onChange={alterar('categoria')}>
                  {['Barbearia', 'Salão de beleza', 'Clínica de estética', 'Oficina', 'Pet shop', 'Outro'].map((c) => <option key={c}>{c}</option>)}
                </Field>
                <Field label="Telefone de contato" type="tel" value={negocio.telefone} onChange={alterar('telefone')} />
                <Field label="Endereço" value={negocio.endereco} onChange={alterar('endereco')} />
                <Field label="Cidade" value={negocio.cidade} onChange={alterar('cidade')} />
              </>
            ) : null}
            {etapa === 1 ? (
              <>
                <fieldset>
                  <legend className="mb-2 text-[13.5px] font-semibold">Dias de atendimento</legend>
                  <div className="flex flex-wrap gap-4">
                    {DIAS.map((d) => <Checkbox key={d} defaultChecked={d !== 'Dom'} className="!text-[14px] !text-ink">{d}</Checkbox>)}
                  </div>
                </fieldset>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Abertura" type="time" defaultValue="09:00" />
                  <Field label="Fechamento" type="time" defaultValue="19:00" />
                </div>
              </>
            ) : null}
            {etapa === 2 ? <p className="text-[14px] text-muted">Cadastre os serviços com valor e duração em <strong>Serviços</strong> depois de concluir. Os quatro serviços de exemplo já estão disponíveis.</p> : null}
            {etapa === 3 ? <p className="text-[14px] text-muted">Convide os profissionais em <strong>Profissionais</strong>. Cada um recebe acesso à própria agenda.</p> : null}
            <Button type="submit" block className="!mt-3">{etapa < ETAPAS.length - 1 ? 'Salvar e continuar' : 'Concluir configuração'}</Button>
          </form>
        </Card>

        <Card as="aside">
          <CardTitle>Como o negócio aparecerá</CardTitle>
          <div className="mt-6 h-28 rounded-xl bg-linear-to-br from-primary to-primary-mid" aria-hidden="true" />
          <div className="px-5">
            <p className="mt-4 text-[18px] font-bold">{negocio.nome || 'Nome do estabelecimento'}</p>
            <p className="mt-1 text-[12.5px] text-muted">{negocio.categoria} • {negocio.cidade}</p>
            <Badge tone="success" className="mt-6 px-5">Agenda pública</Badge>
          </div>
        </Card>
      </div>
    </>
  )
}
