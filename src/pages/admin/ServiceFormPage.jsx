import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { profissionais } from '../../data/mock.js'
import { getState, salvarServico } from '../../data/store.js'
import { duracaoCurta, moeda } from '../../lib/format.js'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'
import { EmptyState } from '../../components/ui/States.jsx'
import { nomesProfissionais } from '../../data/catalogo.js'

const VAZIO = { nome: '', descricao: '', duracao_estimada: 30, preco: 0, profissionais: [], ativo: true }

export default function ServiceFormPage() {
  const params = useParams({ strict: false })
  const navigate = useNavigate()
  const existente = params.id ? getState().servicos.find((s) => s.id === params.id) : VAZIO
  const [servico, setServico] = useState(existente)

  if (!existente) {
    return <EmptyState title="Serviço não encontrado" action={<ButtonLink to="/admin/servicos" size="sm">Voltar aos serviços</ButtonLink>} />
  }

  const alterar = (campo) => (event) => setServico({ ...servico, [campo]: event.target.type === 'number' ? Number(event.target.value) : event.target.value })

  function alternarProfissional(id) {
    const lista = servico.profissionais.includes(id) ? servico.profissionais.filter((p) => p !== id) : [...servico.profissionais, id]
    setServico({ ...servico, profissionais: lista })
  }

  function salvar(event) {
    event.preventDefault()
    salvarServico({ ...servico, nome: servico.nome.trim() })
    navigate({ to: '/admin/servicos' })
  }

  return (
    <>
      <PageTitle title={params.id ? 'Editar serviço' : 'Novo serviço'} description="Preencha as informações que serão exibidas aos clientes." />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_300px]">
        <Card>
          <form onSubmit={salvar} className="space-y-4">
            <Field label="Nome do serviço" value={servico.nome} onChange={alterar('nome')} placeholder="Ex.: Corte + barba" required />
            <Field label="Descrição" value={servico.descricao} onChange={alterar('descricao')} placeholder="O que está incluído" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Duração estimada (minutos)" type="number" min={5} step={5} value={servico.duracao_estimada} onChange={alterar('duracao_estimada')} required hint={duracaoCurta(servico.duracao_estimada || 0)} />
              <Field label="Preço (R$)" type="number" min={0} step={0.01} value={servico.preco} onChange={alterar('preco')} required />
            </div>
            <fieldset>
              <legend className="mb-2 text-[13.5px] font-semibold">Profissionais que atendem</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {profissionais.map((p) => (
                  <Checkbox key={p.id} checked={servico.profissionais.includes(p.id)} onChange={() => alternarProfissional(p.id)} className="!text-[14px] !text-ink">
                    {p.nome}
                  </Checkbox>
                ))}
              </div>
            </fieldset>
            <Checkbox checked={servico.ativo} onChange={(event) => setServico({ ...servico, ativo: event.target.checked })} className="!text-[14px] !text-ink">
              Disponível para agendamento online
            </Checkbox>
            <div className="flex flex-wrap gap-3 pt-3">
              <Button type="submit" className="w-full sm:w-[194px]" disabled={!servico.profissionais.length}>Salvar serviço</Button>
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
            <p className="mt-2 text-[12px] text-muted">{servico.profissionais.length ? nomesProfissionais(servico.profissionais) : 'Selecione ao menos um profissional'}</p>
          </div>
        </Card>
      </div>
    </>
  )
}
