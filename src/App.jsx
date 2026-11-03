import { Outlet } from '@tanstack/react-router'

export default function App() {
  return (
    <>
      <a href="#conteudo" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Pular para o conteúdo
      </a>
      <Outlet />
    </>
  )
}
