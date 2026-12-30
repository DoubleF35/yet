import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import Icona from './Icona.jsx'
import { pezziDellaFrase } from '../config/frasi.js'
import { useAuth } from '../lib/auth.jsx'
import { toDate } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'
import { useMembri, useVicino } from '../lib/letture.js'
import { prefersReducedMotion } from '../lib/motion.js'
import {
  DURATA_BARRA,
  FORMATI,
  disegnaTessera,
  fileDellaTessera,
  preparaTessera,
} from '../lib/tessera.js'
import { dataDelVolume } from '../lib/volumi.js'

import s from './ToccaATe.module.css'

/**
 * "Tocca a te": la frase dell'apertura, ma di chi legge.
 *
 * Scrive cosa non ha ancora fatto e la tessera accanto si riempie. Quando
 * l'ha fatta mette la spunta, e la barra passa sulla sua frase. L'immagine si
 * scarica o si manda, senza un account.
 *
 * Sotto c'e' come si entra davvero: e' la stessa domanda, "e adesso?", e la
 * risposta e' il bottone.
 *
 * RESTA QUI. Quello che uno scrive sta nella memoria del suo browser
 * (`yet_tessera`, dichiarata nella pagina Cookie) e non va da nessun'altra
 * parte. Ci sta perche' il bello e' tornare dopo tre mesi e mettere la spunta.
 *
 * @param {number|null} iscritti quanti sono, per il numero in alto: a chi non
 *   e' dentro tocca il prossimo. Null finche' non si sa.
 */

const CHIAVE = 'yet_tessera'
const INIZI = ['ho', 'sono', 'abbiamo']
/* Le chiavi intere e non composte: cosi' si trovano cercandole. */
const FRASE = { ho: 'tessera.fraseHo', sono: 'tessera.fraseSono', abbiamo: 'tessera.fraseAbbiamo' }
const SOLO_INIZIO = { ho: 'tessera.ho', sono: 'tessera.sono', abbiamo: 'tessera.abbiamo' }
const ESEMPIO = {
  ho: 'tessera.esempioHo',
  sono: 'tessera.esempioSono',
  abbiamo: 'tessera.esempioAbbiamo',
}
const RESTO_MASSIMO = 70

const VUOTA = { nome: '', citta: '', inizio: 'ho', resto: '', fatta: false, fattaIl: null }

/* localStorage puo' LANCIARE, non solo tornare null (Safari in incognito,
   cookie bloccati). E quello che c'e' dentro puo' essere di chiunque: si
   prendono solo i campi che conosciamo, della forma che ci aspettiamo. */
function leggiSalvata() {
  try {
    const d = JSON.parse(window.localStorage.getItem(CHIAVE) ?? 'null')
    if (!d || typeof d !== 'object') return null
    const testo = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '')
    return {
      nome: testo(d.nome, 60),
      citta: testo(d.citta, 60),
      inizio: INIZI.includes(d.inizio) ? d.inizio : 'ho',
      resto: testo(d.resto, RESTO_MASSIMO),
      fatta: d.fatta === true,
      fattaIl: testo(d.fattaIl, 30) || null,
    }
  } catch {
    return null
  }
}

function salva(d) {
  try {
    window.localStorage.setItem(CHIAVE, JSON.stringify(d))
  } catch {
    // Non si puo' salvare: la tessera funziona lo stesso, per questa visita.
  }
}

