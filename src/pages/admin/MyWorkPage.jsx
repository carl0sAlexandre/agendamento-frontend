import { Link } from '@tanstack/react-router'
import { buscarMinhaEscala, buscarPerfil } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { Disponibilidade } from '../../components/panel/MinhaDisponibilidade.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

export default function MyWorkPage() {
  const perfil = useApi('perfil', buscarPerfil)
  const escala = useApi('minha-escala', buscarMinhaEscala)

  return (
    <>
      <PageTitle title="Minha jornada" description="Você também atende no estabelecimento: defina os dias e horários em que recebe clientes." />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_320px]">
        <Carregando estado={perfil} label="Carregando perfil...">
          {(dados) => (
            <Carregando estado={escala} label="Carregando jornada...">
              {(lista) => <Disponibilidade escala={lista} funcionamento={dados.estabelecimento} />}
            </Carregando>
          )}
        </Carregando>
        <Card>
          <p className="text-[15px] font-bold">Vai se ausentar?</p>
          <p className="mt-2 text-[13.5px] text-muted">Para folgas, compromissos ou férias, bloqueie só as datas em vez de mudar a jornada da semana.</p>
          <Link to="/admin/meus-bloqueios" className="mt-4 inline-flex items-center gap-2 text-[14px] font-bold text-primary hover:underline">
            <Icon name="ban" className="size-4" />
            Bloquear horários
          </Link>
        </Card>
      </div>
    </>
  )
}
