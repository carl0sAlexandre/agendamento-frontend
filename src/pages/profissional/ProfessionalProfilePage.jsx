import { useState } from 'react'
import { profissionais } from '../../data/mock.js'
import { PROFISSIONAL_DEMO } from '../../components/panel/demo.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Checkbox, Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const DISPONIBILIDADE_INICIAL = [
  { id: 'semana', dia: 'Segunda a sexta', ativo: true, inicio: '09:00', fim: '18:00' },
  { id: 'sabado', dia: 'Sábado', ativo: true, inicio: '09:00', fim: '13:00' },
  { id: 'domingo', dia: 'Domingo', ativo: false, inicio: '09:00', fim: '13:00' },
]

export default function ProfessionalProfilePage() {
  const perfil = profissionais.find((p) => p.nome === PROFISSIONAL_DEMO)
  const [disponibilidade, setDisponibilidade] = useState(DISPONIBILIDADE_INICIAL)
  const [editando, setEditando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  function alterar(id, campo, valor) {
    setDisponibilidade((atual) => atual.map((d) => (d.id === id ? { ...d, [campo]: valor } : d)))
  }

  function salvar() {
    setEditando(false)
    setMensagem('Configurações prontas para envio. A gravação será habilitada com a API de escala.')
  }

  return (
    <>
      <PageTitle title="Perfil e disponibilidade" description="Dados do profissional e preferências de atendimento." />
      <div className="grid items-start gap-7 xl:grid-cols-[440px_1fr]">
        <Card className="sm:!px-7 sm:!py-10">
          <div className="flex items-center gap-5 border-b border-line pb-5">
            <Avatar nome={perfil.nome} className="!size-[88px] !text-[22px]" />
            <div>
              <p className="text-[24px] font-bold">{perfil.nome}</p>
              <p className="mt-1 text-[14px] text-muted">Profissional • {perfil.status}</p>
            </div>
          </div>
          <dl className="mt-8 space-y-7">
            <div><dt className="text-[12.5px] text-muted">E-mail</dt><dd className="mt-1 text-[15px] font-bold">{perfil.email}</dd></div>
            <div><dt className="text-[12.5px] text-muted">Telefone</dt><dd className="mt-1 text-[15px] font-bold">{perfil.telefone}</dd></div>
            <div><dt className="text-[12.5px] text-muted">Serviços</dt><dd className="mt-1 text-[15px] font-bold">Corte, barba e acabamento</dd></div>
          </dl>
        </Card>

        <Card className="sm:!px-7 sm:!py-8">
          <CardTitle className="!text-[21px]">Disponibilidade semanal</CardTitle>
          <ul className="mt-2">
            {disponibilidade.map((d) => (
              <li key={d.id} className="flex min-h-[84px] flex-wrap items-center justify-between gap-3 border-b border-line py-3">
                <p className="text-[15px] font-bold">{d.dia}</p>
                {editando ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <Checkbox checked={d.ativo} onChange={(event) => alterar(d.id, 'ativo', event.target.checked)} className="pb-3">Atende</Checkbox>
                    {d.ativo ? (
                      <>
                        <Field label="Início" type="time" value={d.inicio} onChange={(event) => alterar(d.id, 'inicio', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                        <Field label="Fim" type="time" value={d.fim} onChange={(event) => alterar(d.id, 'fim', event.target.value)} className="w-28 [&_label]:text-[12px]" />
                      </>
                    ) : null}
                  </div>
                ) : (
                  <Badge tone={d.ativo ? 'primary' : 'warning'} className="w-[190px] justify-center">
                    {d.ativo ? `${d.inicio}–${d.fim}` : 'Indisponível'}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
          <Button className="mt-16 w-full sm:w-[283px]" variant={editando ? 'outline' : 'primary'} onClick={() => setEditando(!editando)}>
            {editando ? 'Concluir edição' : 'Editar disponibilidade'}
          </Button>
        </Card>
      </div>
      <Button className="mt-7 w-full sm:w-[276px]" onClick={salvar}>Salvar configurações</Button>
      <p className="mt-3 min-h-5 text-[13px] text-primary" role="status">{mensagem}</p>
    </>
  )
}
