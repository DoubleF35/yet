import { useEffect, useState } from 'react'

/* La soglia del computer, la stessa delle regole @media nei moduli CSS. */
const LARGO = '(min-width: 60rem)'

/**
 * Se lo schermo e' largo quanto un computer.
 *
 * Serve quando la cosa da non mostrare sul telefono non va nemmeno
 * scaricata: per il resto basta il CSS.
 */
export function useLargo() {
  const [largo, setLargo] = useState(() => window.matchMedia?.(LARGO).matches ?? false)

  useEffect(() => {
    const media = window.matchMedia?.(LARGO)
    if (!media) return undefined
    const cambia = () => setLargo(media.matches)
    media.addEventListener('change', cambia)
    return () => media.removeEventListener('change', cambia)
  }, [])

  return largo
}
