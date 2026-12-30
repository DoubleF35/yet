import Lancetta from './Lancetta.jsx'
import { pezziDellaFrase } from '../config/frasi.js'

import s from './Frase.module.css'

/**
 * Una frase con le parole da cancellare: "~Non~ ho ~ancora~ vinto HackRome."
 *
 * Finche' `fatta` e' falso si legge com'e' scritta. Quando diventa vero la
 * barra del marchio cancella il "non" e poi l'"ancora", e in fondo arriva la
 * lancetta. Il posto della lancetta e' tenuto da subito, se no la frase
 * cambierebbe riga proprio mentre la si guarda.
 *
 * Si prende la grandezza da chi la contiene: qui dentro e' tutto in em, cosi'
 * la barra e' giusta a dodici pixel come a cento.
 *
 * @param {string}  testo  la frase, con ~ intorno alle parole da cancellare.
 * @param {boolean} fatta  se la barra e' passata.
 * @param {boolean} vuota  al posto della fine c'e' la riga da riempire.
 */
export default function Frase({ testo, fatta = false, vuota = false, className = '' }) {
  const pezzi = pezziDellaFrase(testo)
  const ultimo = pezzi.length - 1
  let barre = 0

  return (
    <span className={`${s.frase} ${fatta ? s.fatta : ''} ${className}`.trim()}>
      {pezzi.map((pezzo, i) => {
        if (pezzo.barrato) {
          barre += 1
          return (
            <span className={`${s.barrata} ${barre > 1 ? s.dopo : ''}`.trim()} key={i}>
              {pezzo.testo}
            </span>
          )
        }
        if (i !== ultimo || vuota) return pezzo.testo

        /* L'ultima parola e la lancetta vanno a capo insieme: da sola a
           inizio riga la lancetta sembrerebbe un errore. */
        const taglio = pezzo.testo.lastIndexOf(' ') + 1
        return (
          <span key={i}>
            {pezzo.testo.slice(0, taglio)}
            <span className={s.fine}>
              {pezzo.testo.slice(taglio)}
              <Lancetta className={s.segno} />
            </span>
          </span>
        )
      })}
      {vuota && <span className={s.riga} />}
    </span>
  )
}
