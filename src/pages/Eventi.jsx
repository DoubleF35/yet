import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { Foto } from '../components/Galleria.jsx'
import Icona from '../components/Icona.jsx'
import {
  AltreNotizie,
  NewsCard,
  NewsSkeleton,
  useNotizieVisibili,
} from '../components/NewsCard.jsx'
import { NessunIncontroInArrivo } from '../components/Serate.jsx'
import { mediaIdsOf, safeUrl } from '../lib/attachments.js'
import {
  formatDateLong,
  formatMeetupDate,
  getMedia,
  listenNews,
  meetupDateParts,
} from '../lib/db.js'
import { useAuth } from '../lib/auth.jsx'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { unisciSerate, useGallerieCaricate, useIncontri } from '../lib/serate.js'
import { useTroncato } from '../lib/troncato.js'

import s from './Eventi.module.css'

/**
 * Tutto quello che succede in YET, come la tavola "Eventi — computer".
 *
 * L'ordine e' quello delle note del file Figma: prima gli incontri in
 * programma, poi quelli gia' fatti, poi le notizie. Chi apre questa pagina
 * vuole sapere prima di tutto quando ci si vede.
 *
 * Le serate gia' fatte arrivano col bundle (config/eventi.js) e si vedono
 * anche se Firestore non risponde; gli incontri e le notizie arrivano dopo.
 */
export default function Eventi() {
  const { t } = useI18n()
  const incontri = useIncontri()
  const caricate = useGallerieCaricate()
  const serate = unisciSerate(incontri.passati)

  /* `t` fra le dipendenze: cambiando lingua l'effetto rigira e la linguetta
     del browser si riscrive. */
  useEffect(() => {
    const prima = document.title
    document.title = t('titoli.eventi')
    return () => {
      document.title = prima
    }
  }, [t])

  return (
    <>
      <header className={`${s.intestazione} container`}>
        <h1 className={s.titolo}>{t('eventi.titolo')}</h1>
        <p className={s.lead}>{t('eventi.lead')}</p>
      </header>

      <AlPannello />

      <Prossimi stato={incontri.stato} prossimi={incontri.prossimi} />
      <GiaFatti serate={serate} caricate={caricate} />
      {/* Le notizie scendono fino a quella dell'ancora solo quando sopra non
          cambia piu' niente: altrimenti gli incontri, arrivando dopo, la
          spingerebbero di nuovo fuori dallo schermo. */}
      <Notizie sopraPronto={incontri.stato !== 'caricamento'} />
      <Organizza />
    </>
  )
}

/* Gli incontri si scrivono dal pannello («Eventi e foto»), non da qui: la
   pagina pubblica resta quella che vedono tutti. Agli admin una riga sola,
   per arrivarci in un tocco. */
function AlPannello() {
  const { isAdmin } = useAuth()
  const { t } = useI18n()
  if (!isAdmin) return null
  return (
    <p className={`${s.alPannello} container`}>
      <Link className={s.alPannelloLink} to="/admin/eventi">
        <Icona nome="matita" size={16} />
        {t('eventi.alPannello')}
      </Link>
    </p>
  )
}

/* -------------------------------------------------------------------------
   Prossimi incontri
------------------------------------------------------------------------- */

const ANCORA_INCONTRO = '#incontro-'

/** L'id dell'incontro in /eventi#incontro-<id>, o null. */
function incontroDellAncora(hash) {
  if (!hash.startsWith(ANCORA_INCONTRO)) return null
  try {
    return decodeURIComponent(hash.slice(ANCORA_INCONTRO.length)) || null
  } catch {
    return null
  }
}

function Prossimi({ stato, prossimi }) {
  const { t } = useI18n()
  const { hash } = useLocation()

  /* /eventi#incontro-<id>, dal riquadro della home o da un link
     condiviso: quell'incontro si vede col testo intero e la pagina scende
     fino a lui. */
  const cercato = incontroDellAncora(hash)
  const pronto = stato !== 'caricamento'
  const trovato = pronto && prossimi.some((m) => m.id === cercato)

  const raggiunto = useRef(null)
  useEffect(() => {
    if (!trovato || raggiunto.current === cercato) return
    const el = document.getElementById(`incontro-${cercato}`)
    if (!el) return
    raggiunto.current = cercato
    el.scrollIntoView({ block: 'start' })
    el.focus({ preventScroll: true })
  }, [cercato, trovato])

  return (
    <section
      className={`${s.prossimi} container`}
      aria-labelledby="prossimi-titolo"
      aria-busy={!pronto}
    >
      <h2 className={s.titoloSezione} id="prossimi-titolo">
        {t('incontri.prossimi')}
      </h2>

      {!pronto ? (
        /* Finche' la lettura non e' finita non si dice "non ce ne sono": per
           chi apre la pagina il giorno dell'annuncio sarebbe falso. */
        <div className={s.prossimoSagoma} aria-hidden="true" />
      ) : prossimi.length > 0 ? (
        <ul className={s.prossimiLista}>
          {prossimi.map((incontro) => (
            <li key={incontro.id}>
              <Prossimo incontro={incontro} aperto={incontro.id === cercato} />
            </li>
          ))}
        </ul>
      ) : (
        /* Anche quando la lettura non riesce: dove li annunciamo resta vero. */
        <NessunIncontroInArrivo />
      )}
    </section>
  )
}

