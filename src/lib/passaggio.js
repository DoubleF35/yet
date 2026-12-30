import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'

import { prefersReducedMotion } from './motion.js'

/**
 * Il passaggio da una scheda alla sua pagina: la foto che hai toccato cresce
 * fino al suo posto nel profilo, il nome della citta' diventa il titolo della
 * sua pagina, il numero del Volume quello grande in cima al racconto.
 *
 * Lo fa il browser (View Transitions): fotografa il pezzo, la pagina cambia,
 * lo ritrova e lo porta al posto nuovo. Qui si dice solo QUALE pezzo, con un
 * nome. Alla partenza ce l'ha la scheda toccata e nessun'altra; all'arrivo
 * glielo da' il CSS della pagina nuova, con una regola cosi':
 *
 *     :global(:root[data-passaggio='foto']) .foto {
 *       view-transition-name: foto;
 *     }
 *
 * Vale solo mentre si passa: due pezzi con lo stesso nome nella stessa
 * pagina, e il browser rinuncia a tutto il passaggio.
 *
 * QUANDO NON SI PUO' il link resta un link: il browser non lo sa fare, chi
 * guarda ha chiesto meno movimento, il link si apre in un'altra scheda. E
 * serve che la pagina d'arrivo sappia gia' cosa disegnare, senza aspettare la
 * rete: a quello pensa chi chiama (vedi SchedaMembro).
 *
 * Com'e' il movimento lo dice global.css.
 */

let inCorso = false
let ultimo = null

/** Vero mentre la pagina nuova prende il posto della vecchia. Lo chiede
    ScrollToTop: li' in cima ci si va di colpo, o il pezzo arriverebbe in un
    punto che si sta ancora muovendo. */
export function passaggioInCorso() {
  return inCorso
}

/**
 * @returns {(evento: MouseEvent, a: string, nome: string, pezzo: Element) => void}
 *   da chiamare nell'onClick di un <Link>. Se il passaggio si puo' fare se ne
 *   occupa lei, altrimenti lascia fare al link.
 */
export function usePassaggio() {
  const naviga = useNavigate()

  return useCallback(
    (evento, a, nome, pezzo) => {
      const altraScheda = evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey
      if (evento.defaultPrevented || evento.button !== 0 || altraScheda) return
      if (!pezzo || typeof document.startViewTransition !== 'function') return
      if (prefersReducedMotion()) return
      evento.preventDefault()

      const radice = document.documentElement
      radice.dataset.passaggio = 'via'
      pezzo.style.viewTransitionName = nome

      const passaggio = document.startViewTransition(() => {
        pezzo.style.viewTransitionName = ''
        radice.dataset.passaggio = nome
        inCorso = true
        /* flushSync: la pagina nuova deve essere disegnata quando questa
           funzione finisce, perche' e' li' che il browser guarda dov'e'
           finito il pezzo. Vuole il router senza transizioni di React, vedi
           useTransitions in main.jsx. */
        try {
          flushSync(() => naviga(a))
        } finally {
          inCorso = false
        }
      })
      ultimo = passaggio

      const pulisci = () => {
        if (ultimo === passaggio) delete radice.dataset.passaggio
      }
      passaggio.finished.then(pulisci, pulisci)
      /* Se il browser salta l'animazione (scheda nascosta, un altro passaggio
         partito sopra) la pagina e' cambiata lo stesso: non e' un errore. */
      passaggio.ready.catch(() => {})
    },
    [naviga],
  )
}
