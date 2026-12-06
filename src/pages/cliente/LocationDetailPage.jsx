import { useParams } from '@tanstack/react-router'
import { buscarEstabelecimento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { urlFoto } from '../../lib/foto.js'
import { duracaoExtenso, moedaCurta } from '../../lib/format.js'
import { formatarTelefone } from '../../lib/mascaras.js'
import { Badge } from '../../components/ui/Badge.jsx'
import { ButtonLink } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

export default function LocationDetailPage() {
  const { id } = useParams({ from: '/_cliente/estabelecimento/$id' })
  const estado = useApi(`estabelecimento:${id}`, () => buscarEstabelecimento(id))
  const naoEncontrado = <EmptyState title="Estabelecimento não encontrado" description="Ele pode ter sido removido ou o endereço está incorreto." action={<ButtonLink to="/explorar" variant="outline" size="sm">Voltar para a busca</ButtonLink>} />

  return (
    <Carregando estado={estado} label="Carregando estabelecimento..." naoEncontrado={naoEncontrado}>
      {(local) => (
        <>
          <section className="relative flex min-h-40 items-start justify-between overflow-hidden rounded-2xl bg-linear-to-br from-primary to-primary-mid p-6 text-white sm:min-h-[210px] sm:px-7">
            <div className="max-w-[70%]">
              <h1 className="text-[22px] font-bold sm:text-[28px]">{local.nome}</h1>
              {local.descricao ? <p className="mt-3 text-[14px] text-white/90">{local.descricao}</p> : null}
            </div>
            {local.foto ? (
              <img src={urlFoto(local.foto)} alt={`Foto de ${local.nome}`} className="size-20 shrink-0 rounded-full border-4 border-white object-cover sm:size-32" />
            ) : (
              <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full bg-white sm:size-32">
                <span className="size-11 rounded-full bg-[#e9c27d] sm:size-[70px]" />
              </span>
            )}
          </section>

          <div className="mt-5 flex flex-wrap gap-3">
            <Badge>{local.categoria}</Badge>
            {local.telefone ? <Badge tone="muted">{formatarTelefone(local.telefone)}</Badge> : null}
          </div>
          <p className="mt-3 text-[14.5px] text-muted">{[local.endereco, local.cidade].filter(Boolean).join(' — ')} • {local.funcionamento}</p>

          <h2 className="mt-10 mb-5 text-[21px] font-bold">Escolha um serviço</h2>
          {local.servicos.length ? (
            <ul className="grid max-w-[862px] gap-5 sm:grid-cols-2">
              {local.servicos.map((servico) => (
                <li key={servico.id}>
                  <Card as="article" className="!p-[18px]">
                    <h3 className="text-[16px] font-bold">{servico.nome}</h3>
                    <p className="mt-1.5 text-[12.5px] text-muted">{duracaoExtenso(servico.duracao_estimada)}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-[18px] font-bold text-primary">{moedaCurta(servico.preco)}</p>
                      <ButtonLink
                        to="/agendar/profissional"
                        search={{ estabelecimento: local.id, servico: servico.id }}
                        variant="outline"
                        size="sm"
                        className="w-[114px]"
                        aria-label={`Agendar ${servico.nome}`}
                      >
                        Agendar
                      </ButtonLink>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="calendar" title="Nenhum serviço disponível" description="Este estabelecimento ainda não cadastrou serviços para agendamento online." />
          )}
        </>
      )}
    </Carregando>
  )
}
