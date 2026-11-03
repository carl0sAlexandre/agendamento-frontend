import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { nomesProfissionais } from '../../data/catalogo.js'
import { useStore } from '../../data/store.js'
import { duracaoCurta, moeda } from '../../lib/format.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function ServicesPage() {
  const servicos = useStore((state) => state.servicos)
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca.trim())
  const lista = servicos.filter((s) => !termo || normalizar(`${s.nome} ${nomesProfissionais(s.profissionais)}`).includes(termo))

  return (
    <>
      <PageTitle
        title="Serviços cadastrados"
        description="Configure preços, durações e serviços oferecidos."
        action={<ButtonLink to="/admin/servicos/novo" className="w-full sm:w-[194px]">+ Novo serviço</ButtonLink>}
      />
      <Card className="mb-5 !py-3">
        <label className="flex items-center gap-2 text-muted">
          <Icon name="search" className="size-4 shrink-0" />
          <span className="sr-only">Buscar serviços</span>
          <input type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar serviços ou profissionais" className="min-h-9 w-full bg-transparent text-[14.5px] text-ink placeholder:text-muted focus:outline-none" />
        </label>
      </Card>

      {lista.length ? (
        <ul className="space-y-3">
          {lista.map((s) => (
            <li key={s.id}>
              <Link to="/admin/servicos/$id" params={{ id: s.id }} className="block rounded-2xl">
                <Card as="article" className="flex flex-wrap items-center justify-between gap-3 !py-4 hover:border-primary-line">
                  <div>
                    <p className="text-[15px] font-bold">{s.nome}</p>
                    <p className="mt-1 text-[12.5px] text-muted">{duracaoCurta(s.duracao_estimada)} • {nomesProfissionais(s.profissionais)}</p>
                    <p className="mt-1.5 text-[15px] font-bold text-primary">{moeda(s.preco)}</p>
                  </div>
                  <Badge tone={s.ativo ? 'success' : 'muted'}>{s.ativo ? 'Ativo' : 'Inativo'}</Badge>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nenhum resultado encontrado" description="Tente alterar a busca." action={<Button variant="outline" size="sm" onClick={() => setBusca('')}>Limpar busca</Button>} />
      )}
    </>
  )
}
