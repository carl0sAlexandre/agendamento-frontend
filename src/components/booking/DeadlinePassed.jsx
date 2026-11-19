import { buscarEstabelecimento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataNumerica } from '../../lib/format.js'
import { prazoDe } from '../../lib/regras.js'
import { ButtonLink } from '../ui/Button.jsx'
import { buttonClass } from '../ui/buttonClass.js'
import { Card } from '../ui/Card.jsx'
import { PageTitle } from '../ui/Notice.jsx'

export function DeadlinePassed({ agendamento }) {
  const local = useApi(`estabelecimento:${agendamento.estabelecimento_id}`, () => buscarEstabelecimento(agendamento.estabelecimento_id))
  const telefone = local.data?.telefone
  const encerrado = !['confirmado', 'pendente'].includes(agendamento.status)

  return (
    <div className="mx-auto max-w-[880px]">
      <PageTitle title="Não é possível alterar este horário" description="Cancelamentos e reagendamentos só são aceitos dentro da antecedência mínima." />
      <Card className="sm:!p-11">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-2xl bg-danger-light text-[28px] font-bold text-danger">!</span>
        <h2 className="mt-8 text-[24px] font-bold">{encerrado ? 'Este agendamento já foi encerrado' : 'O prazo para alterar o horário terminou'}</h2>
        <p className="mt-5 text-[14.5px] leading-relaxed text-muted">
          {encerrado
            ? 'Agendamentos cancelados ou concluídos não podem ser alterados.'
            : <>Este agendamento está a menos de {prazoDe(agendamento)} horas do início.<br />Por isso, cancelamento e reagendamento estão bloqueados.</>}
          {' '}Fale com o estabelecimento se precisar de ajuda.
        </p>
        <div className="mt-14 rounded-lg bg-primary-light px-5 py-3.5">
          <p className="text-[14px] font-bold text-primary">{agendamento.servico} • {dataNumerica(agendamento.data)} às {agendamento.horario_inicio}</p>
          <p className="mt-1 text-[12.5px] text-muted">{agendamento.estabelecimento}</p>
        </div>
        <div className="mt-11 flex flex-wrap gap-4">
          <ButtonLink to="/meus-agendamentos" className="w-full sm:w-[285px]">Voltar aos agendamentos</ButtonLink>
          {telefone ? (
            <a href={`tel:${telefone.replace(/\D/g, '')}`} className={buttonClass({ variant: 'outline', className: 'w-full sm:w-[296px]' })}>
              Contatar estabelecimento
            </a>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
