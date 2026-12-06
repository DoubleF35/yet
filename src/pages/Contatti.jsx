import { useCallback, useEffect, useId, useRef, useState } from 'react'

import Icona from '../components/Icona.jsx'
import { MappaConUnPosto } from '../components/MappaItalia.jsx'
import { CONTACT_EMAIL } from '../config/socials.js'
import { useI18n } from '../lib/i18n.jsx'
import { useSocials } from '../lib/socials.jsx'

import s from './Contatti.module.css'

/* Quanto resta a schermo il messaggio dopo il tentativo di copia.
   Abbastanza per leggerlo, non tanto da restare lì a distrarre. */
const FEEDBACK_MS = 3000

/* Il comune acceso sulla mappa, come lo chiama il dizionario dei comuni:
   in italiano anche quando la pagina è in inglese. Il nome scritto accanto
   invece arriva dal catalogo ("Turin"). */
const SEDE = 'Torino'

/**
 * Copia `text` negli appunti e dice se ci è riuscita.
 *
 * Perché non basta `navigator.clipboard.writeText`: l'API esiste solo in
 * contesti sicuri (https, o localhost). Aperto il sito in http semplice
 * un'anteprima su IP locale, una LAN - `navigator.clipboard` è `undefined`
 * e un bottone che chiama il metodo a occhi chiusi esplode e non fa niente.
 * Anche dove esiste può rifiutare: permesso negato, documento non a fuoco.
 *
 * Quindi: prima la strada buona, poi il ripiego con `execCommand`, che è
 * deprecato ma è l'unica cosa che funziona fuori dai contesti sicuri. Se
 * fallisce anche quello si ritorna `false` e la UI lo dice all'utente
 * invece di far finta di aver copiato.
 */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Nessun rethrow: scendiamo al ripiego qui sotto.
  }

  try {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    /* Fuori dallo schermo ma NON `display:none` né `hidden`: un elemento non
       renderizzato non è selezionabile e la copia non partirebbe. */
    field.style.position = 'fixed'
    field.style.top = '-2000px'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    // iOS ignora select() sui campi readonly: serve il range esplicito.
    field.setSelectionRange(0, text.length)
    const done = document.execCommand('copy')
    document.body.removeChild(field)
    return done
  } catch {
    return false
  }
}

/**
 * Tutti i modi per scriverci, come la tavola "Contatti — computer".
 *
 * La mail è la cosa principale: grande, con Scrivi e Copia. Accanto i
 * social col loro nome utente, così si sa dove si finisce prima di
 * cliccare. Sotto, da dove veniamo, con la mappa della vetrina e solo
 * Torino acceso.
 */
