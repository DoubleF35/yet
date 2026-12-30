import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import Galleria, { Foto, Ingrandimento } from '../components/Galleria.jsx'
import Icona from '../components/Icona.jsx'
import SchedaVolume, { Numero, ProssimoVolume } from '../components/SchedaVolume.jsx'
import Yet from '../components/Yet.jsx'
import { eventoDiSlug } from '../config/eventi.js'
import { volumeDiSlug } from '../config/volumi.js'
import gallerie from '../data/gallerie.json'
import { cittaInLingua } from '../lib/citta.js'
import { formatDateLong, getGalleriaEvento, getMedia } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { useVolumi } from '../lib/volumi.js'

import s from './Evento.module.css'

/* I volumi in fondo alla pagina: tre, che col prossimo fanno una riga sul
   computer e due sul telefono. */
const ALTRI = 3

/**
 * Il resoconto di una serata: il suo numero, il racconto, le foto.
 *
 * SI VEDE TUTTA SENZA FIREBASE, ed e' la regola che vale ancora. Testo e foto
 * del repo stanno nel bundle, quindi questa pagina compare:
 *
 *   - subito, senza lo scheletro di caricamento;
 *   - anche se Firestore e' irraggiungibile o il browser lo blocca (succede,
 *     vedi la voce sul CORS nel README);
 *   - anche nel guscio generato dal prerender, che e' quello che leggono
 *     Google e l'anteprima di WhatsApp.
 *
 * E' la pagina che la gente condivide: e' l'ultima che puo' permettersi di
 * dipendere da una richiesta di rete che potrebbe non arrivare.
 *
 * LE FOTO CARICATE DAL PANNELLO ARRIVANO DOPO, e si AGGIUNGONO a quelle del
 * repo invece di sostituirle. Se la lettura non riesce, la pagina resta
 * esattamente quella di prima: e' un di piu', non una dipendenza.
 */
