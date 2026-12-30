import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import ErrorState from '../components/ErrorState.jsx'
import Icona from '../components/Icona.jsx'
import Manca from '../components/Manca.jsx'
import { MappaConUnPosto } from '../components/MappaItalia.jsx'
import SchedaMembro from '../components/SchedaMembro.jsx'
import { VoceProgetto } from '../components/SchedaProgetto.jsx'
import SchedaVolume, { ProssimoVolume } from '../components/SchedaVolume.jsx'
import Yet from '../components/Yet.jsx'
import { progettiConPersone } from '../config/cantiere.js'
import { conChiStaSoloSullaMappa } from '../config/gruppo.js'
import {
  chiaveDaIndirizzo,
  cittaInLingua,
  conPreposizione,
  eUnaRegione,
  luoghiScritti,
  membroInCitta,
  ordinaPersone,
  percorsoCitta,
  tutteLeCitta,
} from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { useLargo } from '../lib/largo.js'
import { useMembri, useProfili, useVicino } from '../lib/letture.js'
import { maiuscola } from '../lib/numeri.js'
import { normalizza } from '../lib/slug.js'
import { useVolumi } from '../lib/volumi.js'

import s from './Citta.module.css'

/* Un elenco vuoto che resta lo stesso fra un disegno e l'altro. */
const NESSUNO = []

/* Due righe di persone e due di progetti. Il resto dietro un bottone: a Torino
   sono ventisei, e sotto ci sono le altre citta'. */
const PERSONE = 8
const PROGETTI = 6

/**
 * La pagina di una citta': /citta/torino.
 *
 * Chi arriva qui di solito ci vive, e vuole sapere tre cose: ci siete gia'
 * venuti, c'e' qualcuno, cosa fa. Nell'ordine sono i volumi, le persone, i
 * progetti. Dove non siamo mai stati la pagina lo dice, e subito sotto dice
 * come si fa a portarci una serata.
 *
 * NON C'E' UN ELENCO DI CITTA' da tenere aggiornato: una citta' ha la sua
 * pagina da quando qualcuno la scrive nel profilo, o da quando ci si fa una
 * serata.
 */