export default function Contatti() {
  const { t } = useI18n()
  const tuttiISocial = useSocials()

  // useId e non stringhe fisse: se un giorno questa pagina venisse montata
  // due volte (una sezione riusata altrove) gli id resterebbero unici.
  const mailHeadingId = useId()
  const socialsHeadingId = useId()
  const placeHeadingId = useId()

  // 'idle' | 'ok' | 'error', tre stati, perché "non riuscita" è un esito
  // possibile e va mostrato, non nascosto.
  const [copyState, setCopyState] = useState('idle')
  const feedbackTimer = useRef(null)
  const emailRef = useRef(null)

  /* Il titolo del documento aiuta chi tiene molte schede aperte e chi usa uno
     screen reader per orientarsi. Lo ripristiniamo allo smontaggio: senza il
     ripristino, uscendo da questa rotta il titolo resterebbe "Contatti" su
     tutte le pagine che non lo impostano. */
  useEffect(() => {
    const previous = document.title
    document.title = t('titoli.contatti')
    return () => {
      document.title = previous
    }
  }, [t])

  // Un timer in volo che scrive lo stato di un componente già smontato è un
  // warning e un piccolo leak: lo puliamo sempre.
  useEffect(() => () => clearTimeout(feedbackTimer.current), [])

  const handleCopy = useCallback(async () => {
    if (!CONTACT_EMAIL) return

    const done = await copyToClipboard(CONTACT_EMAIL)
    setCopyState(done ? 'ok' : 'error')

    /* Se la copia non è andata, selezioniamo noi l'indirizzo: così all'utente
       resta un solo gesto (Ctrl+C) invece di dover trascinare il mouse su un
       testo piccolo. Tutto dentro try: la Selection API non è disponibile in
       ogni contesto e questo è un extra, non deve rompere niente. */
    if (!done && emailRef.current) {
      try {
        const range = document.createRange()
        range.selectNodeContents(emailRef.current)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      } catch {
        // Pazienza: il messaggio di errore spiega comunque cosa fare.
      }
    }

    clearTimeout(feedbackTimer.current)
    feedbackTimer.current = setTimeout(() => setCopyState('idle'), FEEDBACK_MS)
  }, [])

  /* I canali vengono TUTTI da src/config/socials.js: aggiungerne uno è una
     riga in quel file, questa pagina non si tocca. La mail no: ha il suo
     riquadro qui accanto, e ripeterla nell'elenco sarebbe rumore.

     Difensivo di proposito: la pagina non deve andare in bianco se il file
     di configurazione è momentaneamente vuoto o mal formato. Solo http(s):
     sono link che si aprono in una scheda nuova. */
  const socials = (Array.isArray(tuttiISocial) ? tuttiISocial : []).filter(
    (item) => item && item.id !== 'email' && /^https?:\/\//i.test(item.href ?? ''),
  )

  /* Dal catalogo e non da config: in inglese la città si chiama "Turin", e un
     esonimo è testo da tradurre come il resto. */
  const city = t('community.citta')

  return (
    <>
      <header className={`${s.intestazione} container`}>
        <h1 className={s.titolo}>{t('contatti.titolo')}</h1>
        <p className={s.lead}>{t('contatti.lead')}</p>
      </header>

      <div className={`${s.canali} container`}>
        {/* La mail: il canale che vogliamo far notare di più. */}
        <section className={s.mail} aria-labelledby={mailHeadingId}>
          <h2 className={s.etichetta} id={mailHeadingId}>
            <Icona nome="email" size={18} />
            {t('contatti.mailTitolo')}
          </h2>

          {CONTACT_EMAIL ? (
            <>
              <p className={s.indirizzo}>
                <a className={s.indirizzoLink} href={`mailto:${CONTACT_EMAIL}`} ref={emailRef}>
                  {CONTACT_EMAIL}
                </a>
              </p>

              <div className={s.azioni}>
                <a className={s.scrivi} href={`mailto:${CONTACT_EMAIL}`}>
                  {t('contatti.scrivi')}
                </a>
                <button
                  type="button"
                  className={s.copia}
                  onClick={handleCopy}
                  aria-label={t('contatti.copiaAria', { email: CONTACT_EMAIL })}
                >
                  <Icona nome="copia" size={18} />
                  {t('contatti.copia')}
                </button>
              </div>

              {/* La regione live sta SEMPRE nel DOM, anche vuota: se la
                  montassimo solo al momento del messaggio, molti screen
                  reader non annuncerebbero nulla perché la regione non
                  esisteva prima del cambiamento. Per lo stesso motivo ha
                  un'altezza minima: il messaggio che appare non deve far
                  saltare in giù il resto della pagina. */}
              <p
                className={`${s.esito} ${copyState === 'error' ? s.esitoErrore : ''}`.trim()}
                role="status"
                aria-live="polite"
              >
                {copyState === 'ok' && t('contatti.copiato')}
                {copyState === 'error' && t('contatti.copiaFallita')}
              </p>
            </>
          ) : (
            <p className={s.mancante}>{t('contatti.mailMancante')}</p>
          )}
        </section>

        <section className={s.social} aria-labelledby={socialsHeadingId}>
          <h2 className={s.etichetta} id={socialsHeadingId}>
            {t('contatti.doveCiTrovi')}
          </h2>

          {socials.length > 0 ? (
            <ul className={s.lista}>
              {socials.map((item) => (
                <li key={item.id}>
                  <a className={s.riga} href={item.href} target="_blank" rel="noopener noreferrer">
                    <span className={s.rigaIcona}>
                      <Icona nome={item.id} size={20} />
                    </span>
                    <span className={s.rigaTesto}>
                      <span className={s.rigaNome}>{item.label || item.id}</span>
                      {item.handle && <span className={s.rigaHandle}>{item.handle}</span>}
                    </span>
                    <Icona nome="freccia-esterna" size={16} className={s.rigaFreccia} />
                    <span className="sr-only">{t('stati.nuovaScheda')}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.mancante}>{t('contatti.nessunCanaleTesto')}</p>
          )}
        </section>
      </div>

      {/* Dove siamo. Città e nulla più: un indirizzo preciso non c'è, e
          inventarlo sarebbe peggio che ometterlo. La città da sola però si
          legge come un filtro all'ingresso, quindi il raggio va detto nella
          stessa schermata. */}
      <section className={`${s.dove} container`} aria-labelledby={placeHeadingId}>
        <div className={s.doveTesto}>
          <p className={s.etichetta}>{t('contatti.doveSiamo')}</p>
          <h2 className={s.doveTitolo} id={placeHeadingId}>
            {t('contatti.partenza', { citta: city })}
          </h2>
          <p className={s.doveParagrafo}>{t('contatti.raggio', { citta: city })}</p>
          <p className={s.doveParagrafo}>{t('contatti.caffe', { citta: city })}</p>
        </div>
        <MappaConUnPosto citta={SEDE} etichetta={city} className={s.doveMappa} />
      </section>
    </>
  )
}
