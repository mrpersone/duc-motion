import { useEffect } from 'react'

const SUFFIX = 'Duc Motion'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SUFFIX}` : `${SUFFIX} — Le mini YouTube de l'animation`
  }, [title])
}
