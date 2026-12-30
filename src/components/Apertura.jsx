import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import Frase from './Frase.jsx'
import { Foto } from './Galleria.jsx'
import Icona from './Icona.jsx'
import { eventoDiSlug } from '../config/eventi.js'
import { FRASI, frasePulita } from '../config/frasi.js'
import { volumiFatti } from '../config/volumi.js'
import gallerie from '../data/gallerie.json'
import { cittaInLingua } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { prefersReducedMotion } from '../lib/motion.js'

import s from './Apertura.module.css'

/**
 * L'apertura della home.
 *
 * YET vuol dire "ancora", e la prima cosa che si vede e' quella parola
 * cancellata: una frase che comincia con "Non ho ancora", detta da qualcuno
 * di noi, e la barra del marchio che la cancella perche' poi l'ha fatto. Sono
 * quattro, e la quinta e' vuota: e' di chi legge.
 *
 * Sotto, piccolo e fermo, c'e' scritto cos'e' YET. E' quello il titolo della
 * pagina, per chi la legge con uno screen reader e per un motore di ricerca:
 * la frase grande cambia, il titolo di una pagina no.
 *
 * SI PUO' FERMARE, con un bottone, perche' un testo che cambia da solo mette
 * in difficolta' chi legge piano. Chi ha chiesto meno movimento al suo
 * computer trova la prima frase gia' barrata e ferma, e va avanti lui.
 */

/* Quanto resta la frase com'era, prima che passi la barra; quanto resta dopo;
   e quanto resta la riga vuota. In millisecondi. */
const COME_ERA = 1200
const COME_E = 4000
const RIGA_VUOTA = 4400

/* Le tre foto sotto. Per cambiarle bastano questi nomi: devono essere scatti
   di quella serata, in src/data/gallerie.json. */
const FOTO = [
  { slug: 'torino-connect-vol1', base: '08-copertina-la-foto-di-gruppo' },
  { slug: 'torino-yet-x-wave', base: '08-foto-di-gruppo' },
  { slug: 'torino-aperitivo-natale', base: '01-copertina-tutti-al-tavolo' },
]

export default function Apertura() {
  const { lang, t } = useI18n()
  const sezione = useRef(null)
  const { indice, fatta, ferma, ridotto, avanti, alterna } = useGiro(sezione)

  const frase = FRASI[indice]
  const chi = lang === 'en' ? (frase.chiEn ?? frase.chi) : frase.chi
  const testoDi = (f) => f[lang] ?? f.it

  return (
    <section className={s.apertura} aria-labelledby="home-titolo" ref={sezione}>
      <div className="container">
        {/* Tutte le frasi stanno una sopra l'altra: l'altezza e' quella della
            piu' lunga, e cambiando frase sotto non si muove niente. */}
        <div className={s.palco} aria-hidden="true">
          {FRASI.map((f, i) => (
            <div className={`${s.posto} ${i === indice ? s.inScena : ''}`.trim()} key={f.id}>
              <Frase
                testo={testoDi(f)}
                /* Una frase che esce resta barrata finche' non si vede piu'. */
                fatta={!f.vuota && (i === indice ? fatta : true)}
                vuota={f.vuota}
              />
            </div>
          ))}
        </div>

        {/* Quello che la scena dice agli occhi, detto a parole. */}
        <div className="sr-only">
          <p>{t('apertura.elenco')}</p>
          <ul>
            {FRASI.filter((f) => !f.vuota).map((f) => (
              <li key={f.id}>
                {frasePulita(testoDi(f))} {t('apertura.fatta')} (
                {lang === 'en' ? (f.chiEn ?? f.chi) : f.chi})
              </li>
            ))}
          </ul>
        </div>

        <div className={s.sotto}>
          {frase.vuota ? (
            <a className={s.laTua} href="#tocca-a-te">
              {t('apertura.laTua')}
              <Icona nome="giu" size={16} />
            </a>
          ) : (
            <p className={s.firma} aria-hidden="true" key={frase.id}>
              {chi}
              {frase.progetto && <span className={s.progetto}>{frase.progetto}</span>}
            </p>
          )}

          <div className={s.comandi}>
            <span className={s.posizione} aria-hidden="true">
              {indice + 1}/{FRASI.length}
            </span>
            {!ridotto && (
              <button
                type="button"
                className={s.comando}
                onClick={alterna}
                aria-label={t(ferma ? 'apertura.riparti' : 'apertura.ferma')}
              >
                <Icona nome={ferma ? 'riparti' : 'pausa'} size={18} />
              </button>
            )}
            <button
              type="button"
              className={s.comando}
              onClick={avanti}
              aria-label={t('apertura.prossima')}
            >
              <Icona nome="freccia-dx" size={18} />
            </button>
          </div>
        </div>

        <div className={s.chiSiamo}>
          <div className={s.testo}>
            <h1 className={s.titolo} id="home-titolo">
              {t('apertura.chiSiamo')}
            </h1>
            <p className={s.lead}>{t('apertura.lead')}</p>
          </div>
          <div className={s.azioni}>
            <Link className={s.primario} to="/join">
              {t('hero.entra')}
            </Link>
            <Link className={s.secondario} to="/cantiere">
              {t('apertura.cantiere')}
            </Link>
          </div>
        </div>

        <Fotografie />
      </div>
    </section>
  )
}

