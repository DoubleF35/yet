import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { Foto } from './Galleria.jsx'
import Icona from './Icona.jsx'
import { eventiRecenti } from '../config/eventi.js'
import { SOCIALS } from '../config/socials.js'
import gallerie from '../data/gallerie.json'
import { formatDate, formatMeetupDate, getGallerie, getMedia } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './Serate.module.css'

/**
 * "Dove ci siamo visti", sulla home: le ultime serate e il prossimo incontro.
 *
 * Risponde alla domanda di chi arriva da fuori: questi le cose le fanno
 * davvero, o le hanno solo in programma?
 *
 * DUE FONTI, E SERVONO TUTTE E DUE
 *
 * I RESOCONTI stanno in config/eventi.js: le serate con una pagina loro, il
 * racconto e le foto nel repo. Arrivano col bundle, quindi il blocco c'e'
 * anche se Firestore non risponde.
 *
 * Gli INCONTRI stanno su Firestore e li aggiungono gli admin dal pannello.
 * Non tutti diventano un resoconto, quindi le due liste si uniscono e si
 * ordinano per data. Il legame e' `meetupId`: un incontro che ha gia' il suo
 * resoconto non compare due volte.
 *
 * Una serata senza resoconto non e' un link: non c'e' una pagina dove
 * portare. Una serata senza foto mostra il nome della citta' al posto della
 * foto, come in Figma: un riquadro vuoto sembrerebbe un errore.
 *
 * @param {object[]} prossimi gli incontri in arrivo, dal piu' vicino.
 * @param {object[]} passati  gli incontri gia' fatti, dall'ultimo.
 */

/* Tre, come nella tavola: una riga piena sul computer. Per l'archivio c'e'
   "Tutti gli incontri". */
const MAX_SERATE = 3

const INSTAGRAM = SOCIALS.find((canale) => canale.id === 'instagram')?.href ?? null

