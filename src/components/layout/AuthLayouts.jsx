import { Link } from '@tanstack/react-router'
import { BrandMark } from '../ui/Avatar.jsx'

const PAINEIS = {
  cliente: {
    titulo: 'Seu tempo tem valor.',
    texto: 'Organize serviços, horários e atendimentos em um só lugar, de qualquer dispositivo.',
    itens: ['Agendamentos em poucos passos', 'Acesso simples para clientes e negócios', 'Agenda disponível onde você estiver'],
  },
  equipe: {
    titulo: 'Sua rotina em um só lugar.',
    texto: 'Organize seus atendimentos, escalas e serviços com clareza e praticidade.',
    itens: ['Agenda atualizada', 'Horários sem conflito', 'Acesso por perfil'],
  },
}

function TopBar() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1336px] items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-[52px]">
        <Link to="/" className="flex items-center gap-3 text-lg font-bold text-primary lg:text-xl">
          <BrandMark />
          Agenda Local
        </Link>
        <Link to="/" className="text-[13.5px] font-bold text-primary hover:underline">Voltar ao início</Link>
      </div>
    </header>
  )
}

export function AuthSplit({ variant = 'cliente', children, footer }) {
  const painel = PAINEIS[variant]
  const equipe = variant === 'equipe'

  return (
    <div className="flex min-h-screen flex-col">
      {equipe ? <TopBar /> : null}
      <div className="flex-1 lg:grid lg:grid-cols-2">
        <aside className="hidden flex-col bg-linear-to-br from-primary to-primary-mid px-14 py-12 text-white lg:flex">
          {equipe ? null : (
            <Link to="/" className="flex items-center gap-3 text-[21px] font-bold">
              <BrandMark tone="accent" className="size-[42px]" />
              Agenda Local
            </Link>
          )}
          <div className={`max-w-md pl-6 ${equipe ? 'mt-[13vh]' : 'mt-[16vh]'}`}>
            <h2 className="text-[34px] leading-tight font-bold">{painel.titulo}</h2>
            <p className="mt-5 text-[17.5px] leading-relaxed text-white/85">{painel.texto}</p>
            <ul className={`mt-12 ${equipe ? 'space-y-4' : 'space-y-5'} text-[15.5px]`}>
              {painel.itens.map((item) => (equipe ? (
                <li key={item} className="w-60 rounded-full bg-primary/80 py-1.5 text-center text-[13px] font-bold">✓ {item}</li>
              ) : (
                <li key={item} className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-accent text-[13px] font-bold text-ink">✓</span>
                  {item}
                </li>
              )))}
            </ul>
          </div>
        </aside>

        <main id="conteudo" className="flex flex-col items-center justify-center px-5 py-8 lg:px-16">
          <div className="w-full max-w-[556px] rounded-2xl bg-white px-5 py-8 sm:border sm:border-line sm:px-[30px] sm:shadow-[0_2px_16px_rgba(15,76,92,0.06)]">
            {children}
          </div>
          {footer ? <div className="mt-8 w-full max-w-[556px] px-1">{footer}</div> : null}
        </main>
      </div>
    </div>
  )
}

export function StandaloneLayout({ children }) {
  return (
    <div className="min-h-screen">
      <TopBar />
      <main id="conteudo" className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:py-12">{children}</main>
    </div>
  )
}