export default function Citta() {
  const { slug } = useParams()
  const { lang, t } = useI18n()
  const { membri, errore } = useMembri()
  const { stato, fatti, prossimo } = useVolumi()
  const chiave = chiaveDaIndirizzo(slug)

  const elenco = useMemo(() => tutteLeCitta(conChiStaSoloSullaMappa(membri ?? NESSUNO)), [membri])
  const trovata = elenco.find((c) => c.chiave === chiave) ?? null
  const volumi = fatti.filter((v) => normalizza(v.citta) === chiave)
  const inArrivo = prossimo.quando && normalizza(prossimo.citta) === chiave ? prossimo : null

  const scritta = trovata?.etichetta ?? volumi[0]?.citta ?? inArrivo?.citta ?? null
  const nome = cittaInLingua(scritta, lang)
  const dove = scritta && conPreposizione(nome, eUnaRegione(chiave), t)

  const abitanti = useMemo(
    () => ordinaPersone((membri ?? NESSUNO).filter((m) => membroInCitta(m, chiave))).tutti,
    [membri, chiave],
  )
  const progetti = useMemo(() => {
    const qui = new Set(abitanti.map((m) => m.uid))
    return membri
      ? progettiConPersone(membri).filter((p) => p.persone.some((x) => qui.has(x.uid)))
      : NESSUNO
  }, [membri, abitanti])

  useEffect(() => {
    if (!dove) return undefined
    const prima = document.title
    document.title = t('titoli.citta', { dove })
    return () => {
      document.title = prima
    }
  }, [dove, t])

  if (!scritta) {
    /* Prima si guarda anche il calendario: il giorno in cui si annuncia la
       prima serata in una citta' nuova, quella serata e' l'unica cosa che c'e'. */
    if (membri && stato !== 'caricamento') return <Mancante elenco={elenco} />
    return (
      <div className={`${s.attesa} container`} aria-busy={!errore}>
        {errore ? (
          <ErrorState
            titolo="h1"
            title={t('citta.erroreTitolo')}
            message={t('errori.reteFirestore')}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <p className="sr-only" role="status">
            {t('citta.caricamento')}
          </p>
        )}
      </div>
    )
  }

  const senzaProfilo = membri && trovata ? trovata.conteggio - abitanti.length : 0
  const numeri = [
    trovata && t(trovata.conteggio === 1 ? 'mappa.personaUna' : 'mappa.personeTante', { n: trovata.conteggio }),
    volumi.length > 0 && t(volumi.length === 1 ? 'citta.unVolume' : 'citta.tantiVolumi', { n: volumi.length }),
    progetti.length > 0 &&
      t(progetti.length === 1 ? 'cantiere.unProgetto' : 'cantiere.tantiProgetti', { n: progetti.length }),
  ].filter(Boolean)

  return (
    <>
      <Testata nome={nome} scritta={scritta} numeri={numeri} />

      <section className={`${s.sezione} container`} aria-labelledby="citta-volumi">
        <h2 className={volumi.length > 0 || inArrivo ? s.titoloSezione : 'sr-only'} id="citta-volumi">
          {t('citta.volumi')}
        </h2>
        {(volumi.length > 0 || inArrivo) && (
          <ul className={s.volumi}>
            {inArrivo && (
              <li>
                <ProssimoVolume volume={inArrivo} />
              </li>
            )}
            {volumi.map((volume) => (
              <li key={volume.chiave}>
                <SchedaVolume volume={volume} />
              </li>
            ))}
          </ul>
        )}
        {!inArrivo && (
          <Manca
            /* "Non ci siamo mai visti" solo a calendario letto. L'altra frase e'
               vera sempre, anche se il calendario non risponde. */
            titolo={
              volumi.length === 0 && (stato === 'pronto' || stato === 'spento') ? (
                <Yet>{t('citta.nessunVolume', { dove, Dove: maiuscola(dove) })}</Yet>
              ) : (
                <p>{t('citta.portaTitolo', { dove, citta: nome })}</p>
              )
            }
            azione={
              <Link className={s.scrivici} to="/contatti">
                {t('citta.portaAzione')}
              </Link>
            }
          >
            {t('citta.portaServe')}
          </Manca>
        )}
      </section>

      {membri && (
        <Persone
          abitanti={abitanti}
          senzaProfilo={senzaProfilo}
          chiave={chiave}
          manca={t('citta.nessunaPersona', { dove, Dove: maiuscola(dove) })}
        />
      )}

      <Progetti progetti={progetti} key={chiave} />

      <Altre elenco={elenco} questa={chiave} />
    </>
  )
}

/**
 * L'apertura, scura come la fascia della home da cui si arriva quasi sempre:
 * il nome che la' era in mezzo agli altri qui e' da solo.
 */
function Testata({ nome, scritta, numeri }) {
  const { t } = useI18n()
  const largo = useLargo()

  return (
    <header className={s.testata}>
      <div className={`${s.dentro} container`}>
        <div className={s.testi}>
          <Link className={s.indietro} to="/home#citta">
            <Icona nome="freccia-sx" size={18} />
            {t('citta.tutte')}
          </Link>
          <div>
            <h1 className={s.nome}>{nome}</h1>
            <p className={s.numeri}>{numeri.join(' · ')}</p>
          </div>
        </div>
        {largo && (
          <div className={s.mappa}>
            <MappaConUnPosto citta={scritta} soloInItalia />
          </div>
        )}
      </div>
    </header>
  )
}

