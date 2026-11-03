import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Card, CardTitle } from '../../components/ui/Card.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { PageTitle } from '../../components/ui/Notice.jsx'

const SECOES = [
  {
    icon: 'users',
    titulo: 'Tratamento de dados',
    resumo: 'Nome, telefone e e-mail utilizados para gerenciar agendamentos.',
    detalhe: 'Coletamos apenas os dados necessários ao agendamento. O estabelecimento atua como controlador e a plataforma como operadora (LGPD, art. 5º).',
  },
  {
    icon: 'doc',
    titulo: 'Solicitações do titular',
    resumo: 'Solicitar exportação ou exclusão conforme as regras aplicáveis.',
    detalhe: 'Pedidos de acesso, correção, exportação ou exclusão feitos pelos clientes devem ser atendidos pelo estabelecimento dentro dos prazos legais.',
  },
  {
    icon: 'shield',
    titulo: 'Segurança de acesso',
    resumo: 'Perfis diferentes e histórico de operações administrativas.',
    detalhe: 'Senhas com hash bcrypt, sessão administrativa encerrada após 30 minutos de inatividade e registro das operações sensíveis.',
    link: { to: '/admin/auditoria', label: 'Ver auditoria de acessos' },
  },
  {
    icon: 'list',
    titulo: 'Política de privacidade',
    resumo: 'Consulte as finalidades e períodos de retenção definidos.',
    detalhe: 'Dados de agendamento são mantidos apenas pelo tempo necessário para a prestação do serviço e obrigações legais. Observações técnicas têm acesso restrito.',
  },
]

export default function PrivacyPage() {
  const [aberta, setAberta] = useState(null)

  return (
    <>
      <PageTitle title="Privacidade e dados" description="Transparência e controle sobre informações pessoais." />
      <div className="grid gap-4 md:grid-cols-2">
        {SECOES.map((s) => (
          <Card key={s.titulo} as="article" className="!px-4 !py-4">
            <h2 className="flex items-center gap-2 text-[16px] font-bold">
              <span className="grid size-[34px] place-items-center rounded-full bg-primary-light text-primary"><Icon name={s.icon} className="size-4" /></span>
              {s.titulo}
            </h2>
            <p className="mt-4 text-[13px] text-muted">{s.resumo}</p>
            {aberta === s.titulo ? <p className="mt-3 text-[13px] leading-relaxed">{s.detalhe}</p> : null}
            {aberta === s.titulo && s.link ? <Link to={s.link.to} className="mt-2 inline-block text-[13px] font-bold text-primary hover:underline">{s.link.label} →</Link> : null}
            <button
              type="button"
              aria-expanded={aberta === s.titulo}
              onClick={() => setAberta(aberta === s.titulo ? null : s.titulo)}
              className="mt-8 block cursor-pointer rounded-full bg-primary-light px-[18px] py-1.5 text-[12px] font-bold text-primary hover:bg-primary-line"
            >
              {aberta === s.titulo ? 'Mostrar menos' : 'Saiba mais →'}
            </button>
          </Card>
        ))}
      </div>
      <Card className="mt-9 !px-4">
        <CardTitle className="!text-[15px]">Observação</CardTitle>
        <p className="mt-2 text-[13px] text-muted">O consentimento, a sessão e os registros de acesso são validados e armazenados pelo servidor.</p>
      </Card>
    </>
  )
}