export default function Serate({ prossimi = [], passati = [] }) {
  const { t } = useI18n()
  const copertine = useCopertineCaricate()

  const serate = unisciSerate(eventiRecenti(), passati)
  const prossimo = prossimi[0] ?? null

  return (
    <section className={`${s.sezione} container`} aria-labelledby="serate-titolo">
      <div className={s.testata}>
        <div>
          <h2 className={s.titolo} id="serate-titolo">
            {t('prova.serateTitolo')}
          </h2>
          <p className={s.lead}>{t('home.serateTesto')}</p>
        </div>
        <Link className={s.tutteSopra} to="/eventi">
          {t('prova.serateTutte')}
          <Icona nome="freccia-dx" size={18} />
        </Link>
      </div>

      <div className={s.corpo}>
        <Prossimo prossimo={prossimo} />

        {serate.length > 0 && (
          <ul className={s.lista}>
            {serate.map((serata) => (
              <li key={serata.chiave}>
                <Scheda serata={serata} caricata={copertine[serata.meetupId]} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link className={s.tutteSotto} to="/eventi">
        {t('prova.serateTutte')}
      </Link>
    </section>
  )
}

/**
 * Il riquadro sopra le schede. Se c'e' un incontro in arrivo dice quale e
 * quando; se non c'e', dice dove verra' annunciato e invita a proporne uno.
 */
function Prossimo({ prossimo }) {
  const { lang, t } = useI18n()

  if (prossimo) {
    const quando = formatMeetupDate(prossimo._quando ?? prossimo.startsAt, lang)
    return (
      /* Un incontro in arrivo conta piu' delle serate passate: sul telefono
         sale in cima alla lista invece di stare in fondo. */
      <div className={`${s.prossimo} ${s.inArrivo}`}>
        <Icona nome="calendario" size={22} className={s.prossimoIcona} />
        <div className={s.prossimoTesto}>
          <p className={s.prossimoRiga}>
            {t('home.prossimoEtichetta')}: {prossimo.title}
          </p>
          <p className={s.prossimoSotto}>{[quando, prossimo.place].filter(Boolean).join(' · ')}</p>
        </div>
        {prossimo.url ? (
          <a className={s.prossimoAzione} href={prossimo.url} target="_blank" rel="noopener noreferrer">
            {t('home.iscriviti')}
            <span className="sr-only">{t('stati.nuovaScheda')}</span>
          </a>
        ) : (
          <Link className={s.prossimoAzione} to="/eventi">
            {t('home.dettagli')}
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className={s.prossimo}>
      <Icona nome="calendario" size={22} className={s.prossimoIcona} />
      <div className={s.prossimoTesto}>
        <p className={s.prossimoRiga}>{t('home.prossimoAnnuncio')}</p>
        <p className={s.prossimoSotto}>
          {t('home.prossimoOrganizza')}{' '}
          <Link className={s.prossimoLink} to="/contatti">
            {t('home.scrivici')}
          </Link>
        </p>
      </div>
      {INSTAGRAM && (
        <a className={s.prossimoInstagram} href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
          {t('home.seguiInstagram')}
          <span className="sr-only">{t('stati.nuovaScheda')}</span>
        </a>
      )}
    </div>
  )
}

/**
 * Resoconti e incontri passati in una lista sola, dall'ultima serata.
 * Se un resoconto ha meetupId null il legame non c'e' e la serata potrebbe
 * comparire due volte: e' il motivo per cui quel campo va compilato.
 */
function unisciSerate(resoconti, passati) {
  const giaRaccontati = new Set(resoconti.map((e) => e.meetupId).filter(Boolean))

  const daResoconto = resoconti.map((e) => ({
    chiave: e.slug,
    slug: e.slug,
    meetupId: e.meetupId ?? null,
    titolo: e.titolo,
    citta: e.citta ?? '',
    luogo: e.luogo ?? '',
    quando: e.data ? new Date(e.data) : null,
  }))

  const daIncontro = passati
    .filter((m) => !giaRaccontati.has(m.id))
    .map((m) => ({
      chiave: `incontro:${m.id}`,
      slug: null,
      meetupId: m.id,
      titolo: m.title ?? '',
      citta: '',
      luogo: m.place ?? '',
      quando: m._quando ?? null,
    }))
    .filter((m) => m.titolo)

  return [...daResoconto, ...daIncontro]
    .sort((a, b) => (b.quando?.getTime() ?? 0) - (a.quando?.getTime() ?? 0))
    .slice(0, MAX_SERATE)
}

/**
 * Le copertine caricate dal pannello, per id dell'incontro: la stessa chiave
 * con cui le gallerie sono salvate. Se la lettura non riesce restano le foto
 * nei file.
 */
function useCopertineCaricate() {
  const [perIncontro, setPerIncontro] = useState({})

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true

    getGallerie()
      .then(async (g) => {
        if (!vivo) return
        const primi = Object.entries(g)
          .map(([id, x]) => [id, x.foto?.[0], x.alt?.[0] ?? ''])
          .filter(([, mediaId]) => mediaId)
        if (primi.length === 0) return

        const media = await getMedia(primi.map(([, mediaId]) => mediaId))
        if (!vivo) return

        const out = {}
        for (const [id, mediaId, alt] of primi) {
          const dato = media[mediaId]
          if (dato?.dataUrl) out[id] = { dataUrl: dato.dataUrl, alt }
        }
        setPerIncontro(out)
      })
      .catch(() => {
        /* In silenzio: restano le foto nei file. */
      })

    return () => {
      vivo = false
    }
  }, [])

  return perIncontro
}

function Scheda({ serata, caricata = null }) {
  const { lang, t } = useI18n()

  const galleria = serata.slug ? gallerie[serata.slug] ?? null : null
  const copertinaFile = galleria?.scatti.find((x) => x.base === galleria.copertina) ?? null

  const Contenitore = serata.slug ? Link : 'div'
  const propsLink = serata.slug ? { to: `/eventi/${serata.slug}` } : {}
  const meta = [formatDate(serata.quando, lang), serata.citta].filter(Boolean).join(' · ')

  return (
    <Contenitore className={`${s.scheda} ${serata.slug ? s.schedaLink : ''}`.trim()} {...propsLink}>
      <div className={s.copertina}>
        {caricata ? (
          <img
            className={s.copertinaImg}
            src={caricata.dataUrl}
            alt={caricata.alt || ''}
            loading="lazy"
            decoding="async"
          />
        ) : copertinaFile ? (
          <Foto
            slug={serata.slug}
            scatto={copertinaFile}
            classe={s.copertinaImg}
            sizes="(min-width: 60rem) 24rem, 7rem"
          />
        ) : (
          /* Niente foto: il nome della citta' tiene il posto. */
          <div className={s.senzaFoto}>
            <span className={s.senzaFotoCitta}>{serata.citta || serata.titolo}</span>
            <span className={s.senzaFotoTesto}>{t('home.fotoInArrivo')}</span>
          </div>
        )}
      </div>

      <div className={s.testo}>
        {meta && <p className={s.meta}>{meta}</p>}
        <h3 className={s.nome}>{serata.titolo}</h3>
        {serata.luogo && <p className={s.luogo}>{serata.luogo}</p>}
      </div>

      {serata.slug && <Icona nome="freccia-dx" size={20} className={s.freccia} />}
    </Contenitore>
  )
}
