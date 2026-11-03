import { useState } from 'react'
import { escalaSemana } from '../../data/mock.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

export default function SchedulePage() {
  const [mensagem, setMensagem] = useState('')
  const [semana, setSemana] = useState(0)
  const atual = semana === 0

  return (
    <>
      <PageTitle
        title="Escala da equipe"
        description="Defina as jornadas e identifique conflitos de horário."
        action={<Button className="w-full sm:w-[194px]" onClick={() => setMensagem('A escala desta semana foi copiada para a próxima.')}>Copiar semana</Button>}
      />
      <p className="-mt-3 mb-4 min-h-5 text-[13px] text-success" role="status">{mensagem}</p>

      <div className="mb-8 flex flex-wrap items-center gap-4 lg:gap-20">
        <Button variant="outline" size="sm" className="!rounded-full" onClick={() => setSemana(semana - 1)}>‹ Semana anterior</Button>
        <Badge className="!bg-primary px-5 py-1.5 !text-white">{atual ? escalaSemana.rotulo : `Semana ${semana > 0 ? '+' : ''}${semana}`}</Badge>
        <Button variant="outline" size="sm" className="!rounded-full" onClick={() => setSemana(semana + 1)}>Próxima semana ›</Button>
      </div>

      <Card className="overflow-x-auto !px-4">
        {atual ? (
          <table className="w-full min-w-[960px] text-left">
            <caption className="sr-only">Escala semanal por profissional</caption>
            <thead>
              <tr className="border-b border-line text-[12.5px] text-muted">
                <th scope="col" className="pb-6 font-bold">Profissional</th>
                {escalaSemana.dias.map((d) => <th key={d} scope="col" className="pb-6 pl-2 font-bold">{d}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {escalaSemana.linhas.map((linha) => (
                <tr key={linha.profissional}>
                  <th scope="row" className="py-5 pr-3 align-top">
                    <span className="flex items-center gap-2 text-[14px] font-bold">
                      <Avatar nome={linha.profissional} size="sm" className="!size-9" />
                      {linha.profissional}
                    </span>
                  </th>
                  {linha.turnos.map((turno, i) => (
                    <td key={escalaSemana.dias[i]} className="py-5 pr-3.5">
                      <div className={`grid h-[66px] place-content-center rounded-lg text-center ${turno ? 'bg-primary-light' : 'bg-[#eff2f4]'}`}>
                        {turno ? (
                          <>
                            <span className="text-[12.5px] font-bold text-primary">{turno[0]}</span>
                            <span className="mt-1 text-[11.5px] text-muted">{turno[1]}</span>
                          </>
                        ) : <span className="text-[12px] text-muted">Folga</span>}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="py-10 text-center text-[14px] text-muted">Nenhuma escala cadastrada para esta semana. Use “Copiar semana” para replicar a jornada atual.</p>
        )}
        <div className="border-t border-line pt-5">
          <Badge tone="success" className="px-6 py-1.5">0 conflitos identificados</Badge>
        </div>
      </Card>
    </>
  )
}
