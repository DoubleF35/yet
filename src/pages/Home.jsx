import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Foto } from '../components/Galleria.jsx'
import Hero from '../components/Hero.jsx'
import Icona from '../components/Icona.jsx'
import MappaItalia, { useLuoghi } from '../components/MappaItalia.jsx'
import Ospiti from '../components/Ospiti.jsx'
import Persone from '../components/Persone.jsx'
import Serate from '../components/Serate.jsx'
import { EVENTI, eventoDiSlug } from '../config/eventi.js'
import { conChiStaSoloSullaMappa } from '../config/gruppo.js'
import { conProfiliDelCodice } from '../config/profili.js'
import gallerie from '../data/gallerie.json'
import { tutteLeCitta } from '../lib/citta.js'
import {
  contaMembriEProfili,
  formatDate,
  listenNews,
  listLuoghiMembri,
  listUsers,
} from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { useIncontri } from '../lib/serate.js'

import s from './Home.module.css'

/* =========================================================================
   La home, come la tavola "Home" del file Figma.

   Dall'alto: la frase con accanto la mappa e il contatore, tre foto di una
   serata vera, quattro numeri, le ultime serate, qualche persona, come si
   entra, le ultime notizie, chi ci ha ospitato.

   I DATI LI LEGGE TUTTI QUESTA PAGINA, una volta, e li passa giu'. I profili
   servono sia al contatore in cima sia alle schede delle persone: letti in
   due posti costerebbero il doppio, perche' le foto stanno dentro i
   documenti.

   QUELLO CHE NON ARRIVA NON SI VEDE. Se Firestore non risponde la home perde
   il contatore, le persone e le notizie, ma resta in piedi con quello che sta
   nel codice: la frase, le foto, i numeri delle serate, gli ospiti. Nessun
   messaggio d'errore in mezzo a una vetrina.
   ========================================================================= */

/* Le tre foto sotto il titolo, dalla prima serata con un fotografo. Per
   cambiarle basta cambiare i nomi qui: devono essere scatti di quella
   galleria, in src/data/gallerie.json. */
const MOSAICO = {
  slug: 'torino-connect-vol1',
  grande: '08-copertina-la-foto-di-gruppo',
  piccole: ['02-networking-sui-divani', '04-blox-space-sul-palco'],
}

/* Quanti profili si leggono: quattro per le schede, quattro per il
   contatore, e qualcuno di scorta per chi non ha ancora la foto. Tutti e 45
   peserebbero 768 kB; dodici ne pesano circa 200. */
const PROFILI_DA_LEGGERE = 12
const SCHEDE = 4

const NOTIZIE_IN_HOME = 3

/* Da quanto e' largo lo schermo c'e' posto per la mappa accanto al titolo.
   La stessa soglia del CSS di Hero, dove le colonne diventano due. */
const LARGO = '(min-width: 60rem)'

/* Un elenco vuoto che resta lo stesso fra un disegno e l'altro: un [] scritto
   dentro il componente sarebbe nuovo ogni volta e rifarebbe i conti. */
const NESSUNO = []

/* Le serate che hanno un resoconto. Un incontro del pannello legato a un
   resoconto (meetupId) e' la stessa serata, e non si conta due volte. */
const LEGATI = new Set(EVENTI.map((e) => e.meetupId).filter(Boolean))

/* Le citta' in cui ci siamo visti: si aggiornano da sole aggiungendo un
   resoconto, e non possono dire il falso. */
const CITTA = new Set(EVENTI.map((e) => e.citta).filter(Boolean)).size

/* Gli ospiti se dal pannello non e' stato salvato un elenco: i posti delle
   serate e chi e' salito a parlare, in ordine alfabetico. */
const OSPITI_DAI_RESOCONTI = [
  ...new Set(EVENTI.flatMap((e) => [e.luogo, ...(e.ospiti ?? [])]).filter(Boolean)),
].sort((a, b) => a.localeCompare(b, 'it'))

