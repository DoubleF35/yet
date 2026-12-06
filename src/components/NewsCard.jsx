import { useCallback, useEffect, useState } from 'react'

import {
  mediaIdsOf,
  normalizeAttachments,
  safeFileSrc,
  safeImageSrc,
  safeUrl,
} from '../lib/attachments.js'
import { formatDate } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'
import Skeleton from './Skeleton.jsx'

import s from './NewsCard.module.css'

/* Oltre questa lunghezza il corpo viene mostrato tagliato in altezza, con
   "Leggi tutto" sotto. Il testo resta tutto nel DOM: si nasconde, non si
   tronca, così la ricerca del browser lo trova comunque. */
const CLAMP_OVER = 420

/* -------------------------------------------------------------------------
   QUANTE NOTIZIE SI VEDONO SUBITO

   Quattro: quella in evidenza, larga tutta la riga, e le tre sotto. E' una
   riga piena di tessere, e si capisce al volo che ce ne sono altre invece di
   trovarsi davanti un muro di dieci.

   Le altre arrivano a gruppi, premendo il bottone. Non e' un caricamento: le
   notizie ci sono gia' tutte, sono gia' state scaricate, e nasconderle costa
   zero richieste. E' solo quanto se ne vede.
   ------------------------------------------------------------------------- */
const NOTIZIE_PRIME = 4
const NOTIZIE_PASSO = 6

/**
 * Lo stato di "quante se ne vedono", condiviso fra la home e la pagina
 * Eventi.
 *
 * Sta qui e non in ognuna delle due pagine perche' le due liste devono
 * comportarsi allo stesso modo: scritto due volte, prima o poi uno dei due
 * numeri cambia e l'altro no.
 */
export function useNotizieVisibili(news = []) {
  const [quante, setQuante] = useState(NOTIZIE_PRIME)

  /* Se l'elenco si accorcia (una notizia tolta dal pannello, un cambio di
     filtro) si riparte dal principio: tenere "ne vedo 16" su una lista che
     adesso ne ha 5 vorrebbe dire lasciare a schermo un bottone che non fa
     niente. */
  useEffect(() => {
    setQuante((n) => (n > news.length ? NOTIZIE_PRIME : n))
  }, [news.length])

  const mostraAltre = useCallback(() => setQuante((n) => n + NOTIZIE_PASSO), [])

  const visibili = news.slice(0, quante)
  return { visibili, restanti: news.length - visibili.length, mostraAltre }
}

/** Il bottone sotto la griglia. Compare solo se c'e' davvero altro. */
export function AltreNotizie({ restanti, onClick }) {
  const { t } = useI18n()
  if (restanti <= 0) return null

  return (
    <div className={s.altreRiga}>
      <button type="button" className={s.altre} onClick={onClick}>
        {t(restanti === 1 ? 'notizie.mostraUnAltra' : 'notizie.mostraAltre', {
          n: Math.min(NOTIZIE_PASSO, restanti),
        })}
      </button>
    </div>
  )
}

/* =========================================================================
   La card di un evento.

   Estratta dalla Home perché ora la usano in due: la home ne mostra le prime
   tre come anteprima, la pagina Eventi le mostra tutte. Tenerne due copie
   avrebbe garantito solo che prima o poi divergessero.
   ========================================================================= */
