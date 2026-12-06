import { useCallback, useRef, useState } from 'react'

import Icona from './Icona.jsx'
import Skeleton from './Skeleton.jsx'
import {
  normalizeAttachments,
  safeFileSrc,
  safeImageSrc,
  safeUrl,
} from '../lib/attachments.js'
import { formatDate } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'
import { useTroncato } from '../lib/troncato.js'

import s from './NewsCard.module.css'

/* -------------------------------------------------------------------------
   QUANTE NOTIZIE SI VEDONO SUBITO

   Quattro, due righe da due sul computer: si capisce al volo che ce ne sono
   altre invece di trovarsi davanti un muro di dieci.

   Le altre arrivano a gruppi, premendo il bottone. Non e' un caricamento: le
   notizie ci sono gia' tutte, sono gia' state scaricate, e nasconderle costa
   zero richieste. E' solo quanto se ne vede.
   ------------------------------------------------------------------------- */
const NOTIZIE_PRIME = 4
const NOTIZIE_PASSO = 6

/**
 * Lo stato di "quante se ne vedono".
 *
 * @param {object[]} news   tutte le notizie, gia' ordinate.
 * @param {number}   minimo almeno queste, anche se il bottone non e' stato
 *                          premuto: serve al link /eventi#notizia-<id>, che
 *                          deve trovare la sua notizia anche quando e' la
 *                          nona.
 */
export function useNotizieVisibili(news = [], minimo = 0) {
  const [quante, setQuante] = useState(NOTIZIE_PRIME)
  const limite = Math.max(quante, minimo)

  /* Se l'elenco si accorcia non serve ripartire da capo: le notizie
     visibili sono comunque al massimo quelle che ci sono, e il bottone
     sparisce da solo quando non resta niente da mostrare. */
  const mostraAltre = useCallback(() => setQuante(limite + NOTIZIE_PASSO), [limite])

  const visibili = news.slice(0, limite)
  return { visibili, restanti: news.length - visibili.length, mostraAltre }
}

/** Il bottone sotto la griglia. Compare solo se c'e' davvero altro. */
export function AltreNotizie({ restanti, onClick }) {
  const { t } = useI18n()
  if (restanti <= 0) return null

  return (
    <button type="button" className={s.altre} onClick={onClick}>
      {t(restanti === 1 ? 'notizie.mostraUnAltra' : 'notizie.mostraAltre', {
        n: Math.min(NOTIZIE_PASSO, restanti),
      })}
    </button>
  )
}

/**
 * Una notizia, come la scheda "notizia" della tavola Eventi: la data, il
 * titolo e due righe di testo. "Leggi tutto" la apre li' dov'e', con il
 * testo intero e gli allegati.
 *
 * Il testo chiuso e' TAGLIATO IN ALTEZZA, non accorciato: c'e' tutto nel DOM,
 * cosi' la ricerca del browser lo trova comunque e un lettore di schermo lo
 * legge intero.
 *
 * @param {boolean} aperta come si presenta all'inizio: aperta quando si
 *                         arriva da /eventi#notizia-<id>.
 */
export function NewsCard({ item, media, aperta: apertaAllInizio = false }) {
  const { lang, t } = useI18n()
  const [aperta, setAperta] = useState(apertaAllInizio)
  const corpoRef = useRef(null)

  const body = String(item.body ?? '').trim()
  const troncato = useTroncato(corpoRef, !aperta, body)

  /* Un allegato puo' essere un indirizzo incollato oppure un file caricato, e
     nel secondo caso il contenuto arriva da media/{id}. `src` appiattisce i
     due casi in una cosa sola, cosi' il disegno piu' sotto non deve sapere da
     dove viene niente.

     safeImageSrc / safeFileSrc ricontrollano SEMPRE, anche quello che arriva
     dal nostro database: e' l'unico controllo che protegge dai dati scritti
     prima che la validazione esistesse, o messi a mano dalla console. Un
     `javascript:` finito in un href diventerebbe codice al primo clic, e il
     posto giusto per fermarlo e' quello in cui l'URL viene usato. */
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
  const conAllegati = immagini.length + link.length > 0

  return (
    /* L'id e' l'ancora delle righe della home: /eventi#notizia-<id>.
       tabIndex -1 perche' la pagina ci possa portare il focus quando arriva
       da quel link, senza farne una tappa del tasto Tab. */
    <article
      id={`notizia-${item.id}`}
      className={s.card}
      tabIndex={-1}
      data-aperta={aperta || undefined}
    >
      <p className={s.data}>{formatDate(item.createdAt, lang) ?? t('stati.inPubblicazione')}</p>
      <h3 className={s.titolo}>{item.title}</h3>

      {body && (
        <div ref={corpoRef} className={`${s.corpo} ${aperta ? s.corpoAperto : ''}`.trim()}>
          {body}
        </div>
      )}

      {aperta && immagini.length > 0 && (
        <div className={s.immagini}>
          {immagini.map((a) =>
            /* Le immagini ospitate altrove si aprono a dimensione piena in una
               scheda nuova. Quelle caricate da noi no: il loro `src` e' un data
               URL, e un data URL dentro un href e' una PAGINA che si apre con i
               permessi del nostro dominio. In un <img> e' innocuo, in un link
               no, quindi li' il link non si mette proprio. */
            a.mediaId ? (
              <span className={s.immagine} key={`media:${a.mediaId}`}>
                <img src={a.src} alt={a.label} loading="lazy" decoding="async" />
              </span>
            ) : (
              <a
                className={s.immagine}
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

      {aperta && link.length > 0 && (
        <ul className={s.allegati}>
          {link.map((a) => (
            <li key={a.mediaId ? `media:${a.mediaId}` : a.src}>
              <a
                className={s.allegato}
                href={a.src}
                /* Un file caricato si scarica invece di aprirsi: `download`
                   suggerisce il nome giusto al posto di una stringa base64
                   lunga un chilometro. */
                {...(a.mediaId
                  ? { download: a.name || a.label }
                  : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <Icona nome={a.mediaId ? 'scarica' : 'link'} size={16} />
                <span className={s.allegatoNome}>{a.label}</span>
                {!a.mediaId && <span className="sr-only">{t('stati.nuovaScheda')}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}

      {(troncato || conAllegati || aperta) && (
        <button
          type="button"
          className={s.leggi}
          onClick={() => setAperta((prima) => !prima)}
          aria-expanded={aperta}
        >
          {aperta ? t('stati.mostraMeno') : t('stati.leggiTutto')}
        </button>
      )}
    </article>
  )
}

/** La sagoma di una notizia mentre arrivano: stessa cornice, stesse righe. */
export function NewsSkeleton() {
  return (
    <div className={s.card} aria-hidden="true">
      <Skeleton height="0.875rem" width="30%" />
      <Skeleton height="1.25rem" width="70%" />
      <Skeleton height="0.875rem" count={2} />
    </div>
  )
}
