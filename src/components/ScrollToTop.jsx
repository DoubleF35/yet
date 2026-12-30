import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { prefersReducedMotion } from '../lib/motion.js'
import { passaggioInCorso } from '../lib/passaggio.js'

/**
 * Riporta in cima a ogni cambio di rotta, o al punto giusto se l'indirizzo
 * ne indica uno (/home#citta).
 *
 * Serve perché con un router client-side il browser non tocca lo scroll: chi
 * clicca "Membri" stando in fondo alla Home si ritrova a metà della pagina
 * nuova, e sembra che manchi del contenuto.
 *
 * Non renderizza niente: sta in App.jsx accanto alle Routes.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    /* Chi ha chiesto meno movimento non vuole vedere mezza pagina sfilare via:
       per lui il salto è istantaneo. Per tutti gli altri lo scorrimento
       morbido rende evidente che è cambiata la pagina, non solo il contenuto.

       Con un'ancora il salto è sempre istantaneo. Alcune (le notizie, gli
       incontri) puntano a qualcosa che arriva coi dati: lì a portarci è la
       pagina stessa, e uno scorrimento morbido ancora in corso la
       riporterebbe in cima. L'ancora si legge qui e non fra le dipendenze:
       un'ancora sulla stessa pagina, come lo skip-link verso #main, non deve
       far risalire niente.

       E istantaneo anche dentro un passaggio animato: a dire che la pagina e'
       cambiata ci pensa gia' lui. */
    const ancora = window.location.hash.slice(1)
    const bersaglio = ancora ? document.getElementById(ancora) : null
    if (bersaglio) return restaSu(bersaglio)

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion() || ancora || passaggioInCorso() ? 'instant' : 'smooth',
    })
    return undefined
  }, [pathname])

  return null
}

/* Quanto si aspetta che la pagina finisca di riempirsi. */
const ASSESTAMENTO = 3000

/**
 * Porta a un punto della pagina e ci resta mentre quello che sta sopra
 * arriva: nella home le persone e le foto compaiono dopo, e senza questo la
 * fascia delle citta' scivolerebbe giu' un attimo dopo averla raggiunta.
 *
 * Si ferma da solo dopo qualche secondo, o appena uno tocca la pagina: da li'
 * in poi comanda lui.
 */
function restaSu(el) {
  const vai = () => el.scrollIntoView({ block: 'start', behavior: 'instant' })
  vai()
  if (typeof ResizeObserver !== 'function') return undefined

  const occhio = new ResizeObserver(vai)
  occhio.observe(document.body)

  const gesti = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  const smetti = () => {
    occhio.disconnect()
    clearTimeout(fine)
    for (const gesto of gesti) window.removeEventListener(gesto, smetti)
  }
  const fine = setTimeout(smetti, ASSESTAMENTO)
  for (const gesto of gesti) window.addEventListener(gesto, smetti, { passive: true })
  return smetti
}