/**
 * Un incontro in programma: il riquadro scuro con la data, il testo e
 * Iscriviti.
 *
 * Il testo chiuso mostra le prime righe; "Leggi tutto" lo apre li' dov'e'.
 * Come nelle notizie e' tagliato in altezza e non accorciato: c'e' tutto nel
 * DOM, e un lettore di schermo lo legge intero.
 *
 * @param {boolean} aperto come si presenta all'inizio: aperto quando si
 *                         arriva da /eventi#incontro-<id>.
 */
function Prossimo({ incontro, aperto: apertoAllInizio = false }) {
  const { lang, t } = useI18n()
  const [aperto, setAperto] = useState(apertoAllInizio)
  const corpoRef = useRef(null)

  const body = String(incontro.body ?? '').trim()
  /* Chiuso, le righe vuote fra i paragrafi spariscono: le tre righe che si
     vedono sono tutte testo, e i ritorni a capo di una scaletta restano. */
  const bodyChiuso = body.replace(/\n(?:[ \t]*\n)+/g, '\n')
  const troncato = useTroncato(corpoRef, !aperto, body)

  const quando = incontro._quando ?? incontro.startsAt
  const parti = meetupDateParts(quando, lang)
  /* La fine c'e' solo negli incontri scritti nel codice: "16:30–18:30". */
  const fine = incontro.endsAt ? meetupDateParts(incontro.endsAt, lang)?.ora : null
  const ora = parti && (fine ? `${parti.ora}\u2013${fine}` : parti.ora)
  const sopra = [incontro.place, ora].filter(Boolean).join(' · ')
  /* Gia' controllato quando l'incontro e' stato salvato; si ricontrolla qui
     perche' e' il punto in cui l'indirizzo finisce in un href. */
  const iscrizione = safeUrl(incontro.url)

  return (
    /* L'id e' l'ancora: /eventi#incontro-<id>. tabIndex -1 perche' la
       pagina ci possa portare il focus quando arriva da quel link, senza
       farne una tappa del tasto Tab. */
    <article
      id={`incontro-${incontro.id}`}
      tabIndex={-1}
      className={`${s.prossimo} ${body ? '' : s.prossimoSenzaCorpo}`.trim()}
      data-aperto={aperto || undefined}
    >
      {parti && (
        <p className={s.data}>
          {/* A voce la data intera; a vedersi, i tre pezzi uno sotto l'altro. */}
          <span className="sr-only">{formatMeetupDate(quando, lang)}</span>
          <span className={s.dataSettimana} aria-hidden="true">
            {parti.settimana}
          </span>
          <span className={s.dataGiorno} aria-hidden="true">
            {parti.giorno}
          </span>
          <span className={s.dataMese} aria-hidden="true">
            {parti.mese}
          </span>
        </p>
      )}

      <div className={s.prossimoTesta}>
        {sopra && <p className={s.prossimoSopra}>{sopra}</p>}
        <h3 className={s.prossimoTitolo}>{incontro.title}</h3>
      </div>

      {body && (
        <div className={s.prossimoCorpo}>
          <div
            ref={corpoRef}
            className={`${s.prossimoTesto} ${aperto ? s.prossimoTestoAperto : ''}`.trim()}
          >
            {aperto ? body : bodyChiuso}
          </div>
          {(troncato || aperto) && (
            <button
              type="button"
              className={s.prossimoLeggi}
              onClick={() => setAperto((prima) => !prima)}
              aria-expanded={aperto}
            >
              {aperto ? t('stati.mostraMeno') : t('stati.leggiTutto')}
            </button>
          )}
        </div>
      )}

      {iscrizione && (
        <a className={s.iscriviti} href={iscrizione} target="_blank" rel="noopener noreferrer">
          {t('incontri.iscriviti')}
          <Icona nome="freccia-dx" size={20} />
          <span className="sr-only">{t('stati.nuovaScheda')}</span>
        </a>
      )}
    </article>
  )
}

/* -------------------------------------------------------------------------
   Gia' fatti
------------------------------------------------------------------------- */

