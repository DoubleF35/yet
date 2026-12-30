import { useCallback, useEffect, useId, useRef } from 'react'

import Icona from './Icona.jsx'
import Yet from './Yet.jsx'
import { useI18n } from '../lib/i18n.jsx'

import s from './Galleria.module.css'

/**
 * Le foto di una serata: il mosaico nella pagina e l'ingrandimento a tutto
 * schermo.
 *
 * I file li prepara `npm run foto` e li descrive src/data/gallerie.json: qui
 * dentro non si decide niente sulle immagini, si legge soltanto.
 *
 * DUE TIPI DI SCATTO, e la differenza si vede da un campo solo. Uno scatto che
 * ha `dataUrl` e' stato caricato dal pannello e sta tutto li' dentro; gli
 * altri sono file nel repo, con piu' misure fra cui scegliere. Mosaico e
 * ingrandimento non distinguono i due casi.
 *
 * Lo `srcset` offre solo le misure che ESISTONO davvero per quello scatto: una
 * foto piccola in partenza non ha la 1600, e prometterla al browser vorrebbe
 * dire un 404 al posto dell'immagine.
 */

/** Quante foto stanno nel mosaico: le tre righe della tavola Figma. */
export const NEL_MOSAICO = 7

/* Le righe del mosaico, come nella tavola: una larga e una stretta, tre
   uguali, una stretta e una larga. Sul telefono le righe si sciolgono in due
   colonne (vedi il CSS). */
const RIGHE = [
  { classe: s.rigaLargaStretta, celle: 2, alta: true },
  { classe: s.rigaTre, celle: 3, alta: false },
  { classe: s.rigaStrettaLarga, celle: 2, alta: true },
]

/**
 * Le righe per `n` foto. Quando ne mancano per completare una riga, l'ultima
 * si allarga invece di lasciare un buco: una foto sola prende tutta la
 * larghezza, due si dividono a meta'.
 */
function righeDelMosaico(n) {
  const righe = []
  let usate = 0
  for (const riga of RIGHE) {
    const resto = n - usate
    if (resto <= 0) break
    const completa = resto >= riga.celle
    const quante = completa ? riga.celle : resto
    righe.push({
      classe: completa ? riga.classe : quante === 1 ? s.rigaUna : s.rigaDue,
      alta: completa ? riga.alta : quante === 1 || riga.alta,
      da: usate,
      quante,
    })
    usate += quante
  }
  return righe
}

/**
 * Il mosaico, con il titolo e il conteggio.
 *
 * @param {object[]} scatti    tutte le foto della serata, nell'ordine
 *                             dell'ingrandimento.
 * @param {object}   copertina la foto gia' mostrata in cima alla pagina: nel
 *                             mosaico non si ripete, nell'ingrandimento si'.
 * @param {(indice: number) => void} onApri apre l'ingrandimento.
 * @param {'attesa' | 'errore' | 'pronto'} stato la lettura delle foto
 *                             caricate dal pannello, per quando non ce ne
 *                             sono altre: "non ci sono" e "non lo so ancora"
 *                             non sono la stessa frase.
 */
