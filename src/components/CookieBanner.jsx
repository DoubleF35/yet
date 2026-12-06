import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useI18n } from '../lib/i18n.jsx'

import s from './CookieBanner.module.css'

/**
 * L'avviso sui cookie, la versione "Solo tecnici" del file Figma.
 *
 * NON CHIEDE UN CONSENSO, e non e' una dimenticanza. Le linee guida del
 * Garante (giugno 2021) chiedono il consenso preventivo solo per i cookie di
 * profilazione e per il tracciamento che non serve al funzionamento. Qui non
 * ce n'e': niente statistiche, niente pubblicita', niente widget di terzi.
 * Per i cookie tecnici basta informare, e questo riquadro informa: dice cosa
 * c'e' e porta all'informativa.
 *
 * SE UN GIORNO ARRIVANO LE STATISTICHE (o un pixel, una mappa incorporata, un
 * video di YouTube) questo riquadro non basta piu': serve la versione "Con
 * consenso" del file Figma, con Rifiuta e Accetta di pari peso, e niente
 * deve partire prima della scelta.
 *
 * Chi preme "Va bene" non lo rivede: la scelta sta in localStorage, ed e'
 * elencata nella tabella dell'informativa cookie. Ogni accesso allo storage
 * e' dentro un try: in una finestra anonima o con i dati dei siti bloccati il
 * browser lancia, e il riquadro deve restare chiudibile lo stesso, anche se
 * alla pagina dopo ricomparira'.
 */

const CHIAVE = 'yet_cookie_ok'

function giaLetto() {
  try {
    return window.localStorage.getItem(CHIAVE) === '1'
  } catch {
    return false
  }
}

export default function CookieBanner() {
  const { t } = useI18n()
  /* Letto subito e non in un effetto: il sito non ha rendering lato server,
     quindi non c'e' niente da riconciliare, e chi l'ha gia' chiuso non lo
     vede comparire e sparire. */
  const [aperto, setAperto] = useState(() => !giaLetto())

  if (!aperto) return null

  const chiudi = () => {
    try {
      window.localStorage.setItem(CHIAVE, '1')
    } catch {
      /* Storage bloccato: si chiude per questa pagina e basta. */
    }
    setAperto(false)
  }

  return (
    <section className={s.banner} aria-label={t('cookieBanner.etichetta')}>
      <p className={s.testo}>{t('cookieBanner.testo')}</p>
      <div className={s.azioni}>
        <button type="button" className={s.ok} onClick={chiudi}>
          {t('cookieBanner.ok')}
        </button>
        <Link to="/cookie" className={s.info}>
          {t('cookieBanner.informativa')}
        </Link>
      </div>
    </section>
  )
}