function GiaFatti({ serate, caricate }) {
  const { t } = useI18n()
  if (serate.length === 0) return null

  return (
    <section className={`${s.fatti} container`} aria-labelledby="fatti-titolo">
      <div className={s.fattiTestata}>
        <h2 className={s.titoloSezione} id="fatti-titolo">
          {t('incontri.giaFatti')}
        </h2>
        <p className={s.conta}>
          {t(serate.length === 1 ? 'eventi.unIncontro' : 'eventi.tantiIncontri', {
            n: serate.length,
          })}
        </p>
      </div>

      <ul className={s.serate}>
        {serate.map((serata) => (
          <li key={serata.chiave}>
            <Serata serata={serata} caricata={caricate[serata.meetupId] ?? null} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Una serata gia' fatta. Tutta la riga porta alla sua pagina, ma il link e'
 * uno solo, il titolo: chi naviga con Tab o per link sente "YET x Wave" una
 * volta, non tre. "Guarda la serata" e la foto sono la stessa porta, per chi
 * usa il mouse.
 */
function Serata({ serata, caricata }) {
  const { lang, t } = useI18n()

  const meta = [formatDateLong(serata.quando, lang), serata.citta].filter(Boolean).join(' · ')
  const dove = [serata.luogo, serata.indirizzo].filter(Boolean).join(' · ')
  const foto = serata.fotoNeiFile + (caricata?.quante ?? 0)
  const link = serata.slug ? `/eventi/${serata.slug}` : null

  return (
    <article className={`${s.serata} ${link ? s.serataConLink : ''}`.trim()}>
      {/* La foto e' decorazione accanto al titolo: la descrizione vera degli
          scatti sta nella pagina della serata. */}
      <div className={s.serataFoto} aria-hidden="true">
        {caricata?.copertina ? (
          <img
            className={s.serataImg}
            src={caricata.copertina.dataUrl}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : serata.copertinaFile ? (
          <Foto
            slug={serata.slug}
            scatto={serata.copertinaFile}
            classe={s.serataImg}
            sizes="(min-width: 60rem) 30rem, (min-width: 48rem) 40vw, 100vw"
          />
        ) : (
          /* Niente foto: il nome della citta' tiene il posto. */
          <div className={s.senzaFoto}>
            <span className={s.senzaFotoCitta}>{serata.segnaposto}</span>
            {link && <span className={s.senzaFotoTesto}>{t('home.fotoInArrivo')}</span>}
          </div>
        )}
      </div>

      <div className={s.serataTesto}>
        {meta && <p className={s.serataMeta}>{meta}</p>}
        <h3 className={s.serataTitolo}>
          {link ? (
            <Link className={s.serataLink} to={link}>
              {serata.titolo}
            </Link>
          ) : (
            serata.titolo
          )}
        </h3>
        {dove && (
          <p className={s.serataDove}>
            <Icona nome="luogo" size={16} />
            {dove}
          </p>
        )}
        {serata.testo && <p className={s.serataRacconto}>{serata.testo}</p>}
        {link && (
          <p className={s.serataAzioni}>
            <span className={s.guarda} aria-hidden="true">
              {t('evento.guarda')}
              <Icona nome="freccia-dx" size={16} />
            </span>
            {foto > 0 && (
              <span className={s.quanteFoto}>
                {t(foto === 1 ? 'galleria.unaFoto' : 'galleria.tanteFoto', { n: foto })}
              </span>
            )}
          </p>
        )}
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------
   Notizie
------------------------------------------------------------------------- */

const ANCORA = '#notizia-'

/** L'id della notizia nell'ancora, o null. Un'ancora storpiata non rompe niente. */
function notiziaDellAncora(hash) {
  if (!hash.startsWith(ANCORA)) return null
  try {
    return decodeURIComponent(hash.slice(ANCORA.length)) || null
  } catch {
    return null
  }
}

function Notizie({ sopraPronto }) {
  const { t } = useI18n()
  const { hash } = useLocation()
  const { news, media, stato, errore, riprova } = useNotizie()

  /* /eventi#notizia-<id>, dalle righe della home: quella notizia si vede
     aperta anche se e' la nona, e la pagina scende fino a lei. */
  const cercata = notiziaDellAncora(hash)
  const indiceCercata = cercata ? news.findIndex((n) => n.id === cercata) : -1
  const { visibili, restanti, mostraAltre } = useNotizieVisibili(news, indiceCercata + 1)

  const raggiunta = useRef(null)
  useEffect(() => {
    if (!sopraPronto || indiceCercata < 0 || raggiunta.current === cercata) return
    const el = document.getElementById(`notizia-${cercata}`)
    if (!el) return
    raggiunta.current = cercata
    el.scrollIntoView({ block: 'start' })
    el.focus({ preventScroll: true })
  }, [cercata, indiceCercata, sopraPronto])

  return (
    <section
      className={`${s.notizie} container`}
      aria-labelledby="notizie-titolo"
      aria-busy={stato === 'caricamento'}
    >
      <h2 className={s.titoloSezione} id="notizie-titolo">
        {t('notizie.titolo')}
      </h2>

      {/* Sempre in pagina: se comparisse solo a caricamento finito, il
          cambiamento non verrebbe annunciato. */}
      <p className="sr-only" role="status">
        {stato === 'caricamento' ? t('notizie.liveCaricamento') : ''}
        {stato === 'pronto' ? t('notizie.liveCaricati', { n: news.length }) : ''}
        {stato === 'vuoto' ? t('notizie.liveVuoto') : ''}
      </p>

      {stato === 'spento' && (
        <div className={s.avviso}>
          <p className={s.avvisoTitolo}>{t('notizie.spentoTitolo')}</p>
          <p className={s.avvisoTesto}>{t('notizie.spentoTesto')}</p>
        </div>
      )}

      {stato === 'caricamento' && (
        <div className={s.griglia}>
          <NewsSkeleton />
          <NewsSkeleton />
        </div>
      )}

      {stato === 'errore' && (
        <ErrorState
          title={t('notizie.erroreTitolo')}
          message={
            errore?.code === 'permission-denied' ? t('errori.regoleVecchie') : t('errori.generico')
          }
          onRetry={riprova}
        />
      )}

      {stato === 'vuoto' && (
        <EmptyState
          title={t('notizie.vuotoTitolo')}
          action={
            <Link className={s.vuotoAzione} to="/join">
              {t('hero.entra')}
            </Link>
          }
        >
          {t('notizie.vuotoTesto')}
        </EmptyState>
      )}

      {stato === 'pronto' && (
        <>
          <div className={s.griglia}>
            {visibili.map((item) => (
              <NewsCard key={item.id} item={item} media={media} aperta={item.id === cercata} />
            ))}
          </div>
          <AltreNotizie restanti={restanti} onClick={mostraAltre} />
        </>
      )}
    </section>
  )
}

/**
 * Le notizie pubblicate, in ascolto, con gli allegati caricati.
 *
 * Gli allegati arrivano dopo il testo, ed e' voluto: si legge subito e le
 * foto compaiono un attimo dopo, invece di far aspettare il megabyte prima di
 * mostrare una parola.
 */
function useNotizie() {
  const [news, setNews] = useState([])
  const [stato, setStato] = useState(isFirebaseConfigured ? 'caricamento' : 'spento')
  const [errore, setErrore] = useState(null)
  const [tentativo, setTentativo] = useState(0)
  const [media, setMedia] = useState({})

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    /* Il listener puo' emettere dopo lo smontaggio, o dopo un "Riprova" che
       ne ha gia' creato un altro: senza questa guardia il primo
       sovrascriverebbe i dati del secondo. */
    let vivo = true
    setStato('caricamento')
    setErrore(null)

    const stop = listenNews(
      { onlyPublished: true },
      (items) => {
        if (!vivo) return
        setNews(items)
        setStato(items.length === 0 ? 'vuoto' : 'pronto')
      },
      (e) => {
        if (!vivo) return
        console.error('[YET] Non riesco a leggere le notizie.', e)
        setErrore(e)
        setStato('errore')
      },
    )

    return () => {
      vivo = false
      stop()
    }
  }, [tentativo])

  useEffect(() => {
    const ids = news.flatMap((n) => mediaIdsOf(n.attachments))
    if (ids.length === 0) return undefined
    let vivo = true
    getMedia(ids)
      .then((m) => vivo && setMedia((prima) => ({ ...prima, ...m })))
      .catch((e) => console.warn('[YET] Non riesco a leggere gli allegati.', e))
    return () => {
      vivo = false
    }
  }, [news])

  const riprova = useCallback(() => setTentativo((n) => n + 1), [])

  return { news, media, stato, errore, riprova }
}

/* -------------------------------------------------------------------------
   In fondo: organizzane uno
------------------------------------------------------------------------- */

function Organizza() {
  const { t } = useI18n()

  return (
    <section className={`${s.organizza} container`} aria-labelledby="organizza-titolo">
      <div className={s.organizzaFascia}>
        <div className={s.organizzaTesto}>
          <h2 className={s.organizzaTitolo} id="organizza-titolo">
            {t('eventi.organizzaTitolo')}
          </h2>
          <p className={s.organizzaCorpo}>{t('eventi.organizzaTesto')}</p>
        </div>
        <Link className={s.organizzaAzione} to="/contatti">
          {t('eventi.organizzaAzione')}
          <Icona nome="freccia-dx" size={20} />
        </Link>
      </div>
    </section>
  )
}