export default function Evento() {
  const { slug } = useParams()
  const { t, lang } = useI18n()
  const [aperta, setAperta] = useState(null)

  const evento = eventoDiSlug(slug)
  const volume = volumeDiSlug(slug)
  const galleria = gallerie[slug] ?? null
  const { scatti: caricate, stato: statoCaricate, riprova } = useFotoCaricate(evento?.meetupId)

  useEffect(() => {
    if (!evento) return undefined
    const prima = document.title
    document.title = `${evento.titolo} · YET`
    return () => {
      document.title = prima
    }
  }, [evento])

  /* Cambiando serata dal fondo della pagina l'ingrandimento si chiude: le
     sue foto sarebbero quelle della serata di prima. */
  useEffect(() => {
    setAperta(null)
  }, [slug])

  if (!evento) return <Mancante />

  /* Prima quelle del repo, poi quelle caricate. La copertina sta in cima e
     non si ripete nel mosaico, ma nell'ingrandimento c'e': si scorrono tutte
     dalla prima. Quando nel repo non c'e' niente, fa da copertina la prima
     caricata. */
  const tutte = [...(galleria?.scatti ?? []), ...caricate]
  const copertina =
    galleria?.scatti.find((x) => x.base === galleria.copertina) ?? caricate[0] ?? null
  const credito = evento.fotografo?.nome ? t('evento.fotoDi', { chi: evento.fotografo.nome }) : null
  const meta = [formatDateLong(evento.data, lang), cittaInLingua(evento.citta, lang)]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <div className={`${s.pagina} container`}>
        <Link className={s.indietro} to="/eventi">
          <Icona nome="freccia-sx" size={18} />
          {t('evento.tuttiGliIncontri')}
        </Link>

        <header className={s.testata}>
          {/* Col numero davanti il titolo e' solo il nome della serata: "Vol. 4,
              Aperitivo di Natale" e non "Vol. 4, YET Vol. 4: Aperitivo...". */}
          <h1 className={s.titolo}>
            {volume?.numero && <Numero n={volume.numero} className={s.numero} arrivo />}
            {volume?.formato ?? evento.titolo}
          </h1>
          {meta && <p className={s.meta}>{meta}</p>}
        </header>

        {copertina ? (
          <button
            type="button"
            className={s.copertina}
            onClick={() => setAperta(tutte.indexOf(copertina))}
            aria-label={
              copertina.alt
                ? t('galleria.apriConAlt', {
                    alt: copertina.alt,
                    n: tutte.indexOf(copertina) + 1,
                    tot: tutte.length,
                  })
                : t('galleria.apri', { n: tutte.indexOf(copertina) + 1, tot: tutte.length })
            }
          >
            <Foto
              slug={slug}
              scatto={copertina}
              priorita
              classe={s.copertinaImg}
              sizes="(min-width: 80rem) 75rem, 100vw"
            />
          </button>
        ) : (
          /* Una serata con le sole foto del pannello: il posto della
             copertina resta tenuto finche' la lettura non e' finita, cosi' il
             testo non salta giu' quando la foto arriva. */
          statoCaricate === 'attesa' && <div className={s.copertinaSagoma} aria-hidden="true" />
        )}

        <div className={s.racconto}>
          <div className={s.testo}>
            {evento.racconto.map((paragrafo) => (
              <p key={paragrafo.slice(0, 40)}>{paragrafo}</p>
            ))}
          </div>

          <dl className={s.informazioni}>
            <Voce etichetta={t('evento.dove')}>
              <span className={s.voceForte}>{evento.luogo}</span>
              <span className={s.voceSotto}>
                {[evento.indirizzo, evento.citta].filter(Boolean).join(', ')}
              </span>
            </Voce>

            {/* Solo un numero vero: uno zero o un trattino al posto di una
                cifra fanno piu' danno dell'assenza. */}
            {typeof evento.presenti === 'number' && (
              <Voce etichetta={t('evento.presenti')}>
                <span className={s.voceForte}>{evento.presenti}</span>
              </Voce>
            )}

            {evento.ospiti.length > 0 && (
              <Voce etichetta={t('evento.ospiti')}>
                {evento.ospiti.map((nome) => (
                  <span className={s.voceNome} key={nome}>
                    {nome}
                  </span>
                ))}
              </Voce>
            )}

            {evento.fotografo && (
              <Voce etichetta={t('evento.fotoDiEtichetta')}>
                <span className={s.voceNome}>{evento.fotografo.nome}</span>
                {evento.fotografo.handle &&
                  (evento.fotografo.url ? (
                    <a
                      className={s.voceLink}
                      href={evento.fotografo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {evento.fotografo.handle}
                      <Icona nome="freccia-esterna" size={14} />
                      <span className="sr-only">{t('stati.nuovaScheda')}</span>
                    </a>
                  ) : (
                    <span className={s.voceSotto}>{evento.fotografo.handle}</span>
                  ))}
              </Voce>
            )}
          </dl>
        </div>
      </div>

      <Galleria
        classe={`${s.sezioneFoto} container`}
        slug={slug}
        scatti={tutte}
        copertina={copertina}
        onApri={setAperta}
        stato={statoCaricate}
        onRiprova={riprova}
      />

      <AltriVolumi slug={slug} />

      <Ingrandimento
        slug={slug}
        scatti={tutte}
        indice={aperta}
        onCambia={setAperta}
        credito={credito}
      />
    </>
  )
}

/** Una voce della colonna a destra del racconto: l'etichetta e il valore. */
function Voce({ etichetta, children }) {
  return (
    <div className={s.voce}>
      <dt className={s.voceEtichetta}>{etichetta}</dt>
      <dd className={s.voceValore}>{children}</dd>
    </div>
  )
}

/**
 * In fondo, gli altri volumi: chi arriva da un link condiviso trova subito
 * dove andare dopo. Il primo e' quello che deve ancora succedere.
 */
