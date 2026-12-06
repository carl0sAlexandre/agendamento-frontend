import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { buscarServico, listarProfissionais, salvarServico } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { duracaoCurta, moeda } from '../../lib/format.js'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando, EmptyState } from '../../components/ui/States.jsx'

const VAZIO = { nome: '', descricao: '', duracao_estimada: 30, preco: 0, profissionais: [], ativo: true }

function Formulario({ inicial, equipe, id }) {
  const navigate = useNavigate()
  const [servico, setServico] = useState({ ...inicial, descricao: inicial.descricao ?? '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const nomes = equipe.filter((p) => servico.profissionais.includes(p.id)).map((p) => p.nome).join(', ')

  const alterar = (campo) => (event) => setServico({ ...servico, [campo]: event.target.type === 'number' ? Number(event.target.value) : event.target.value })

  function alternarProfissional(pid) {
    const lista = servico.profissionais.includes(pid) ? servico.profissionais.filter((p) => p !== pid) : [...servico.profissionais, pid]
    setServico({ ...servico, profissionais: lista })
  }

  async function salvar(event) {
    event.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      const { nome, descricao, duracao_estimada, preco, profissionais, ativo } = servico
      await salvarServico(id, { nome: nome.trim(), descricao, duracao_estimada, preco, profissionais, ativo })
      navigate({ to: '/admin/servicos' })
    } catch (error) {
      setErro(mensagemErro(error, 'Não foi possível salvar o serviço.'))
      setEnviando(false)
    }
  }

  return (
    <div className="grid items-start gap-7 xl:grid-cols-[1fr_300px]">
      <Card>
        <form onSubmit={salvar} className="space-y-4">
          <Field label="Nome do serviço" value={servico.nome} onChange={alterar('nome')} placeholder="Ex.: Corte + barba" maxLength={LIMITES.nome} required />
          <Field label="Descrição" value={servico.descricao} onChange={alterar('descricao')} placeholder="O que está incluído" maxLength={LIMITES.descricao} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Duração estimada (minutos)" type="number" min={5} max={600} step={5} value={servico.duracao_estimada} onChange={alterar('duracao_estimada')} required hint={duracaoCurta(servico.duracao_estimada || 0)} />
            <Field label="Preço (R$)" type="number" inputMode="decimal" min={0} max={99999999.99} step={0.01} value={servico.preco} onChange={alterar('preco')} required />
          </div>
          <fieldset>
            <legend className="mb-2 text-[13.5px] font-semibold">Profissionais que atendem</legend>
            {equipe.length ? (
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {equipe.map((p) => (
                  <Checkbox key={p.id} checked={servico.profissionais.includes(p.id)} onChange={() => alternarProfissional(p.id)} className="!text-[14px] !text-ink">
                    {p.nome}{p.status !== 'ativo' ? ` (${p.status})` : ''}
                  </Checkbox>
                ))}
              </div>
            ) : <p className="text-[13px] text-muted">Convide profissionais em Profissionais antes de cadastrar serviços.</p>}
          </fieldset>
          <Checkbox checked={servico.ativo} onChange={(event) => setServico({ ...servico, ativo: event.target.checked })} className="!text-[14px] !text-ink">
            Disponível para agendamento online
          </Checkbox>
          {erro ? <Notice tone="danger">{erro}</Notice> : null}
          <div className="flex flex-wrap gap-3 pt-3">
            <Button type="submit" className="w-full sm:w-[194px]" disabled={!servico.profissionais.length || enviando}>{enviando ? 'Salvando...' : 'Salvar serviço'}</Button>
            <ButtonLink to="/admin/servicos" variant="outline" className="w-full sm:w-[160px]">Cancelar</ButtonLink>
          </div>
        </form>
      </Card>

      <Card as="aside">
        <CardTitle>Prévia para clientes</CardTitle>
        <div className="mt-5 rounded-xl border border-line p-4">
          <p className="text-[15px] font-bold">{servico.nome || 'Nome do serviço'}</p>
          <p className="mt-1 text-[12.5px] text-muted">{duracaoCurta(servico.duracao_estimada || 0)} de duração</p>
          <p className="mt-3 text-[20px] font-bold text-primary">{moeda(servico.preco || 0)}</p>
          <p className="mt-2 text-[12px] text-muted">{nomes || 'Selecione ao menos um profissional'}</p>
        </div>
      </Card>
    </div>
  )
}

export default function ServiceFormPage() {
  const params = useParams({ strict: false })
  const servico = useApi(params.id ? `servico:${params.id}` : 'servico:novo', () => (params.id ? buscarServico(params.id) : Promise.resolve(VAZIO)))
  const equipe = useApi('equipe', listarProfissionais)
  const naoEncontrado = <EmptyState title="Serviço não encontrado" action={<ButtonLink to="/admin/servicos" size="sm">Voltar aos serviços</ButtonLink>} />

  return (
    <>
      <PageTitle title={params.id ? 'Editar serviço' : 'Novo serviço'} description="Preencha as informações que serão exibidas aos clientes." />
      <Carregando estado={servico} naoEncontrado={naoEncontrado}>
        {(inicial) => (
          <Carregando estado={equipe}>
            {(lista) => <Formulario key={params.id ?? 'novo'} inicial={inicial} equipe={lista} id={params.id} />}
          </Carregando>
        )}
      </Carregando>
    </>
  )
}