export default function Home() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { membri, profili } = useConti()
  const conFoto = useProfiliConFoto()
  const { prossimi, passati } = useIncontri()
  const notizie = useUltimeNotizie()
  const largo = useLargo()
  const mappa = useMappaDeiMembri(largo)

  const schede = conFoto.slice(0, SCHEDE)
  /* Per il contatore facce diverse da quelle delle schede, se ce ne sono
     abbastanza: le stesse quattro due volte sembrerebbero le uniche. */
  const volti = conFoto.length >= SCHEDE * 2 ? conFoto.slice(SCHEDE, SCHEDE * 2) : schede

  const incontri = EVENTI.length + passati.filter((m) => !LEGATI.has(m.id)).length

  return (
    <>
      <Hero
        membri={membri}
        volti={volti}
        mappa={
          largo && !mappa.errore ? (
            <MappaItalia
              luoghi={mappa.luoghi}
              cittaScelta={null}
              onScegli={(chiave) =>
                chiave && navigate(`/vetrina?citta=${encodeURIComponent(chiave)}`)
              }
              legenda={false}
              invito={t('mappa.toccaPerVedere')}
            />
          ) : null
        }
      />

      <Mosaico />

      <section className={`${s.numeri} container`} aria-labelledby="numeri-titolo">
        <h2 className="sr-only" id="numeri-titolo">
          {t('home.numeriTitolo')}
        </h2>
        <ul className={s.numeriLista}>
          {/* Solo quando il numero e' arrivato: "0 persone" sulla home di un
              club sarebbe una frase falsa. */}
          {membri > 0 && (
            <Numero
              valore={membri}
              etichetta={t(membri === 1 ? 'home.numeroPersona' : 'home.numeroPersone')}
            />
          )}
          <Numero
            valore={incontri}
            etichetta={t(incontri === 1 ? 'prova.numeroIncontro' : 'prova.numeroIncontri')}
          />
          <Numero
            valore={CITTA}
            etichetta={t('home.numeroCitta')}
            breve={t('home.numeroCittaBreve')}
          />
          <Numero
            valore={t('home.quotaValore')}
            etichetta={t('home.numeroQuota')}
            breve={t('home.numeroQuotaBreve')}
          />
        </ul>
      </section>

      <Serate prossimi={prossimi} passati={passati} />

      <Persone persone={schede} profili={profili} />

      <ComeSiEntra />

      <Notizie notizie={notizie} />

      <Ospiti predefiniti={OSPITI_DAI_RESOCONTI} />
    </>
  )
}

/* -------------------------------------------------------------------------
   I pezzi della pagina
------------------------------------------------------------------------- */

/**
 * Tre foto di una serata, intere e senza velo, con la didascalia che dice
 * dove, quando e chi ha scattato. La didascalia porta alla pagina della
 * serata, dove ci sono tutte le altre.
 */
function Mosaico() {
  const { lang, t } = useI18n()
  const galleria = gallerie[MOSAICO.slug]
  const evento = eventoDiSlug(MOSAICO.slug)
  const scatto = (base) => galleria?.scatti.find((x) => x.base === base) ?? null

  const grande = scatto(MOSAICO.grande)
  const piccole = MOSAICO.piccole.map(scatto).filter(Boolean)
  /* Se qualcuno rinomina gli scatti senza aggiornare qui, il blocco sparisce
     invece di mostrare riquadri vuoti. */
  if (!grande || piccole.length < 2 || !evento) return null

  const voci = { titolo: evento.titolo, citta: evento.citta, data: formatDate(evento.data, lang) }
  const didascalia = evento.fotografo
    ? t('home.didascalia', { ...voci, chi: evento.fotografo.nome })
    : t('home.didascaliaSenzaFotografo', voci)

  return (
    <figure className={`${s.mosaico} container`}>
      <div className={s.foto}>
        <div className={`${s.cornice} ${s.fotoGrande}`}>
          <Foto
            slug={MOSAICO.slug}
            scatto={grande}
            priorita
            sizes="(min-width: 75rem) 50rem, (min-width: 48rem) 66vw, 100vw"
          />
        </div>
        <div className={s.fotoPiccole}>
          {piccole.map((x) => (
            <div className={`${s.cornice} ${s.fotoPiccola}`} key={x.base}>
              <Foto
                slug={MOSAICO.slug}
                scatto={x}
                sizes="(min-width: 75rem) 25rem, (min-width: 48rem) 33vw, 50vw"
              />
            </div>
          ))}
        </div>
      </div>
      <figcaption className={s.didascalia}>
        <Link className={s.didascaliaLink} to={`/eventi/${MOSAICO.slug}`}>
          {didascalia}
        </Link>
      </figcaption>
    </figure>
  )
}

