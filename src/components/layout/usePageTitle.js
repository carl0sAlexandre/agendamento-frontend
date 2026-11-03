import { useMatches } from '@tanstack/react-router'

export function usePageTitle(fallback = 'Agenda Local') {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const title = matches[i].staticData?.title
    if (title) return title
  }
  return fallback
}
