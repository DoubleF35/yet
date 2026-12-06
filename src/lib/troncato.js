import { useLayoutEffect, useState } from 'react'

/**
 * Se un testo chiuso e' stato tagliato, cioe' se "Leggi tutto" serve davvero.
 *
 * Si misura invece di contare i caratteri: quante parole stanno in due righe
 * dipende dalla larghezza della scheda, e una soglia fissa mostrerebbe il
 * bottone sotto testi interi o lo nasconderebbe sotto testi tagliati.
 * Si rimisura quando la scheda cambia larghezza.
 *
 * La usano le notizie e i prossimi incontri.
 *
 * @param {{ current: HTMLElement | null }} ref il blocco del testo.
 * @param {boolean} chiuso se il testo e' chiuso: aperto non si misura.
 * @param {string}  testo  il testo, perche' cambiandolo si rimisuri.
 */
export function useTroncato(ref, chiuso, testo) {
  const [troncato, setTroncato] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !chiuso) return undefined
    const misura = () => setTroncato(el.scrollHeight > el.clientHeight + 1)
    misura()
    if (typeof ResizeObserver !== 'function') return undefined
    const osservatore = new ResizeObserver(misura)
    osservatore.observe(el)
    return () => osservatore.disconnect()
  }, [ref, chiuso, testo])

  return troncato
}