/** Un numero della fascia. `breve` e' l'etichetta corta per il telefono. */
function Numero({ valore, etichetta, breve = null }) {
  return (
    <li className={s.numero}>
      <span className={s.numeroValore}>{valore}</span>
      {breve ? (
        <span className={s.numeroEtichetta}>
          <span className={s.soloLargo}>{etichetta}</span>
          <span className={s.soloStretto}>{breve}</span>
        </span>
      ) : (
        <span className={s.numeroEtichetta}>{etichetta}</span>
      )}
    </li>
  )
}

/** La fascia scura: tre passi e il bottone. */
function ComeSiEntra() {
  const { t } = useI18n()
  const passi = [1, 2, 3]

  return (
    <section className={s.come} aria-labelledby="come-titolo">
      <div className={s.comeFascia}>
        <div className="container">
          <h2 className={s.comeTitolo} id="come-titolo">
            {t('home.comeTitolo')}
          </h2>
          <ol className={s.passi}>
            {passi.map((n) => (
              <li className={s.passo} key={n}>
                {/* Il numero lo dice gia' l'elenco ordinato: scritto anche qui
                    uno screen reader lo leggerebbe due volte. */}
                <span className={s.passoNumero} aria-hidden="true">
                  {n}
                </span>
                <div>
                  <h3 className={s.passoTitolo}>{t(`home.passo${n}Titolo`)}</h3>
                  <p className={s.passoTesto}>{t(`home.passo${n}Testo`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link className={s.comeAzione} to="/join">
            {t('hero.entra')}
          </Link>
        </div>
      </div>
    </section>
  )
}

/**
 * Le ultime tre notizie, una riga ciascuna. Il testo intero sta nella pagina
 * Eventi: la riga porta li', alla notizia giusta.
 *
 * Senza notizie il blocco non c'e': un "ancora nessuna notizia" in mezzo
 * alla home direbbe solo che il sito e' fermo.
 */
function Notizie({ notizie }) {
  const { lang, t } = useI18n()
  if (notizie.length === 0) return null

  return (
    <section className={`${s.notizie} container`} aria-labelledby="notizie-titolo">
      <h2 className={s.notizieTitolo} id="notizie-titolo">
        {t('home.notizie')}
      </h2>
      <ul className={s.notizieLista}>
        {notizie.map((n) => {
          const estratto = String(n.body ?? '').replace(/\s+/g, ' ').trim()
          return (
            <li className={s.notizia} key={n.id}>
              <Link className={s.notiziaLink} to={`/eventi#notizia-${n.id}`}>
                <span className={s.notiziaData}>
                  {formatDate(n.createdAt, lang) ?? t('stati.inPubblicazione')}
                </span>
                <span className={s.notiziaTesto}>
                  <h3 className={s.notiziaTitolo}>{n.title}</h3>
                  {estratto && <span className={s.notiziaEstratto}>{estratto}</span>}
                </span>
                <Icona nome="freccia-dx" size={22} className={s.notiziaFreccia} />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* -------------------------------------------------------------------------
   Le letture

   Ognuna in silenzio quando fallisce: un avviso in console per chi sviluppa,
   e il pezzo di pagina che dipende da lei semplicemente non compare.
------------------------------------------------------------------------- */

/** Quante persone ci sono e quanti profili. Null finche' non si sa. */
function useConti() {
  const [conti, setConti] = useState({ membri: null, profili: null })

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    contaMembriEProfili()
      .then((c) => vivo && setConti(c))
      .catch((e) => console.warn('[YET] Non riesco a contare i membri.', e))
    return () => {
      vivo = false
    }
  }, [])

  return conti
}

/** Qualche profilo approvato, solo fra quelli con la foto. */
function useProfiliConFoto() {
  const [profili, setProfili] = useState([])

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    listUsers({ massimo: PROFILI_DA_LEGGERE })
      .then((elenco) => {
        if (!vivo) return
        setProfili(elenco.filter((p) => String(p.photoURL ?? '').trim() !== ''))
      })
      .catch((e) => console.warn('[YET] Non riesco a leggere i profili per la home.', e))
    return () => {
      vivo = false
    }
  }, [])

  return profili
}

/** Se lo schermo e' largo abbastanza per la mappa accanto al titolo. */
function useLargo() {
  const [largo, setLargo] = useState(() => window.matchMedia?.(LARGO).matches ?? false)

  useEffect(() => {
    const media = window.matchMedia?.(LARGO)
    if (!media) return undefined
    const cambia = () => setLargo(media.matches)
    media.addEventListener('change', cambia)
    return () => media.removeEventListener('change', cambia)
  }, [])

  return largo
}

/**
 * Da dove vengono i membri, per la mappa accanto al titolo.
 *
 * Solo le citta', non i profili interi: quelli hanno la foto dentro, e
 * leggerli tutti per accendere dei puntini peserebbe megabyte (vedi
 * listLuoghiMembri). E solo quando la mappa si vede, cioe' dal computer: sul
 * telefono non si scarica niente. Letti una volta restano, anche se la
 * finestra si stringe e poi si riallarga.
 *
 * `luoghi` e' null finche' non e' tutto arrivato: intanto si vede l'Italia
 * spenta, che non sposta niente quando poi si accende. Con `errore` la mappa
 * non si mostra proprio: un'Italia tutta "ancora nessuno" direbbe il falso.
 */
function useMappaDeiMembri(attiva) {
  const [membri, setMembri] = useState(null)
  const [fallita, setFallita] = useState(false)
  const letti = membri !== null

  useEffect(() => {
    if (!attiva || letti || fallita || !isFirebaseConfigured) return undefined
    let vivo = true
    listLuoghiMembri()
      .then((elenco) => vivo && setMembri(conProfiliDelCodice(elenco)))
      .catch((e) => {
        console.warn('[YET] Non riesco a leggere da dove vengono i membri.', e)
        if (vivo) setFallita(true)
      })
    return () => {
      vivo = false
    }
  }, [attiva, letti, fallita])

  const elenco = membri ?? NESSUNO
  const citta = useMemo(() => tutteLeCitta(elenco), [elenco])
  /* Piu' chi sta sulla mappa senza un profilo: vedi config/gruppo.js. */
  const perMappa = useMemo(() => conChiStaSoloSullaMappa(elenco), [elenco])
  const luoghi = useLuoghi(perMappa, letti, citta, attiva)

  return { luoghi, errore: fallita || !isFirebaseConfigured }
}

/** Le ultime notizie pubblicate, dalla piu' recente. */
function useUltimeNotizie() {
  const [notizie, setNotizie] = useState([])

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    const stop = listenNews(
      { onlyPublished: true },
      (items) => vivo && setNotizie(items.slice(0, NOTIZIE_IN_HOME)),
      (e) => console.warn('[YET] Non riesco a leggere le notizie.', e),
    )
    return () => {
      vivo = false
      stop?.()
    }
  }, [])

  return notizie
}
