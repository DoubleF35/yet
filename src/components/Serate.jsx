import { Link } from 'react-router-dom'

import { Foto } from './Galleria.jsx'
import Icona from './Icona.jsx'
import { SOCIALS } from '../config/socials.js'
import { safeUrl } from '../lib/attachments.js'
import { formatDate, formatMeetupDate } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'
import { unisciSerate, useGallerieCaricate } from '../lib/serate.js'

import s from './Serate.module.css'

/**
 * "Dove ci siamo visti", sulla home: le ultime serate e il prossimo incontro.
 *
 * Risponde alla domanda di chi arriva da fuori: questi le cose le fanno
 * davvero, o le hanno solo in programma?
 *
 * Le serate sono le stesse della pagina Eventi, unite da lib/serate.js: qui
 * se ne vedono le ultime tre. Una serata senza resoconto non e' un link (non
 * c'e' una pagina dove portare); una senza foto mostra il nome della citta'
 * al posto della foto, come in Figma: un riquadro vuoto sembrerebbe un errore.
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
  const caricate = useGallerieCaricate()

  const serate = unisciSerate(passati).slice(0, MAX_SERATE)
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
                <Scheda serata={serata} caricata={caricate[serata.meetupId]?.copertina} />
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
    /* Ricontrollato qui, dove finisce in un href: un `javascript:` salvato
       a mano dalla console diventerebbe codice al primo clic. */
    const iscrizione = safeUrl(prossimo.url)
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
        {iscrizione ? (
          <a className={s.prossimoAzione} href={iscrizione} target="_blank" rel="noopener noreferrer">
            {t('home.iscriviti')}
            <span className="sr-only">{t('stati.nuovaScheda')}</span>
          </a>
        ) : (
          /* Dritti all'incontro, col testo intero gia' aperto. */
          <Link className={s.prossimoAzione} to={`/eventi#incontro-${encodeURIComponent(prossimo.id)}`}>
            {t('home.dettagli')}
          </Link>
        )}
      </div>
    )
  }

  return <NessunIncontroInArrivo />
}

/**
 * Quando non c'e' un incontro in arrivo: dove verra' annunciato, e l'invito a
 * proporne uno. Lo usa anche la pagina Eventi, nello stesso posto in cui
 * starebbe la data.
 */
export function NessunIncontroInArrivo() {
  const { t } = useI18n()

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

function Scheda({ serata, caricata = null }) {
  const { lang, t } = useI18n()

  const { copertinaFile } = serata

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
            <span className={s.senzaFotoCitta}>{serata.segnaposto}</span>
            {serata.slug && <span className={s.senzaFotoTesto}>{t('home.fotoInArrivo')}</span>}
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
