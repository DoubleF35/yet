import { Link } from 'react-router-dom'

import { Foto } from './Galleria.jsx'
import Yet from './Yet.jsx'
import { SOCIALS } from '../config/socials.js'
import { safeUrl } from '../lib/attachments.js'
import { cittaInLingua } from '../lib/citta.js'
import { meetupDateParts } from '../lib/db.js'
import { useI18n } from '../lib/i18n.jsx'
import { usePassaggio } from '../lib/passaggio.js'
import { dataDelVolume } from '../lib/volumi.js'

import s from './SchedaVolume.module.css'

const INSTAGRAM = SOCIALS.find((canale) => canale.id === 'instagram')?.href ?? null

/**
 * Un Volume: il numero enorme, la foto, come si chiamava, dove e quando.
 *
 * Il numero e' quello che si ricorda ("ci sei stato al 3?"), e per questo e'
 * la cosa piu' grande della scheda, piu' della foto.
 *
 * E' un link solo se la serata ha una pagina sua. Una serata senza foto lo
 * dice ("Niente foto. Yet.") invece di lasciare un riquadro vuoto, ma solo
 * quando si sa che non ne ha: prima il riquadro aspetta.
 *
 * @param {object} volume un volume di lib/volumi.js.
 * @param {boolean} [conFoto] al posto dell'ora dice quante foto ci sono nella
 *   pagina: e' quello che serve a chi sta scorrendo l'archivio.
 */
export default function SchedaVolume({
  volume,
  sizes = '(min-width: 60rem) 18rem, 50vw',
  conFoto = false,
}) {
  const { lang, t } = useI18n()
  const passa = usePassaggio()
  const Contenitore = volume.slug ? Link : 'div'
  const verso = `/eventi/${volume.slug}`
  const propsLink = volume.slug
    ? {
        to: verso,
        onClick: (e) =>
          passa(e, verso, 'numero', e.currentTarget.getElementsByClassName(s.cifra)[0]),
      }
    : {}
  const dove = [cittaInLingua(volume.citta, lang), volume.luogo].filter(Boolean).join(' · ')

  return (
    <Contenitore className={`${s.scheda} ${volume.slug ? s.link : ''}`.trim()} {...propsLink}>
      <Numero n={volume.numero} />
      <span className={s.riquadro}>
        <Copertina volume={volume} sizes={sizes} />
      </span>
      <span className={s.testo}>
        <h3 className={s.formato}>{volume.formato}</h3>
        {dove && <span className={s.dove}>{dove}</span>}
        <span className={s.data}>
          {[
            dataDelVolume(volume.quando, !conFoto),
            conFoto &&
              volume.slug &&
              volume.quanteFoto > 0 &&
              t(volume.quanteFoto === 1 ? 'volumi.unaFoto' : 'volumi.tanteFoto', {
                n: volume.quanteFoto,
              }),
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </span>
    </Contenitore>
  )
}

function Copertina({ volume, sizes }) {
  const { t } = useI18n()

  if (volume.foto?.dataUrl) {
    return <img src={volume.foto.dataUrl} alt={volume.foto.alt || ''} loading="lazy" decoding="async" />
  }
  if (volume.foto) {
    return <Foto slug={volume.foto.slug} scatto={volume.foto.scatto} sizes={sizes} />
  }
  if (volume.quanteFoto !== 0) return null
  return (
    <Yet come="span" className={s.senzaFoto}>
      {t('volumi.senzaFoto')}
    </Yet>
  )
}

/**
 * "VOL. 3.1", con il numero grande. Letto ad alta voce: "Vol. 3.1".
 *
 * @param {boolean} arrivo e' quello in cima al racconto: chi tocca una scheda
 *   vede il suo numero crescere fino a li' (lib/passaggio.js).
 */
export function Numero({ n, className = '', arrivo = false }) {
  const { t } = useI18n()
  if (!n) return <span className={`${s.numero} ${className}`.trim()} aria-hidden="true" />

  return (
    <span className={`${s.numero} ${className}`.trim()}>
      <span className="sr-only">{t('volumi.volume', { n })}</span>
      <span className={s.vol} aria-hidden="true">
        Vol.
      </span>
      <span className={`${s.cifra} ${arrivo ? s.arrivo : ''}`.trim()} aria-hidden="true">
        {n}
      </span>
    </span>
  )
}

/**
 * Il prossimo. Con una data e' la scheda piu' accesa della fila, e porta
 * all'iscrizione; senza, il riquadro e' tratteggiato e dice che la data non
 * c'e' ancora. Il numero c'e' gia' in tutti e due i casi: la serie continua.
 *
 * @param {boolean} saputo se il calendario e' stato letto. Finche' non lo e'
 *   il riquadro resta vuoto: dire "non c'e' una data" il giorno dell'annuncio,
 *   anche solo per un secondo, sarebbe falso.
 */
export function ProssimoVolume({ volume, saputo = true }) {
  const { lang, t } = useI18n()

  if (!volume.quando) {
    return (
      <div className={s.scheda}>
        <Numero n={volume.numero} />
        <span className={`${s.riquadro} ${s.tratteggiato}`}>
          {saputo && (
            <Yet come="span" className={s.senzaData}>
              {t('volumi.senzaData')}
            </Yet>
          )}
        </span>
        <span className={s.testo}>
          <h3 className={s.formato}>{t('volumi.ilProssimo')}</h3>
          {INSTAGRAM ? (
            <a className={s.annuncio} href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
              {t('volumi.annuncio')}
              <span className="sr-only">{t('stati.nuovaScheda')}</span>
            </a>
          ) : (
            <span className={s.dove}>{t('volumi.annuncio')}</span>
          )}
        </span>
      </div>
    )
  }

  const quando = meetupDateParts(volume.quando, lang)
  /* Ricontrollato qui, dove finisce in un href. */
  const iscrizione = safeUrl(volume.url)
  const dove = [cittaInLingua(volume.citta, lang), volume.luogo].filter(Boolean).join(' · ')

  return (
    <div className={`${s.scheda} ${s.link}`}>
      <Numero n={volume.numero} />
      <span className={`${s.riquadro} ${s.acceso}`}>
        <span className={s.giorno}>{quando.giorno}</span>
        <span className={s.mese}>
          <span>
            {quando.settimana} · {quando.mese}
          </span>{' '}
          <span>{quando.ora}</span>
        </span>
      </span>
      <span className={s.testo}>
        <h3 className={s.formato}>{volume.formato}</h3>
        {dove && <span className={s.dove}>{dove}</span>}
        {iscrizione ? (
          <a className={s.iscriviti} href={iscrizione} target="_blank" rel="noopener noreferrer">
            {t('volumi.iscriviti')}
            <span className="sr-only">{t('stati.nuovaScheda')}</span>
          </a>
        ) : (
          <Link className={s.iscriviti} to={`/eventi#incontro-${encodeURIComponent(volume.meetupId)}`}>
            {t('volumi.dettagli')}
          </Link>
        )}
      </span>
    </div>
  )
}
