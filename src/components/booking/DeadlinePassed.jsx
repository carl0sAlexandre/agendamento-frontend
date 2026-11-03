import { estabelecimentos } from '../../data/mock.js'
import { dataNumerica } from '../../lib/format.js'
import { ANTECEDENCIA_MINIMA_HORAS } from '../../lib/regras.js'
import { ButtonLink } from '../ui/Button.jsx'
import { buttonClass } from '../ui/buttonClass.js'
import { Card } from '../ui/Card.jsx'
import { PageTitle } from '../ui/Notice.jsx'

export function DeadlinePassed({ agendamento }) {
  const telefone = estabelecimentos.find((e) => e.nome === agendamento.estabelecimento)?.telefone

  return (
    <div className="mx-auto max-w-[880px]">
      <PageTitle title="Prazo de alteração encerrado" description="Cancelamentos e reagendamentos só são aceitos dentro da antecedência mínima." />
      <Card className="sm:!p-11">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-2xl bg-danger-light text-[28px] font-bold text-danger">!</span>
        <h2 className="mt-8 text-[24px] font-bold">O prazo para alterar o horário terminou</h2>
        <p className="mt-5 text-[14.5px] leading-relaxed text-muted">
          Este agendamento está a menos de {ANTECEDENCIA_MINIMA_HORAS} horas do início.<br />
          Por isso, cancelamento e reagendamento estão bloqueados. Fale com o estabelecimento se precisar de ajuda.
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