export default function ToccaATe({ iscritti = null }) {
  const { t } = useI18n()
  const { profile } = useAuth()
  const dentro = profile?.status === 'approved' ? profile : null
  const [ref, vicino] = useVicino()

  const [salvata] = useState(leggiSalvata)
  const [dati, setDati] = useState(salvata ?? VUOTA)
  const [formato, setFormato] = useState('storie')

  /* Chi e' gia' dentro trova nome e citta' scritti. Solo se non ha una
     tessera sua: quello che ha scritto lui vince sempre. */
  const mancaNome = dati.nome === '' && dati.citta === ''
  useEffect(() => {
    if (!dentro || salvata || !mancaNome) return
    setDati((d) => ({
      ...d,
      nome: String(dentro.displayName ?? '').trim(),
      citta: String(dentro.location ?? '').trim(),
    }))
    // Una volta sola, quando arriva il profilo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dentro?.uid])

  const cambia = (pezzo) =>
    setDati((d) => {
      const nuovi = { ...d, ...pezzo }
      salva(nuovi)
      return nuovi
    })

  const numero = useNumero(dentro, iscritti, vicino)

  return (
    <section
      className={`${s.sezione} container`}
      id="tocca-a-te"
      aria-labelledby="tocca-titolo"
      ref={ref}
    >
      <div className={s.testa}>
        <h2 className={s.titolo} id="tocca-titolo">
          {t('tessera.titolo')}
        </h2>
        <p className={s.lead}>{t('tessera.lead')}</p>

        <form className={s.modulo} onSubmit={(e) => e.preventDefault()}>
          <fieldset className={s.gruppo}>
            <legend className={s.etichetta}>{t('tessera.inizio')}</legend>
            <div className={s.inizi}>
              {INIZI.map((inizio) => (
                <label
                  className={`${s.inizio} ${dati.inizio === inizio ? s.scelto : ''}`.trim()}
                  key={inizio}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="tessera-inizio"
                    checked={dati.inizio === inizio}
                    onChange={() => cambia({ inizio })}
                  />
                  {t(SOLO_INIZIO[inizio])}
                </label>
              ))}
            </div>
          </fieldset>

          <label className={s.campo}>
            <span className={s.etichetta}>{t('tessera.resto')}</span>
            <input
              className={s.input}
              type="text"
              value={dati.resto}
              maxLength={RESTO_MASSIMO}
              placeholder={t(ESEMPIO[dati.inizio])}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => cambia({ resto: e.target.value })}
            />
          </label>

          <div className={s.due}>
            <label className={s.campo}>
              <span className={s.etichetta}>{t('tessera.nome')}</span>
              <input
                className={s.input}
                type="text"
                value={dati.nome}
                maxLength={60}
                autoComplete="given-name"
                onChange={(e) => cambia({ nome: e.target.value })}
              />
            </label>
            <label className={s.campo}>
              <span className={s.etichetta}>{t('tessera.citta')}</span>
              <input
                className={s.input}
                type="text"
                value={dati.citta}
                maxLength={60}
                autoComplete="address-level2"
                onChange={(e) => cambia({ citta: e.target.value })}
              />
            </label>
          </div>

          <label className={s.fatta}>
            <input
              className={s.casella}
              type="checkbox"
              checked={dati.fatta}
              onChange={(e) =>
                cambia({
                  fatta: e.target.checked,
                  fattaIl: e.target.checked ? new Date().toISOString() : null,
                })
              }
            />
            {t('tessera.fatta')}
          </label>
        </form>
      </div>

      <Tessera
        dati={dati}
        formato={formato}
        onFormato={setFormato}
        numero={numero}
        dentro={dentro}
        attiva={vicino}
      />

      {!dentro && (
        <div className={s.entra}>
          <div>
            <p className={s.entraTitolo}>{t('tessera.passiTitolo')}</p>
            <p className={s.entraTesto}>{t('tessera.passi')}</p>
          </div>
          <Link className={s.primario} to="/join">
            {t('hero.entra')}
          </Link>
        </div>
      )}
    </section>
  )
}

/** L'anteprima, il formato e i bottoni. */
function Tessera({ dati, formato, onFormato, numero, dentro, attiva }) {
  const { lang, t } = useI18n()
  const canvas = useRef(null)
  const [pronta, setPronta] = useState(false)
  const [errore, setErrore] = useState(false)
  const file = useRef(null)
  const condivide = useCondivideFile()

  useEffect(() => {
    if (!attiva) return undefined
    let vivo = true
    preparaTessera()
      .catch((e) => console.warn('[YET] La tessera si disegna con i caratteri di ripiego.', e))
      .finally(() => vivo && setPronta(true))
    return () => {
      vivo = false
    }
  }, [attiva])

  const resto = dati.resto.trim().replace(/[.\s]+$/, '')
  const disegno = useMemo(() => {
    const frase = resto ? `${t(FRASE[dati.inizio], { resto })}.` : t(SOLO_INIZIO[dati.inizio])
    /* Una frase vuota non si puo' aver fatta: la spunta aspetta le parole. */
    const fatta = dati.fatta && resto !== ''
    const iscritto = dentro ? toDate(dentro.createdAt) : null
    return {
      frase,
      pezzi: pezziDellaFrase(frase),
      vuota: !resto,
      fatta,
      nome: dati.nome.trim(),
      citta: dati.citta.trim(),
      segnaposto: { nome: t('tessera.nomeVuoto'), citta: t('tessera.cittaVuota') },
      numero: numero
        ? t('tessera.numero', { n: String(numero).padStart(3, '0') })
        : t('tessera.senzaNumero'),
      stato: fatta
        ? t('tessera.fattoIl', { data: dataDelVolume(new Date(dati.fattaIl ?? Date.now()), false) })
        : iscritto
          ? t('tessera.dentro', { data: dataDelVolume(iscritto, false) })
          : t('tessera.fuori'),
    }
    // `lang` c'e' gia' dentro t.
  }, [dati, resto, numero, dentro, t])

  /* Il disegno. Quando arriva la spunta la barra passa davanti agli occhi di
     chi l'ha messa; ogni altra modifica si vede e basta. */
  const eraFatta = useRef(disegno.fatta)
  useEffect(() => {
    const el = canvas.current
    if (!el || !pronta) return undefined

    let giro = 0
    let attesa = 0
    let vivo = true
    file.current = null
    const finito = () => {
      disegnaTessera(el, disegno, formato, 1)
      /* L'immagine si prepara prima che la si chieda: `navigator.share` vuole
         essere chiamata dentro il clic, senza aspettare niente. */
      attesa = setTimeout(() => {
        fileDellaTessera(disegno, formato)
          .then((f) => {
            /* Chi intanto ha scritto un'altra lettera vuole quella dopo. */
            if (vivo) file.current = f
          })
          .catch(() => vivo && setErrore(true))
      }, 250)
    }

    const daAnimare = disegno.fatta && !eraFatta.current && !prefersReducedMotion()
    eraFatta.current = disegno.fatta
    if (daAnimare) {
      const inizio = performance.now()
      const passa = (ora) => {
        const passo = (ora - inizio) / DURATA_BARRA
        if (passo >= 1) {
          finito()
          return
        }
        disegnaTessera(el, disegno, formato, Math.max(0, passo))
        giro = requestAnimationFrame(passa)
      }
      giro = requestAnimationFrame(passa)
    } else {
      finito()
    }

    return () => {
      vivo = false
      cancelAnimationFrame(giro)
      clearTimeout(attesa)
    }
  }, [pronta, disegno, formato])

  const conFile = (cosa) => async () => {
    setErrore(false)
    try {
      const f = file.current ?? (await fileDellaTessera(disegno, formato))
      await cosa(f)
    } catch (e) {
      /* Chi chiude il foglio di sistema ha scelto, non e' un errore. */
      if (e?.name !== 'AbortError') setErrore(true)
    }
  }

  const { w, h } = FORMATI[formato]
  return (
    <div className={s.tessera}>
      <canvas
        className={s.canvas}
        ref={canvas}
        width={w}
        height={h}
        style={{ aspectRatio: `${w} / ${h}` }}
        role="img"
        aria-label={[
          `${t('tessera.anteprima')}: ${disegno.frase.replaceAll('~', '')}`,
          [disegno.nome, disegno.citta].filter(Boolean).join(', '),
          disegno.stato,
        ]
          .filter(Boolean)
          .join(' · ')}
      />

      <div className={s.comandi}>
        <div className={s.formati} role="group" aria-label={t('tessera.formato')}>
          {Object.keys(FORMATI).map((f) => (
            <button
              type="button"
              className={s.formato}
              aria-pressed={f === formato}
              onClick={() => onFormato(f)}
              key={f}
            >
              {t(f === 'storie' ? 'tessera.storie' : 'tessera.feed')}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={condivide ? s.testo : s.scuro}
          onClick={conFile(scarica)}
          disabled={!pronta}
        >
          <Icona nome="scarica" size={18} />
          {t('tessera.scarica')}
        </button>
        {condivide && (
          <button
            type="button"
            className={s.condividi}
            onClick={conFile((f) => navigator.share({ files: [f] }))}
            disabled={!pronta}
          >
            <Icona nome="condividi" size={18} />
            {t('tessera.condividi')}
          </button>
        )}
      </div>

      <p className={s.nota} role="status">
        {errore ? t('tessera.errore') : t('tessera.resta')}
      </p>
    </div>
  )
}

/**
 * Il numero in alto. A chi e' fuori tocca il prossimo; chi e' dentro ha il suo
 * posto nella fila, contando chi si e' iscritto prima.
 */
function useNumero(dentro, iscritti, vicino) {
  const { membri } = useMembri(vicino && dentro !== null)
  if (!dentro) return iscritti > 0 ? iscritti + 1 : null
  const mio = toDate(dentro.createdAt)
  if (!mio || !membri) return null
  const prima = membri.filter((m) => m.uid !== dentro.uid && m.createdAt && new Date(m.createdAt) < mio)
  return prima.length + 1
}

/** Se il telefono sa mandare un'immagine col suo foglio di condivisione. */
function useCondivideFile() {
  const [si] = useState(() => {
    try {
      /* Solo col dito: su un computer il foglio di sistema c'e' ma non e'
         quello che uno si aspetta, e scaricare e' piu' semplice. */
      if (!window.matchMedia?.('(pointer: coarse)').matches) return false
      return Boolean(
        navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }),
      )
    } catch {
      return false
    }
  })
  return si
}

function scarica(f) {
  const indirizzo = URL.createObjectURL(f)
  const a = document.createElement('a')
  a.href = indirizzo
  a.download = f.name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(indirizzo), 10_000)
}
