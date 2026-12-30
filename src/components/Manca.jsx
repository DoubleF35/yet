import { Numero } from './SchedaVolume.jsx'

import s from './Manca.module.css'

/**
 * Un riquadro tratteggiato al posto di qualcosa che non c'e' ancora: la data
 * del prossimo incontro, la prima serata in una citta'.
 *
 * Diverso da EmptyState, che dice "qui non c'e' niente" in mezzo a un elenco:
 * questo tiene il posto di una cosa precisa, e accanto c'e' cosa fare perche'
 * succeda.
 *
 * @param {string}    [numero] il numero del volume che manca.
 * @param {ReactNode} titolo   di solito un <Yet>.
 * @param {ReactNode} azione   un bottone.
 */
export default function Manca({ numero = null, titolo, children, azione = null }) {
  return (
    <div className={`${s.manca} ${numero ? s.conNumero : ''}`.trim()}>
      {numero && <Numero n={numero} />}
      <div className={s.testo}>
        <div className={s.titolo}>{titolo}</div>
        {children && <p className={s.sotto}>{children}</p>}
      </div>
      {azione && <div className={s.azione}>{azione}</div>}
    </div>
  )
}