export function NewsCard({ item, featured, media }) {
  const [expanded, setExpanded] = useState(false)
  const { lang, t } = useI18n()
  const body = String(item.body ?? '')
  const isLong = body.length > CLAMP_OVER

  /* Un allegato può essere un indirizzo incollato oppure un file caricato, e
     nel secondo caso il contenuto arriva da media/{id}. `sorgente` appiattisce
     i due casi in una cosa sola, così il rendering più sotto non deve sapere
     da dove viene niente.
     safeImageSrc / safeFileSrc ricontrollano SEMPRE, anche sul contenuto che
     arriva dal nostro database: è il controllo che protegge dai dati scritti
     prima che questa validazione esistesse, o messi a mano dalla console. */
  const allegati = normalizeAttachments(item.attachments).map((a) => {
    if (!a.mediaId) return { ...a, src: a.type === 'image' ? safeImageSrc(a.url) : safeUrl(a.url) }
    const m = media?.[a.mediaId]
    if (!m) return { ...a, src: null }
    return {
      ...a,
      src: a.type === 'image' ? safeImageSrc(m.dataUrl) : safeFileSrc(m.dataUrl),
      name: m.name,
    }
  })

  const immagini = allegati.filter((a) => a.type === 'image' && a.src)
  const link = allegati.filter((a) => a.type !== 'image' && a.src)

  return (
    /* L'id e' l'ancora delle righe della home: /eventi#notizia-<id>. */
    <article id={`notizia-${item.id}`} className={`${s.card} ${featured ? s.featured : ''}`.trim()}>
      {featured && <p className={s.badge}>{t('stati.inEvidenza')}</p>}

      {/* h2: l'h1 della pagina è il logo. */}
      <h2 className={s.cardTitle}>{item.title}</h2>

      <p className={s.cardMeta}>
        <span>{formatDate(item.createdAt, lang) ?? t('stati.inPubblicazione')}</span>
        {item.authorName ? (
          <>
            <span className={s.sep} aria-hidden="true">
              /
            </span>
            <span>{item.authorName}</span>
          </>
        ) : null}
      </p>

      <div className={`${s.body} ${isLong && !expanded ? s.bodyClamped : ''}`.trim()}>{body}</div>

      {isLong && (
        <button
          type="button"
          className={s.moreBtn}
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
        >
          {expanded ? t('stati.mostraMeno') : t('stati.leggiTutto')}
        </button>
      )}

      {/* Gli allegati ripassano da normalizeAttachments anche qui, in lettura.
          Non è una ripetizione inutile: è l'unico controllo che protegge dai
          dati scritti prima che la validazione esistesse, o messi a mano dalla
          console Firebase. Un `javascript:` finito in un href diventerebbe
          codice al primo clic, e il posto giusto per fermarlo è quello in cui
          l'URL viene usato. */}
      {immagini.length > 0 && (
        <div className={s.gallery}>
          {immagini.map((a) =>
            /* Le immagini ospitate altrove si aprono a dimensione piena in una
               scheda nuova. Quelle caricate da noi no: il loro `src` è un data
               URL, e un data URL dentro un href è una PAGINA che si apre con i
               permessi del nostro dominio. In un <img> è innocuo, in un link
               no, quindi lì il link non si mette proprio. */
            a.mediaId ? (
              <span className={s.shot} key={`media:${a.mediaId}`}>
                <img src={a.src} alt={a.label} loading="lazy" decoding="async" />
              </span>
            ) : (
              <a
                className={s.shot}
                key={a.src}
                href={a.src}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={a.src} alt={a.label} loading="lazy" decoding="async" />
                <span className="sr-only">{t('stati.dimensionePiena')}</span>
              </a>
            ),
          )}
        </div>
      )}

      {link.length > 0 && (
        <ul className={s.links}>
          {link.map((a) => (
            <li key={a.mediaId ? `media:${a.mediaId}` : a.src}>
              <a
                className={s.link}
                href={a.src}
                /* Un file caricato si scarica invece di aprirsi: `download`
                   suggerisce il nome giusto al posto di una stringa base64
                   lunga un chilometro. */
                {...(a.mediaId
                  ? { download: a.name || a.label }
                  : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <span className={s.linkIcon} aria-hidden="true" />
                <span className={s.linkLabel}>{a.label}</span>
                {!a.mediaId && <span className="sr-only">{t('stati.nuovaScheda')}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function NewsSkeleton({ featured }) {
  return (
    <div className={`${s.card} ${featured ? s.featured : ''}`.trim()} aria-hidden="true">
      <Skeleton height="1.75rem" width="70%" className={s.skelLine} />
      <Skeleton height="0.85rem" width="40%" className={s.skelLine} />
      <Skeleton height="0.85rem" count={4} className={s.skelLine} />
    </div>
  )
}