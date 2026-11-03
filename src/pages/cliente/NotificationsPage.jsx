import { useState } from 'react'
import { marcarTodasComoLidas, useStore } from '../../data/store.js'
import { NotificationIcon } from '../../components/booking/NotificationIcon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Pills } from '../../components/ui/Pills.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const FILTROS = [
  { value: 'todas', label: 'Todas' },
  { value: 'nao-lidas', label: 'Não lidas' },
]

export default function NotificationsPage() {
  const [filtro, setFiltro] = useState('todas')
  const notificacoes = useStore((state) => state.notificacoes)
  const lista = filtro === 'todas' ? notificacoes : notificacoes.filter((n) => !n.lida)
  const naoLidas = notificacoes.filter((n) => !n.lida).length

  return (
    <>
      <PageTitle
        title="Central de notificações"
        description="Confirmações, alterações e cancelamentos de seus horários."
        action={<Button variant="outline" className="w-full sm:w-[242px]" disabled={!naoLidas} onClick={marcarTodasComoLidas}>Marcar todas como lidas</Button>}
      >
        <Pills options={FILTROS} value={filtro} onChange={setFiltro} label="Filtrar notificações" className="mt-3 gap-8" />
      </PageTitle>

      {lista.length ? (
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
                  <p className="mt-2 text-[12px] text-muted sm:hidden">{n.quando}</p>
                </div>
                <p className="hidden w-[180px] pt-4 text-[12px] text-muted sm:block">{n.quando}</p>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="bell" title="Tudo em dia" description="Você não tem notificações não lidas." />
      )}

      <p className="mt-12 text-[12px] text-muted">As notificações também serão enviadas por e-mail quando esse envio estiver disponível.</p>
    </>
  )
}
