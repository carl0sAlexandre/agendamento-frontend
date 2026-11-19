import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { listarProfissionais, listarServicos } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { useDebounced } from '../../lib/useDebounced.js'
import { duracaoCurta, moeda } from '../../lib/format.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

function nomesProfissionais(ids, equipe) {
  const nomes = (equipe ?? []).filter((p) => ids.includes(p.id)).map((p) => p.nome)
  return nomes.length ? nomes.join(', ') : 'Sem profissional'
}

export default function ServicesPage() {
  const [busca, setBusca] = useState('')
  const termo = useDebounced(busca.trim())
  const estado = useApi(`servicos:${termo}`, () => listarServicos({ busca: termo || undefined }))
  const equipe = useApi('equipe', listarProfissionais)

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

      <Carregando estado={estado} label="Carregando serviços...">
        {(lista) => (lista.length ? (
          <ul className="space-y-3">
            {lista.map((s) => (
              <li key={s.id}>
                <Link to="/admin/servicos/$id" params={{ id: String(s.id) }} className="block rounded-2xl">
                  <Card as="article" className="flex flex-wrap items-center justify-between gap-3 !py-4 hover:border-primary-line">
                    <div>
                      <p className="text-[15px] font-bold">{s.nome}</p>
                      <p className="mt-1 text-[12.5px] text-muted">{duracaoCurta(s.duracao_estimada)} • {nomesProfissionais(s.profissionais, equipe.data)}</p>
                      <p className="mt-1.5 text-[15px] font-bold text-primary">{moeda(s.preco)}</p>
                    </div>
                    <Badge tone={s.ativo ? 'success' : 'muted'}>{s.ativo ? 'Ativo' : 'Inativo'}</Badge>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        ) : termo ? (
          <EmptyState title="Nenhum resultado encontrado" description="Tente alterar a busca." action={<Button variant="outline" size="sm" onClick={() => setBusca('')}>Limpar busca</Button>} />
        ) : (
          <EmptyState title="Nenhum serviço cadastrado" description="Cadastre o primeiro serviço para abrir a agenda aos clientes." action={<ButtonLink to="/admin/servicos/novo" size="sm">Novo serviço</ButtonLink>} />
        ))}
      </Carregando>
    </>
  )
}