/** Chi ci vive: le prime facce, e chi e' nel gruppo senza un profilo. */
function Persone({ abitanti, senzaProfilo, chiave, manca }) {
  const { t } = useI18n()
  const [ref, vicina] = useVicino()
  const primi = abitanti.slice(0, PERSONE)
  const profili = useProfili(primi.map((m) => m.uid), vicina)
  /* Coi profili arrivano le foto, e chi ce l'ha passa davanti: succede prima
     che la sezione si veda. */
  const inOrdine = ordinaPersone(primi.map((m) => profili.get(m.uid) ?? m)).tutti

  return (
    <section className={`${s.sezione} container`} aria-labelledby="citta-persone" ref={ref}>
      <h2 className={s.titoloSezione} id="citta-persone">
        {t('citta.persone')}
      </h2>

      {primi.length > 0 && (
        <ul className={s.persone}>
          {inOrdine.map((persona) => (
            <li key={persona.uid}>
              {/* Chi ha scritto due citta' le tiene: "Sondrio/Milano" qui
                  dice qualcosa. */}
              <SchedaMembro
                persona={persona}
                conCitta={luoghiScritti(persona.location).length > 1}
                riga
              />
            </li>
          ))}
        </ul>
      )}

      {abitanti.length > primi.length && (
        <Link className={s.altri} to={`/vetrina?citta=${chiave}`}>
          {t('citta.tuttiInVetrina', { n: abitanti.length })}
        </Link>
      )}

      {senzaProfilo > 0 && (
        <p className={s.nota}>
          {t(senzaProfilo === 1 ? 'citta.soloNelGruppoUna' : 'citta.soloNelGruppo', { n: senzaProfilo })}
        </p>
      )}

      {abitanti.length === 0 && senzaProfilo === 0 && (
        <div className={s.nota}>
          <Yet>{manca}</Yet>
        </div>
      )}
    </section>
  )
}

/** Cosa ci si costruisce. Se non c'e' niente la sezione non c'e'. */
function Progetti({ progetti }) {
  const { t } = useI18n()
  const [tutti, setTutti] = useState(false)
  if (progetti.length === 0) return null

  const visti = tutti ? progetti : progetti.slice(0, PROGETTI)
  const altri = progetti.length - visti.length

  return (
    <section className={`${s.sezione} container`} aria-labelledby="citta-progetti">
      <h2 className={s.titoloSezione} id="citta-progetti">
        {t('citta.cantiere')}
      </h2>
      <ul className={s.progetti}>
        {visti.map((progetto) => (
          <VoceProgetto progetto={progetto} conCitta={false} key={progetto.id} />
        ))}
      </ul>
      {altri > 0 && (
        <button type="button" className={s.altri} onClick={() => setTutti(true)}>
          {t(altri === 1 ? 'citta.unAltroProgetto' : 'citta.altriProgetti', { n: altri })}
        </button>
      )}
    </section>
  )
}

/** Tutte le altre citta', una dietro l'altra. */
function Altre({ elenco, questa = null }) {
  const { lang, t } = useI18n()
  const altre = elenco.filter((c) => c.chiave !== questa)
  /* Finche' i membri non arrivano nell'elenco c'e' al massimo chi sta nel
     codice: una citta' sola non e' "le altre citta'". */
  if (altre.length < 2) return null

  return (
    <nav className={`${s.sezione} container`} aria-labelledby="citta-altre">
      <h2 className={s.titoloSezione} id="citta-altre">
        {t('citta.altre')}
      </h2>
      <ul className={s.altre}>
        {altre.map((c) => (
          <li key={c.chiave}>
            <Link className={s.altra} to={percorsoCitta(c.etichetta)}>
              {cittaInLingua(c.etichetta, lang)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Una citta' dove non c'e' nessuno. L'indirizzo non si ripete nella pagina:
 * chiunque puo' scriverci quello che vuole, e la frase la firmerebbe YET.
 */
function Mancante({ elenco }) {
  const { t } = useI18n()

  return (
    <>
      <div className={`${s.mancante} container`}>
        <Yet come="h1" className={s.mancanteTitolo}>
          {t('citta.mancaTitolo')}
        </Yet>
        <p className={s.mancanteTesto}>{t('citta.mancaTesto')}</p>
        <div className={s.mancanteAzioni}>
          <Link className={s.entra} to="/join">
            {t('hero.entra')}
          </Link>
          <Link className={s.scriviciChiaro} to="/contatti">
            {t('citta.portaAzione')}
          </Link>
        </div>
      </div>
      <Altre elenco={elenco} />
    </>
  )
}
