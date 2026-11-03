import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { estabelecimentos } from '../../data/mock.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/States.jsx'

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function ExplorePage() {
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca.trim())
  const resultados = estabelecimentos.filter((e) => !termo || normalizar(`${e.nome} ${e.categoria} ${e.descricao}`).includes(termo))

  return (
    <>
      <PageTitle title="Encontre um serviço" description="Veja os estabelecimentos de Acreúna e agende sem precisar mandar mensagem." />

      <div className="relative mb-6 max-w-xl">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar por nome ou tipo de serviço"
          aria-label="Buscar estabelecimentos"
          className={`${inputClass} pl-11`}
        />
      </div>

      {resultados.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resultados.map((e) => (
            <li key={e.id}>
              <Card as="article" className="flex h-full flex-col">
                <div className="mb-4 h-24 rounded-xl bg-linear-to-br from-primary to-primary-mid" aria-hidden="true" />
                <div className="flex flex-wrap gap-2">
                  <Badge>{e.categoria}</Badge>
                  <Badge tone="success">★ {e.nota} • {e.avaliacoes} avaliações</Badge>
                </div>
                <h2 className="mt-3 text-[17px] font-bold">{e.nome}</h2>
                <p className="mt-1 text-[13.5px] text-muted">{e.descricao}</p>
                <p className="mt-2 text-[12.5px] text-muted">{e.endereco}</p>
                <Link to="/estabelecimento/$id" params={{ id: e.id }} className="mt-auto pt-5 text-[14px] font-bold text-primary hover:underline">
                  Ver serviços e horários →
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Nenhum resultado encontrado"
          description="Tente alterar os filtros ou a busca."
          action={<Button variant="outline" size="sm" onClick={() => setBusca('')}>Limpar filtros</Button>}
        />
      )}
    </>
  )
}
