import { useMemo, useState } from 'react'

import { numeroWhatsapp } from '../lib/candidature.js'
import { adminSalvaGruppo, estraiNumeri } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './GruppoWhatsApp.module.css'

/* =========================================================================
   IL GRUPPO WHATSAPP, NEL PANNELLO

   I NUMERI del gruppo: si incollano da dove capita, e servono SOLO qui, a
   riconoscere chi del gruppo si e' gia' candidato e chi no (gruppo/numeri,
   solo admin). Non compaiono su nessuna pagina pubblica: quelle persone non
   si sono iscritte al sito.

   Si apre dal bottone «Numeri del gruppo WhatsApp» in testa all'elenco delle
   candidature: serve di rado, quando cambia il gruppo, e chiuso non occupa
   spazio.
   ========================================================================= */
export default function GruppoWhatsApp({ gruppo, onSalvato, numeriCandidati }) {
  const { t } = useI18n()
  const [testo, setTesto] = useState('')
  const [stato, setStato] = useState(null) // null | salvo | salvato | errore
  const [errore, setErrore] = useState(null)

  const numeri = gruppo?.numeri ?? []
  /* I numeri del gruppo che non hanno ancora mandato una candidatura: e' la
     lista a cui scrivere. */
  const mancanti = useMemo(
    () => numeri.filter((n) => !numeriCandidati.has(n)),
    [numeri, numeriCandidati],
  )
  const nuovi = useMemo(() => estraiNumeri(testo), [testo])

  const salva = async () => {
    setStato('salvo')
    setErrore(null)
    try {
      /* I numeri incollati si AGGIUNGONO a quelli che c'erano: incollare una
         seconda pagina dell'elenco non deve cancellare la prima. */
      const tutti = [...new Set([...numeri, ...nuovi])]
      const salvato = await adminSalvaGruppo({ numeri: tutti })
      onSalvato(salvato)
      setTesto('')
      setStato('salvato')
    } catch (err) {
      setErrore(
        err?.code === 'permission-denied'
          ? t('gruppo.regole')
          : err?.message || t('candidaturePagina.operazioneFallita'),
      )
      setStato('errore')
    }
  }

  return (
    <section className={s.gruppo} aria-labelledby="gruppo-titolo">
      <div className={s.testa}>
        <h2 className={s.titolo} id="gruppo-titolo">
          {t('gruppo.titolo')}
        </h2>
        <p className={s.riassunto}>
          {t('gruppo.riassunto', {
            numeri: numeri.length,
            mancanti: mancanti.length,
          })}
        </p>
      </div>

      <p className={s.spiega}>{t('gruppo.spiega')}</p>

      <div className={s.campo}>
        <label className={s.etichetta} htmlFor="gruppo-numeri">
          {t('gruppo.incolla')}
        </label>
        {/* Numeri d'esempio col prefisso 300, che in Italia non e' di
            nessuno: un numero vero, anche d'esempio, e' il numero di
            qualcuno. */}
        <textarea
          className={s.area}
          id="gruppo-numeri"
          rows={4}
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          placeholder={'+39 300 000 0001\n+39 300 000 0002'}
          aria-describedby="gruppo-trovati"
        />
        <p className={s.aiuto} id="gruppo-trovati">
          {t('gruppo.trovati', { n: nuovi.length })}
        </p>
      </div>

      <div className={s.azioni}>
        <button
          className={s.salva}
          type="button"
          disabled={stato === 'salvo' || nuovi.length === 0}
          onClick={salva}
        >
          {stato === 'salvo' ? t('schedaCandidatura.salvo') : t('gruppo.salva')}
        </button>
        <span className={s.ok} role="status">
          {stato === 'salvato' && t('gruppo.salvato')}
        </span>
      </div>
      {errore && (
        <p className={s.errore} role="alert">
          {errore}
        </p>
      )}

      {mancanti.length > 0 && (
        <div className={s.mancanti}>
          <h3 className={s.sottotitolo}>{t('gruppo.mancantiTitolo', { n: mancanti.length })}</h3>
          <ul className={s.lista}>
            {mancanti.map((n) => (
              <li key={n}>
                <a
                  className={s.numero}
                  href={`https://wa.me/${numeroWhatsapp(n)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {n}
                  <span className="sr-only">{t('footer.nuovaScheda')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
