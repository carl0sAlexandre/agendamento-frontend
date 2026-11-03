import { useState } from 'react'
import { historicoClientes } from '../../data/mock.js'
import { baixarCsv } from '../../lib/download.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function exportarCsv(linhas) {
  baixarCsv('historico-clientes.csv', [['Cliente', 'Atendimentos', 'Último'], ...linhas.map((c) => [c.nome, c.atendimentos, c.ultimo])])
}

export default function ClientsHistoryPage() {
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca.trim())
  const lista = historicoClientes.filter((c) => !termo || normalizar(`${c.nome} ${c.ultimo}`).includes(termo))

  return (
    <>
      <PageTitle
        title="Histórico de clientes"
        description="Consulte informações dos atendimentos anteriores."
        action={<Button className="w-full sm:w-[194px]" onClick={() => exportarCsv(lista)}>Exportar histórico</Button>}
      />

      <Card className="mb-5 !py-3">
        <label className="flex items-center gap-2 text-muted">
          <Icon name="search" className="size-4 shrink-0" />
          <span className="sr-only">Buscar clientes</span>
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, telefone ou serviço"
            className="min-h-9 w-full bg-transparent text-[14.5px] text-ink placeholder:text-muted focus:outline-none"
          />
        </label>
      </Card>

      <div className="grid items-start gap-7 xl:grid-cols-[1fr_294px]">
        {lista.length ? (
          <ul className="space-y-3.5">
            {lista.map((c) => (
              <li key={c.nome}>
                <Card as="article" className="flex items-center gap-4 !px-4 !py-5">
                  <Avatar nome={c.nome} />
                  <div>
                    <p className="text-[15px] font-bold">{c.nome}</p>
                    <p className="mt-1.5 text-[12px] text-muted">{c.atendimentos} atendimentos</p>
                    <p className="mt-1 text-[12px] text-muted">Último: {c.ultimo}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nenhum resultado encontrado" description="Tente alterar a busca." action={<Button variant="outline" size="sm" onClick={() => setBusca('')}>Limpar busca</Button>} />
        )}

        <Card as="aside" className="sm:!px-[18px]">
          <CardTitle>Privacidade dos dados</CardTitle>
          <Badge tone="success" className="mt-6">Acesso controlado</Badge>
          <p className="mt-6 text-[14px] leading-relaxed text-muted">
            Observações técnicas só são exibidas a profissionais autorizados, mediante base legal adequada.
          </p>
          <ButtonLink to="/ajuda" variant="outline" block className="mt-20">Ver política de acesso</ButtonLink>
        </Card>
      </div>
    </>
  )
}