export default function Galleria({
  slug,
  scatti = [],
  copertina = null,
  onApri,
  stato = 'pronto',
  onRiprova,
  classe = '',
}) {
  const { t } = useI18n()
  const titoloId = useId()
  const quante = scatti.length

  const mostrate = scatti
    .map((scatto, indice) => ({ scatto, indice }))
    .filter(({ scatto }) => scatto !== copertina)
    .slice(0, NEL_MOSAICO)
  const restanti = quante - mostrate.length - (scatti.includes(copertina) ? 1 : 0)

  /* La sola copertina: e' gia' in cima, un mosaico vuoto qui non dice niente. */
  if (quante > 0 && mostrate.length === 0) return null

  return (
    <section className={`${s.galleria} ${classe}`.trim()} aria-labelledby={titoloId}>
      <div className={s.testata}>
        <h2 className={s.titolo} id={titoloId}>
          {t('galleria.titolo')}
        </h2>
        {quante > 0 && (
          <p className={s.conta}>
            {t(quante === 1 ? 'galleria.unaFoto' : 'galleria.tanteFoto', { n: quante })}
            <span className={s.suggerimentoTocco}> · {t('galleria.toccaPerIngrandire')}</span>
            <span className={s.suggerimentoClic}> · {t('galleria.cliccaPerIngrandire')}</span>
          </p>
        )}
      </div>

      {quante === 0 ? (
        <SenzaFoto stato={stato} onRiprova={onRiprova} />
      ) : (
        <div className={s.mosaico}>
          {righeDelMosaico(mostrate.length).map((riga) => (
            <div
              className={`${s.riga} ${riga.classe} ${riga.alta ? s.rigaAlta : s.rigaBassa}`}
              key={riga.da}
            >
              {mostrate.slice(riga.da, riga.da + riga.quante).map(({ scatto, indice }, i, celle) => (
                <button
                  type="button"
                  className={`${s.cella} ${
                    /* Sul telefono, in due colonne, l'ultima foto rimasta da
                       sola prende tutta la riga. */
                    riga.da + i === mostrate.length - 1 && mostrate.length % 2 === 0 ? s.cellaSola : ''
                  }`.trim()}
                  key={scatto.id}
                  onClick={() => onApri(indice)}
                  /* Il nome accessibile: la descrizione se c'e', altrimenti la
                     posizione. Un bottone che si chiama solo "immagine" non
                     dice niente a chi naviga a voce. */
                  aria-label={
                    scatto.alt
                      ? t('galleria.apriConAlt', { alt: scatto.alt, n: indice + 1, tot: quante })
                      : t('galleria.apri', { n: indice + 1, tot: quante })
                  }
                >
                  <Foto
                    slug={slug}
                    scatto={scatto}
                    sizes={
                      celle.length === 1
                        ? '(min-width: 80rem) 75rem, 100vw'
                        : '(min-width: 80rem) 50rem, (min-width: 48rem) 66vw, 100vw'
                    }
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {restanti > 0 && (
        <button type="button" className={s.tutte} onClick={() => onApri(0)}>
          {t('galleria.guardaTutte', { n: quante })}
        </button>
      )}
    </section>
  )
}

/** Il posto delle foto quando non ce ne sono: in arrivo, in errore, o non ancora. */
function SenzaFoto({ stato, onRiprova }) {
  const { t } = useI18n()

  /* Finche' la lettura e' in corso non si dice "non ci sono": per una serata
     con le sole foto caricate dal pannello sarebbe falso per un secondo, e
     falso per sempre a chi la rete la perde proprio li'. */
  if (stato === 'attesa') {
    return (
      <p className={s.vuoto} role="status">
        {t('evento.caricoFoto')}
      </p>
    )
  }

  if (stato === 'errore') {
    return (
      <div className={s.vuoto} role="alert">
        <p>{t('evento.erroreFoto')}</p>
        {onRiprova && (
          <button type="button" className={s.riprova} onClick={onRiprova}>
            {t('evento.riprova')}
          </button>
        )}
      </div>
    )
  }

  return <Yet className={s.vuoto}>{t('evento.senzaFoto')}</Yet>
}

/**
 * Le foto a tutto schermo, con le frecce.
 *
 * E' un <dialog> vero e non un div: la trappola del focus, Esc per chiudere e
 * il resto della pagina reso inerte li porta gia' il browser. Lo stato lo
 * tiene chi lo usa, cosi' lo possono aprire tanto il mosaico quanto la
 * copertina in cima alla pagina.
 *
 * @param {number | null} indice  la foto aperta, o null se e' chiuso.
 * @param {Function}      onCambia il setter di `indice` (accetta anche una
 *                                 funzione, come quello di useState).
 * @param {string | null} credito  "Foto di ...": resta sempre visibile,
 *                                 come chiedono le note della tavola.
 */
export function Ingrandimento({ slug, scatti = [], indice, onCambia, credito = null }) {
  const { t } = useI18n()
  const dialogRef = useRef(null)
  const chiudiRef = useRef(null)
  const tocco = useRef(null)
  const quante = scatti.length
  const aperto = indice !== null && indice < quante

  const chiudi = useCallback(() => onCambia(null), [onCambia])

  const scorri = useCallback(
    (passo) =>
      /* Gira in tondo: dall'ultima si torna alla prima. Toglie il vicolo
         cieco dell'ultima foto con la freccia spenta. */
      onCambia((i) => (i === null ? i : (i + passo + quante) % quante)),
    [onCambia, quante],
  )

  /* showModal() e close() non si possono chiamare nel render: sono effetti
     sul DOM. Qui lo stato React comanda e il dialog lo segue. */
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (aperto && !d.open) {
      d.showModal()
      chiudiRef.current?.focus()
    }
    if (!aperto && d.open) d.close()
  }, [aperto])

  /* La pagina sotto non scorre mentre si guardano le foto: con la rotella
     sopra l'ingrandimento si muoverebbe quella, alle spalle. */
  useEffect(() => {
    if (!aperto) return undefined
    const radice = document.documentElement
    const prima = radice.style.overflow
    radice.style.overflow = 'hidden'
    return () => {
      radice.style.overflow = prima
    }
  }, [aperto])

  /* Le frecce della tastiera. Esc lo gestisce gia' il dialog da solo. */
  useEffect(() => {
    if (!aperto) return undefined
    const suTasto = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        scorri(1)
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        scorri(-1)
      }
    }
    document.addEventListener('keydown', suTasto)
    return () => document.removeEventListener('keydown', suTasto)
  }, [aperto, scorri])

  const corrente = aperto ? scatti[indice] : null

  return (
    <dialog
      className={s.dialogo}
      ref={dialogRef}
      /* Esc chiude il dialog da solo: l'evento `close` va ascoltato comunque,
         o lo stato React resterebbe a credere che sia ancora aperto. */
      onClose={chiudi}
      aria-label={t('galleria.titolo')}
    >
      {corrente && (
        <div className={s.dialogoCorpo}>
          <div className={s.dialogoBarra}>
            <p className={s.dialogoPosizione} aria-live="polite">
              {t('galleria.posizione', { n: indice + 1, tot: quante })}
            </p>
            <button
              type="button"
              className={s.dialogoChiudi}
              onClick={chiudi}
              ref={chiudiRef}
              aria-label={t('galleria.chiudi')}
            >
              <Icona nome="chiudi" size={22} />
            </button>
          </div>

          <figure
            className={s.dialogoFigura}
            /* Sul telefono si scorre col dito: un trascinamento orizzontale
               di almeno 48px passa alla foto accanto. */
            onPointerDown={(e) => {
              tocco.current = e.pointerType === 'mouse' ? null : e.clientX
            }}
            onPointerUp={(e) => {
              if (tocco.current === null) return
              const dx = e.clientX - tocco.current
              tocco.current = null
              if (Math.abs(dx) >= 48) scorri(dx < 0 ? 1 : -1)
            }}
          >
            <img
              className={s.dialogoFoto}
              key={corrente.id}
              src={corrente.dataUrl ?? urlFoto(slug, corrente, misuraPiuGrande(corrente))}
              alt={corrente.alt || t('galleria.senzaDidascalia', { n: indice + 1 })}
              width={corrente.w}
              height={corrente.h}
              decoding="async"
            />
            {(corrente.alt || credito) && (
              <figcaption className={s.dialogoDidascalia}>
                {corrente.alt && <span aria-hidden="true">{corrente.alt}</span>}
                {credito && <span className={s.dialogoCredito}>{credito}</span>}
              </figcaption>
            )}
          </figure>

          {quante > 1 && (
            <>
              <button
                type="button"
                className={`${s.freccia} ${s.frecciaPrima}`}
                onClick={() => scorri(-1)}
                aria-label={t('galleria.precedente')}
              >
                <Icona nome="freccia-sx" size={22} />
              </button>
              <button
                type="button"
                className={`${s.freccia} ${s.frecciaDopo}`}
                onClick={() => scorri(1)}
                aria-label={t('galleria.successiva')}
              >
                <Icona nome="freccia-dx" size={22} />
              </button>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}

/** L'indirizzo di una misura. BASE_URL perche' un giorno il sito potrebbe non stare in radice. */
export function urlFoto(slug, scatto, misura) {
  return `${import.meta.env.BASE_URL}eventi/${slug}/${scatto.base}-${misura}.webp`
}

function misuraPiuGrande(scatto) {
  const m = scatto.misure ?? []
  return m.length > 0 ? m[m.length - 1] : 800
}

/**
 * Una foto con tutte le sue misure. La usano anche la home, la pagina Eventi
 * e la copertina della pagina della serata.
 *
 * Le misure vere (width e height) stanno sempre sul tag: il browser tiene il
 * posto prima che la foto arrivi, e la pagina non salta.
 */
export function Foto({ slug, scatto, grande = false, priorita = false, classe = '', sizes = null }) {
  /* Una foto caricata dal pannello non ha file ne' misure: e' un'unica
     immagine dentro il documento, gia' compressa al caricamento. Niente
     srcset, perche' non c'e' una seconda misura da offrire. */
  if (scatto.dataUrl) {
    return (
      <img
        className={`${s.foto} ${classe}`.trim()}
        src={scatto.dataUrl}
        alt={scatto.alt || ''}
        width={scatto.w}
        height={scatto.h}
        loading={priorita ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priorita ? 'high' : 'auto'}
      />
    )
  }

  const misure = scatto.misure ?? [800]
  const srcSet = misure.map((m) => `${urlFoto(slug, scatto, m)} ${m}w`).join(', ')

  return (
    <img
      className={`${s.foto} ${classe}`.trim()}
      src={urlFoto(slug, scatto, misure[0])}
      srcSet={srcSet}
      /* Chi impagina la foto sa quanto e' larga: se lo dice, vince. */
      sizes={
        sizes ??
        (grande
          ? '(min-width: 60rem) 34rem, (min-width: 40rem) 50vw, 100vw'
          : '(min-width: 60rem) 17rem, (min-width: 40rem) 25vw, 50vw')
      }
      alt={scatto.alt || ''}
      width={scatto.w}
      height={scatto.h}
      loading={priorita ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priorita ? 'high' : 'auto'}
    />
  )
}
