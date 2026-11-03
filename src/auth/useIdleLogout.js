import { useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import { SESSION_IDLE_MS } from './requireAuth.js'
import { logout } from '../services/auth.js'

const EVENTOS = ['pointerdown', 'keydown', 'scroll', 'touchstart']

export function useIdleLogout(enabled = true) {
  const router = useRouter()

  useEffect(() => {
    if (!enabled) return undefined

    let timer
    const expirar = async () => {
      await logout()
      router.navigate({ to: '/sessao-expirada', replace: true })
    }
    const reiniciar = () => {
      clearTimeout(timer)
      timer = setTimeout(expirar, SESSION_IDLE_MS)
    }

    reiniciar()
    EVENTOS.forEach((evento) => window.addEventListener(evento, reiniciar, { passive: true }))
    return () => {
      clearTimeout(timer)
      EVENTOS.forEach((evento) => window.removeEventListener(evento, reiniciar))
    }
  }, [enabled, router])
}
