import { useState } from 'react'
import { listarNotificacoes, marcarNotificacoesLidas } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { dataHoraCurta } from '../../lib/format.js'
import { NotificationIcon } from '../../components/booking/NotificationIcon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const FILTROS = [
  { value: 'todas', label: 'Todas' },
  { value: 'nao-lidas', label: 'Não lidas' },
]

export default function NotificationsPage() {
  const [filtro, setFiltro] = useState('todas')
  const estado = useApi('notificacoes', () => listarNotificacoes())
  const [marcando, setMarcando] = useState(false)
  const naoLidas = (estado.data ?? []).filter((n) => !n.lida).length

  async function marcarTodas() {
    setMarcando(true)
    try {
      await marcarNotificacoesLidas()
      estado.definir(estado.data.map((n) => ({ ...n, lida: true })))
    } finally {
      setMarcando(false)
    }
  }

  return (
    <>
      <PageTitle
        title="Central de notificações"
        description="Confirmações, alterações e cancelamentos de seus horários."
        action={<Button variant="outline" className="w-full sm:w-[242px]" disabled={!naoLidas || marcando} onClick={marcarTodas}>Marcar todas como lidas</Button>}
      >
        <Pills options={FILTROS} value={filtro} onChange={setFiltro} label="Filtrar notificações" className="mt-3 gap-8" />
      </PageTitle>

      <Carregando estado={estado} label="Carregando notificações...">
        {(notificacoes) => {
          const lista = filtro === 'todas' ? notificacoes : notificacoes.filter((n) => !n.lida)
          return lista.length ? (
            <ul className="space-y-5">
              {lista.map((n) => (
                <li key={n.id}>
                  <Card as="article" className="flex items-start gap-6 !py-6 sm:!px-6">
                    <NotificationIcon tipo={n.tipo} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[17px] font-bold">
                        {n.titulo}
                        {!n.lida ? <span className="ml-2 inline-block size-2 rounded-full bg-accent align-middle" aria-label="não lida" /> : null}
                      </h2>
                      <p className="mt-2 text-[14px] text-muted">{n.detalhe}</p>
                      <p className="mt-2 text-[12px] text-muted sm:hidden">{dataHoraCurta(n.criado_em)}</p>
                    </div>
                    <p className="hidden w-[180px] pt-4 text-[12px] text-muted sm:block">{dataHoraCurta(n.criado_em)}</p>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="bell" title="Tudo em dia" description={filtro === 'todas' ? 'Você ainda não recebeu notificações.' : 'Você não tem notificações não lidas.'} />
          )
        }}
      </Carregando>

      <p className="mt-12 text-[12px] text-muted">As notificações também serão enviadas por e-mail quando esse envio estiver disponível.</p>
    </>
  )
}