function AltriVolumi({ slug }) {
  const { t } = useI18n()
  const { stato, fatti, prossimo } = useVolumi()

  /* Solo quelli con una pagina: gli altri non sono un posto dove andare. */
  const altri = fatti.filter((v) => v.slug && v.slug !== slug).slice(0, ALTRI)

  return (
    <section className={`${s.altri} container`} aria-labelledby="altri-titolo">
      <h2 className={s.altriTitolo} id="altri-titolo">
        {t('evento.altri')}
      </h2>
      <ul className={s.altriLista}>
        <li>
          <ProssimoVolume volume={prossimo} saputo={stato === 'pronto'} />
        </li>
        {altri.map((volume) => (
          <li key={volume.chiave}>
            <SchedaVolume volume={volume} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** L'indirizzo non corrisponde a nessuna serata. */
function Mancante() {
  const { t } = useI18n()
  return (
    <div className={`${s.pagina} container`}>
      <div className={s.mancante}>
        <Yet come="h1" className={s.mancanteTitolo}>
          {t('evento.mancanteTitolo')}
        </Yet>
        <p className={s.mancanteTesto}>{t('evento.mancanteTesto')}</p>
        <Link className={s.mancanteAzione} to="/eventi">
          <Icona nome="freccia-sx" size={18} />
          {t('evento.tuttiGliIncontri')}
        </Link>
      </div>
    </div>
  )
}

/**
 * Le foto caricate dal pannello per questa serata.
 *
 * La chiave e' l'ID DELL'INCONTRO e non lo slug del resoconto: le gallerie
 * sono salvate cosi' perche' non tutte le serate hanno una pagina di racconto.
 * Il ponte fra i due lo fa `meetupId` in config/eventi.js, ed e' il motivo per
 * cui quel campo va compilato: senza, questa pagina non sa quale galleria
 * cercare e le foto caricate restano invisibili.
 *
 * Due letture e non una: prima la galleria, che contiene solo gli
 * identificativi, poi le immagini vere da /media.
 */
function useFotoCaricate(meetupId) {
  const [scatti, setScatti] = useState([])
  /* 'attesa' | 'pronto' | 'errore'. Serve alle serate che nel repo non hanno
     foto: per loro "la lettura non e' finita" e "non e' riuscita" non possono
     diventare "non ci sono foto". */
  const [stato, setStato] = useState(isFirebaseConfigured && meetupId ? 'attesa' : 'pronto')
  const [tentativo, setTentativo] = useState(0)
  const riprova = useCallback(() => setTentativo((n) => n + 1), [])

  useEffect(() => {
    if (!isFirebaseConfigured || !meetupId) {
      /* Cambiando serata l'elenco va svuotato, o per un istante la nuova
         pagina mostrerebbe le foto della precedente. */
      setScatti([])
      setStato('pronto')
      return undefined
    }
    let vivo = true
    setScatti([])
    setStato('attesa')

    getGalleriaEvento(meetupId)
      .then(async (g) => {
        if (!vivo) return
        if (!g || g.foto.length === 0) {
          setStato('pronto')
          return
        }
        const media = await getMedia(g.foto)
        if (!vivo) return
        setScatti(
          g.foto
            .map((id, i) => {
              const m = media[id]
              if (!m?.dataUrl) return null
              return { id, dataUrl: m.dataUrl, alt: g.alt[i] ?? '', w: m.width, h: m.height }
            })
            /* Una foto che non arriva si salta: meglio nove su dieci di un
               riquadro rotto in mezzo al mosaico. */
            .filter(Boolean),
        )
        setStato('pronto')
      })
      .catch((e) => {
        console.warn('[YET] Non riesco a leggere le foto caricate.', e)
        if (vivo) setStato('errore')
      })

    return () => {
      vivo = false
    }
  }, [meetupId, tentativo])

  return { scatti, stato, riprova }
}
