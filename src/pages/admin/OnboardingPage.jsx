import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { atualizarMeuEstabelecimento, buscarMeuEstabelecimento } from '../../services/recursos.js'
import { useApi } from '../../lib/useApi.js'
import { mensagemErro } from '../../lib/erros.js'
import { CATEGORIAS, DIAS_SEMANA } from '../../lib/negocio.js'
import { Capa } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field, PhoneField } from '../../components/ui/Field.jsx'
import { LIMITES } from '../../lib/mascaras.js'
import { Notice, PageTitle } from '../../components/ui/Notice.jsx'
import { Carregando } from '../../components/ui/States.jsx'

const ETAPAS = ['Negócio', 'Funcionamento', 'Serviços', 'Equipe']

function Assistente({ inicial }) {
  const navigate = useNavigate()
  const [etapa, setEtapa] = useState(0)
  const [negocio, setNegocio] = useState({
    nome: inicial.nome,
    categoria: inicial.categoria,
    telefone: inicial.telefone ?? '',
    endereco: inicial.endereco ?? '',
    cidade: inicial.cidade,
    abertura: inicial.abertura,
    fechamento: inicial.fechamento,
    dias_funcionamento: inicial.dias_funcionamento,
  })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const alterar = (campo) => (event) => setNegocio({ ...negocio, [campo]: event.target.value })
  const alternarDia = (dia) => setNegocio({
    ...negocio,
    dias_funcionamento: negocio.dias_funcionamento.includes(dia) ? negocio.dias_funcionamento.filter((d) => d !== dia) : [...negocio.dias_funcionamento, dia],
  })

  async function avancar(event) {
    event.preventDefault()
    setErro('')
    // As duas primeiras etapas gravam os dados do estabelecimento
    if (etapa <= 1) {
      setEnviando(true)
      try {
        await atualizarMeuEstabelecimento(etapa === 0
          ? { nome: negocio.nome, categoria: negocio.categoria, telefone: negocio.telefone, endereco: negocio.endereco, cidade: negocio.cidade }
          : { abertura: negocio.abertura, fechamento: negocio.fechamento, dias_funcionamento: negocio.dias_funcionamento })
      } catch (error) {
        setErro(mensagemErro(error, 'Não foi possível salvar.'))
        return
      } finally {
        setEnviando(false)
      }
    }
    if (etapa < ETAPAS.length - 1) setEtapa(etapa + 1)
    else navigate({ to: '/admin' })
  }

  return (
    <>
      <ol className="mb-9 flex flex-wrap gap-3 lg:gap-11">
        {ETAPAS.map((e, i) => (
          <li key={e}>
            <button
              type="button"
              onClick={() => i < etapa && setEtapa(i)}
              aria-current={i === etapa ? 'step' : undefined}
              className={`min-h-7 rounded-full px-5 py-1 text-[12.5px] font-bold ${i === etapa ? 'bg-primary text-white' : 'border border-line bg-white text-primary'} ${i < etapa ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {i + 1} {e}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-7 xl:grid-cols-[1fr_414px]">
        <Card className="sm:!px-5">
          <form onSubmit={avancar} className="space-y-4">
            {etapa === 0 ? (
              <>
                <Field label="Nome do estabelecimento" value={negocio.nome} onChange={alterar('nome')} maxLength={LIMITES.nome} required />
                <Field label="Categoria" as="select" value={negocio.categoria} onChange={alterar('categoria')}>
                  {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                </Field>
                <PhoneField label="Telefone de contato" value={negocio.telefone} onChange={alterar('telefone')} />
                <Field label="Endereço" value={negocio.endereco} onChange={alterar('endereco')} maxLength={LIMITES.endereco} />
                <Field label="Cidade" value={negocio.cidade} onChange={alterar('cidade')} maxLength={LIMITES.cidade} />
              </>
            ) : null}
            {etapa === 1 ? (
              <>
                <fieldset>
                  <legend className="mb-2 text-[13.5px] font-semibold">Dias de atendimento</legend>
                  <div className="flex flex-wrap gap-4">
                    {DIAS_SEMANA.map((d) => <Checkbox key={d.valor} checked={negocio.dias_funcionamento.includes(d.valor)} onChange={() => alternarDia(d.valor)} className="!text-[14px] !text-ink">{d.curto}</Checkbox>)}
                  </div>
                </fieldset>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Abertura" type="time" value={negocio.abertura} onChange={alterar('abertura')} required />
                  <Field label="Fechamento" type="time" value={negocio.fechamento} onChange={alterar('fechamento')} required />
                </div>
                <p className="text-[12.5px] text-muted">Cada profissional pode ter uma jornada própria, ajustada depois em Escala.</p>
              </>
            ) : null}
            {etapa === 2 ? (
              <>
                <p className="text-[14px] text-muted">Cadastre os serviços com valor e duração. Eles aparecem para os clientes assim que estiverem ativos.</p>
                <ButtonLink to="/admin/servicos/novo" variant="outline" size="sm">Cadastrar um serviço</ButtonLink>
              </>
            ) : null}
            {etapa === 3 ? (
              <>
                <p className="text-[14px] text-muted">Convide os profissionais. Cada um recebe acesso à própria agenda.</p>
                <ButtonLink to="/admin/profissionais" variant="outline" size="sm">Convidar profissionais</ButtonLink>
              </>
            ) : null}
            {erro ? <Notice tone="danger">{erro}</Notice> : null}
            <Button type="submit" block className="!mt-3" disabled={enviando}>
              {enviando ? 'Salvando...' : etapa < ETAPAS.length - 1 ? 'Salvar e continuar' : 'Concluir configuração'}
            </Button>
          </form>
        </Card>

        <Card as="aside">
          <CardTitle>Como o negócio aparecerá</CardTitle>
          <Capa foto={inicial.foto} className="mt-6 h-28 rounded-xl" />
          <div className="px-5">
            <p className="mt-4 text-[18px] font-bold">{negocio.nome || 'Nome do estabelecimento'}</p>
            <p className="mt-1 text-[12.5px] text-muted">{negocio.categoria} • {negocio.cidade}</p>
            <Badge tone="success" className="mt-6 px-5">Agenda pública</Badge>
          </div>
        </Card>
      </div>
    </>
  )
}

export default function OnboardingPage() {
  const estado = useApi('meu-estabelecimento', buscarMeuEstabelecimento)
  return (
    <>
      <PageTitle title="Configure seu negócio" description="Defina os dados básicos para disponibilizar sua agenda aos clientes." />
      <Carregando estado={estado}>
        {(local) => <Assistente inicial={local} />}
      </Carregando>
    </>
  )
}
