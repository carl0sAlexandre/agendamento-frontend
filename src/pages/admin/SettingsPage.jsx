import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { estabelecimentos } from '../../data/mock.js'
import { ANTECEDENCIA_MINIMA_HORAS } from '../../lib/regras.js'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const REGRAS = [
  ['Antecedência de reserva', 'Até 1h antes'],
  ['Cancelamento gratuito', `Até ${ANTECEDENCIA_MINIMA_HORAS}h antes`],
  ['Confirmação de horário', 'Automática'],
  ['Período de funcionamento', 'Seg a sábado'],
]

export default function SettingsPage() {
  const local = estabelecimentos[0]
  const [mensagem, setMensagem] = useState('')

  function salvar(event) {
    event.preventDefault()
    setMensagem('Alterações prontas para envio. A gravação será habilitada com a API do estabelecimento.')
  }

  return (
    <>
      <PageTitle title="Configurações do estabelecimento" description="Personalize dados e horários de funcionamento." />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_408px]">
        <Card className="sm:!px-4">
          <form onSubmit={salvar} className="space-y-4">
            <Field label="Estabelecimento" name="nome" defaultValue={local.nome} required />
            <Field label="Categoria" name="categoria" defaultValue={local.categoria} required />
            <Field label="Telefone comercial" name="telefone" type="tel" defaultValue={local.telefone} />
            <Field label="Endereço" name="endereco" defaultValue="Rua 7, 118 — Centro" />
            <fieldset>
              <legend className="mt-2 mb-1 text-[13.5px] font-bold">Funcionamento</legend>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Abertura" name="abertura" type="time" defaultValue="09:00" />
                <Field label="Fechamento" name="fechamento" type="time" defaultValue="19:00" />
              </div>
            </fieldset>
            <Button type="submit" block className="!mt-10">Salvar alterações</Button>
            <p className="min-h-5 text-[13px] text-primary" role="status">{mensagem}</p>
          </form>
        </Card>

        <div className="space-y-5">
          <Card as="aside">
            <CardTitle>Regras de agendamento</CardTitle>
            <dl className="mt-6 space-y-5">
              {REGRAS.map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt className="text-[12.5px] text-muted">{rotulo}</dt>
                  <dd className="text-right text-[13.5px] font-bold text-primary">{valor}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Link to="/admin/configurar-negocio" className="block text-[13.5px] font-bold text-primary hover:underline">Refazer configuração inicial do negócio →</Link>
        </div>
      </div>
    </>
  )
}