/** Tre serate vere, intere e senza velo. Ognuna porta alla sua pagina. */
function Fotografie() {
  const { lang, t } = useI18n()
  const numeri = new Map(volumiFatti().map((v) => [v.slug, v.numero]))

  const foto = FOTO.map(({ slug, base }) => ({
    slug,
    evento: eventoDiSlug(slug),
    scatto: gallerie[slug]?.scatti.find((x) => x.base === base) ?? null,
    /* Se qualcuno rinomina uno scatto senza passare di qui, quel riquadro
       sparisce invece di restare vuoto. */
  })).filter((f) => f.evento && f.scatto)
  if (foto.length === 0) return null

  return (
    <ul className={s.foto}>
      {foto.map(({ slug, evento, scatto }, i) => (
        <li key={slug}>
          <Link className={s.fotoLink} to={`/eventi/${slug}`}>
            <span className={s.cornice}>
              <Foto
                slug={slug}
                scatto={scatto}
                priorita={i === 0}
                sizes={
                  i === 0
                    ? '(min-width: 75rem) 37rem, (min-width: 48rem) 50vw, 100vw'
                    : '(min-width: 75rem) 18rem, (min-width: 48rem) 25vw, 50vw'
                }
              />
            </span>
            <span className={s.didascalia}>
              {numeri.has(slug) && t('volumi.volume', { n: numeri.get(slug) })}
              {' · '}
              {cittaInLingua(evento.citta, lang)}
              {evento.fotografo && (
                <span className={s.credito}>
                  {' · '}
                  {t('evento.fotoDi', { chi: evento.fotografo.nome })}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/**
 * Il giro delle frasi: quale si vede, se la barra e' passata, se e' fermo.
 *
 * Fuori dallo schermo non gira niente: chi sta leggendo il Cantiere non deve
 * pagare un'animazione che non vede.
 */
function useGiro(sezione) {
  const [ridotto] = useState(prefersReducedMotion)
  const [indice, setIndice] = useState(0)
  const [fatta, setFatta] = useState(ridotto)
  const [ferma, setFerma] = useState(ridotto)
  const [inVista, setInVista] = useState(true)
  const vuota = Boolean(FRASI[indice].vuota)

  const avanti = useCallback(() => {
    setIndice((i) => (i + 1) % FRASI.length)
    setFatta(ridotto)
  }, [ridotto])

  const alterna = useCallback(() => setFerma((f) => !f), [])

  useEffect(() => {
    const el = sezione.current
    if (!el || typeof IntersectionObserver !== 'function') return undefined
    const occhio = new IntersectionObserver(([voce]) => setInVista(voce.isIntersecting))
    occhio.observe(el)
    return () => occhio.disconnect()
  }, [sezione])

  /* La barra passa anche quando il giro e' fermo: la frase l'ha chiesta chi ha
     premuto "prossima", e deve finire. */
  useEffect(() => {
    if (fatta || vuota || !inVista) return undefined
    const id = setTimeout(() => setFatta(true), COME_ERA)
    return () => clearTimeout(id)
  }, [indice, fatta, vuota, inVista])

  useEffect(() => {
    if (ferma || !inVista || (!fatta && !vuota)) return undefined
    const id = setTimeout(avanti, vuota ? RIGA_VUOTA : COME_E)
    return () => clearTimeout(id)
  }, [avanti, ferma, inVista, fatta, vuota])

  return { indice, fatta, ferma, ridotto, avanti, alterna }
}
