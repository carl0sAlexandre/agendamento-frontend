import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { listarEstabelecimentos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { useDebounced } from '../../lib/useDebounced.js'
import { Capa } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { inputClass } from '../../components/ui/Field.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

export default function ExplorePage() {
  const [busca, setBusca] = useState('')
  const termo = useDebounced(busca.trim())
  const estado = useApi(`explorar:${termo}`, () => listarEstabelecimentos({ busca: termo || undefined }))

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

      <Carregando estado={estado} label="Buscando estabelecimentos...">
        {(resultados) => (resultados.length ? (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {resultados.map((e) => (
              <li key={e.id}>
                <Card as="article" className="flex h-full flex-col">
                  <Capa foto={e.foto} className="mb-4 h-24 rounded-xl" />
                  <div className="flex flex-wrap gap-2">
                    <Badge>{e.categoria}</Badge>
                    <Badge tone="success">{e.funcionamento}</Badge>
                  </div>
                  <h2 className="mt-3 text-[17px] font-bold">{e.nome}</h2>
                  {e.descricao ? <p className="mt-1 text-[13.5px] text-muted">{e.descricao}</p> : null}
                  <p className="mt-2 text-[12.5px] text-muted">{[e.endereco, e.cidade].filter(Boolean).join(' — ')}</p>
                  <Link to="/estabelecimento/$id" params={{ id: String(e.id) }} className="mt-auto pt-5 text-[14px] font-bold text-primary hover:underline">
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
            action={busca ? <Button variant="outline" size="sm" onClick={() => setBusca('')}>Limpar filtros</Button> : null}
          />
        ))}
      </Carregando>
    </>
  )
}
