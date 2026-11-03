import { useState } from 'react'
import { profissionais } from '../../data/mock.js'
import { Avatar } from '../../components/ui/Avatar.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Button, ButtonLink } from '../../components/ui/Button.jsx'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const PERMISSOES = ['Visualizar agenda', 'Gerenciar seus horários', 'Consultar clientes', 'Acessar relatórios']

export default function TeamPage() {
  const [equipe, setEquipe] = useState(profissionais)
  const [convidando, setConvidando] = useState(false)

  function convidar(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setEquipe([...equipe, { id: `p-${Date.now()}`, nome: form.get('nome'), resumo: form.get('especialidade'), jornada: 'Jornada a definir', status: 'Convidado' }])
    setConvidando(false)
  }

  return (
    <>
      <PageTitle
        title="Profissionais da equipe"
        description="Gerencie quem atende os clientes e os serviços oferecidos."
        action={<Button className="w-full sm:w-[194px]" onClick={() => setConvidando(true)}>+ Convidar profissional</Button>}
      />

      {convidando ? (
        <Card className="mb-6">
          <CardTitle>Convidar profissional</CardTitle>
          <form onSubmit={convidar} className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
            <Field label="Nome" name="nome" required />
            <Field label="E-mail" name="email" type="email" required />
            <Field label="Especialidade" name="especialidade" />
            <div className="flex gap-3 sm:col-span-3">
              <Button type="submit">Enviar convite</Button>
              <Button variant="outline" onClick={() => setConvidando(false)}>Cancelar</Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="grid items-start gap-7 xl:grid-cols-[1fr_300px]">
        <ul className="space-y-3.5">
          {equipe.map((p) => (
            <li key={p.id}>
              <Card as="article" className="!px-4 !py-4">
                <div className="flex gap-4">
                  <Avatar nome={p.nome} />
                  <div>
                    <p className="text-[17px] font-bold">{p.nome}</p>
                    <p className="mt-1.5 text-[13px] text-muted">{p.resumo}</p>
                    <p className="mt-1 text-[12px] text-muted">{p.jornada}</p>
                  </div>
                </div>
                <div className="mt-3"><StatusBadge status={p.status} /></div>
              </Card>
            </li>
          ))}
        </ul>

        <Card as="aside">
          <CardTitle>Permissões da equipe</CardTitle>
          <ul className="mt-6 space-y-6 text-[14px]">
            {PERMISSOES.map((p) => <li key={p}>✓ {p}</li>)}
          </ul>
          <ButtonLink to="/admin/usuarios" variant="outline" block className="mt-12">Configurar permissões</ButtonLink>
        </Card>
      </div>
    </>
  )
}
