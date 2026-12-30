import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import MappaItalia, { REGIONI_IN_TUTTO, useLuoghi } from '../components/MappaItalia.jsx'
import SchedaMembro from '../components/SchedaMembro.jsx'
import { PERSONE_SOLO_NEL_GRUPPO, conChiStaSoloSullaMappa } from '../config/gruppo.js'
import { useAuth } from '../lib/auth.jsx'
import {
  cittaInLingua,
  cittaValida,
  eUnaRegione,
  filtriCitta,
  membroInCitta,
  ordinaPersone,
  tutteLeCitta,
} from '../lib/citta.js'
import { conProfiliDelCodice } from '../config/profili.js'
import { listUsers } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { ricordaProfili } from '../lib/letture.js'
import { memberName } from '../lib/members.jsx'
import { prefersReducedMotion } from '../lib/motion.js'

import s from './Membri.module.css'

/* =========================================================================
   La vetrina, come la tavola "Vetrina" in Figma.

   In cima il titolo, i numeri e la mappa, che e' anche un filtro. Sotto i
   filtri per citta', chi organizza e tutti gli altri. Sul computer le
   persone sono schede in griglia; sul telefono righe, che in un elenco lungo
   si scorrono piu' in fretta.
   ========================================================================= */

/* Quante schede alla volta: tre righe da quattro sul computer. Le altre con
   "Mostra altri profili". Tutte insieme erano 45 foto da decodificare prima
   di poter scorrere. */
const PASSO = 12

/* Quante schede fantasma durante il caricamento: due righe sul computer. */
const FANTASMI = 8

/* Ordinamento italiano, insensibile ad accenti e maiuscole. Costruito una
   volta sola: creare un Intl.Collator dentro un comparatore lo ricrea a ogni
   confronto ed è costoso. */
const collator = new Intl.Collator('it', { sensitivity: 'base', numeric: true })

/* Ordine alfabetico e NON per data: un documento appena creato ha createdAt
   null per qualche istante, e ordinare per data farebbe saltare quel profilo
   fra un caricamento e l'altro. Lo spareggio sull'uid rende l'ordine
   deterministico anche fra due omonimi. */
function sortMembers(list) {
  return [...list].sort((a, b) => {
    const byName = collator.compare(memberName(a), memberName(b))
    if (byName !== 0) return byName
    return collator.compare(a.uid, b.uid)
  })
}

/**
 * Il nome accessibile di un filtro: "Roma 3 profili".
 *
 * Senza, il bottone contiene un testo e uno <span> attaccati, e uno screen
 * reader li unisce senza spazio: "Roma3". Il nome comincia con l'etichetta
 * visibile e la contiene per intero (WCAG 2.5.3), cosi' chi comanda il sito
 * a voce puo' dire quello che legge.
 */
function etichettaFiltro(etichetta, quanti, t) {
  return t(quanti === 1 ? 'vetrina.filtroAriaUno' : 'vetrina.filtroAriaTanti', {
    citta: etichetta,
    n: quanti,
  })
}

export default function Membri() {
  const { user } = useAuth()
  const { lang, t } = useI18n()

  /* `=== false` e non `!`: se il flag arrivasse undefined preferiamo provare
     a leggere e mostrare un errore vero, invece di accusare l'ambiente. */
  const configured = isFirebaseConfigured !== false

  const [status, setStatus] = useState(configured ? 'loading' : 'unconfigured')
  const [members, setMembers] = useState([])
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!configured) {
      setStatus('unconfigured')
      return undefined
    }

    /* `alive` serve sia allo smontaggio sia al doppio effetto di StrictMode
       in sviluppo: senza, la prima lettura potrebbe risolvere dopo la
       seconda e riscrivere uno stato piu' vecchio. */
    let alive = true
    setStatus('loading')
    setError(null)

    listUsers()
      .then((list) => {
        if (!alive) return
        /* Un documento senza uid non e' indicizzabile come key di React e
           non e' nemmeno un profilo utile: si scarta. */
        const clean = (Array.isArray(list) ? list : []).filter((item) => item && item.uid)
        /* Piu' chi fa parte di YET senza un account: vedi config/profili.js. */
        const tutti = conProfiliDelCodice(clean)
        ricordaProfili(tutti)
        setMembers(sortMembers(tutti))
        setStatus('ready')
      })
      .catch((err) => {
        if (!alive) return
        setError(err)
        setStatus('error')
      })

    return () => {
      alive = false
    }
  }, [configured, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  /* Chi organizza (co-fondatori, admin, referenti di citta') e tutti gli
     altri. La regola sta in lib/citta.js, la stessa che usa la home. */
  const { organizzatori, altri } = ordinaPersone(members)

  /* I filtri: le citta' con abbastanza gente da meritare un bottone (la
     soglia sta in lib/citta.js). Le altre stanno dietro "Altre N citta'". */
  const filtri = useMemo(() => filtriCitta(members), [members])

  /* Tutte le citta', anche quelle di una persona sola: la mappa ne ha un
     puntino per ciascuna, e toccare Gela deve mostrare chi c'e' a Gela. */
  const citta = useMemo(() => tutteLeCitta(members), [members])
  /* Sulla mappa anche chi un profilo non ce l'ha (config/gruppo.js): accende
     il suo puntino, ma qui sotto non ha una scheda. */
  const perMappa = useMemo(() => conChiStaSoloSullaMappa(members), [members])
  const luoghi = useLuoghi(perMappa, status === 'ready', citta)

  /* La citta' scelta vive nell'INDIRIZZO e non in uno useState, cosi'
     /vetrina?citta=roma e' un link che si puo' mandare a qualcuno. `replace`
     nella scrittura: senza, ogni tocco su un filtro aggiungerebbe una voce
     alla cronologia e il tasto Indietro ripercorrerebbe i filtri uno a uno.
     La query si ricostruisce da quella attuale: un domani un altro
     parametro sulla stessa pagina non deve sparire per un filtro. */
  const [searchParams, setSearchParams] = useSearchParams()
  const cittaScelta = cittaValida(searchParams.get('citta'), citta)
  const etichettaScelta = cittaInLingua(
    citta.find((f) => f.chiave === cittaScelta)?.etichetta ?? '',
    lang,
  )

  const scegliCitta = useCallback(
    (chiave) => {
      const params = new URLSearchParams(searchParams)
      if (chiave) params.set('citta', chiave)
      else params.delete('citta')
      setSearchParams(params, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  /* Dalla mappa si filtra E si scende alle schede: la mappa sta in cima e le
     schede molto piu' sotto, e un filtro che cambia qualcosa fuori dallo
     schermo sembra un tocco andato a vuoto. */
  const scegliDallaMappa = useCallback(
    (chiave) => {
      scegliCitta(chiave)
      if (!chiave) return
      document.getElementById('persone')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [scegliCitta],
  )

  /* "Altre N citta'": le citta' sotto la soglia, raccolte in un bottone solo
     che le apre tutte. Prima si raggiungevano solo dalla mappa. */
  const [altreAperte, setAltreAperte] = useState(false)
  const altreCitta = citta.filter((c) => !filtri.some((f) => f.chiave === c.chiave))
  const pillole = altreAperte ? [...filtri, ...altreCitta] : filtri

  /* La citta' scelta dalla mappa che fra i bottoni non c'e'. Compare in
     fondo alla riga, gia' premuta: senza, le schede si ridurrebbero con
     nessun bottone acceso, e niente direbbe ne' perche' ne' come tornare a
     "Tutti". */
  const cittaFuoriRiga =
    cittaScelta && !pillole.some((f) => f.chiave === cittaScelta)
      ? citta.find((f) => f.chiave === cittaScelta)
      : null
  const nascoste = altreAperte ? [] : altreCitta.filter((c) => c.chiave !== cittaFuoriRiga?.chiave)

  /* Il filtro vale per ENTRAMBI i gruppi: scegliendo Roma, il numero sul
     bottone deve corrispondere alle schede che si vedono, organizzatori
     compresi. */
  const organizzatoriVisibili = organizzatori.filter((m) => membroInCitta(m, cittaScelta))
  const membriVisibili = altri.filter((m) => membroInCitta(m, cittaScelta))

  /* Quante schede si vedono. Il numero e' legato alla citta' per cui e'
     stato chiesto: cambiando citta' si riparte dalle prime dodici, senza un
     effetto che lo azzeri un giro dopo (e un fotogramma con il numero
     vecchio). */
  const [pagina, setPagina] = useState({ citta: '', quanti: PASSO })
  const quanti = pagina.citta === cittaScelta ? pagina.quanti : PASSO
  const membriMostrati = membriVisibili.slice(0, quanti)

  /* Aprendo "Altre N citta'" il bottone sparisce, e con lui il focus di chi
     usa la tastiera: lo si porta sulla prima citta' comparsa. */
  const primaAltra = useRef(null)
  useEffect(() => {
    if (altreAperte) primaAltra.current?.focus()
  }, [altreAperte])

  const count = members.length
  /* Lo stesso numero della home: i profili PIU' chi e' nel gruppo WhatsApp
     ma un profilo non l'ha fatto (vedi config/gruppo.js). Due numeri diversi
     per "quanti siamo" in due pagine dello stesso sito farebbero dubitare di
     tutti e due. */
  const inTutto = count + PERSONE_SOLO_NEL_GRUPPO
  const visibili = organizzatoriVisibili.length + membriVisibili.length

  const liveMessage =
    status === 'loading'
      ? t('vetrina.liveCaricamento')
      : status === 'error'
        ? t('vetrina.liveErrore')
        : status !== 'ready'
          ? ''
          : /* Con un filtro attivo si annuncia il filtro: chi non vede lo
               schermo deve sapere che le schede sono diminuite perche' l'ha
               chiesto lui, non perche' la pagina si e' rotta. */
            etichettaScelta
            ? t(visibili === 1 ? 'vetrina.liveCittaUno' : 'vetrina.liveCittaTanti', {
                n: visibili,
                citta: etichettaScelta,
              })
            : t(count === 1 ? 'vetrina.liveCaricatoUno' : 'vetrina.liveCaricatiTanti', {
                n: count,
              })

  const numeri =
    status === 'ready' && count > 0
      ? {
          persone: inTutto,
          /* Con chi sta solo sulla mappa, come nella home: Pescara un puntino
             ce l'ha. "Calabria" invece non e' una citta'. */
          citta: tutteLeCitta(perMappa).filter((c) => !eUnaRegione(c.chiave)).length,
          regioni: luoghi?.regioni ?? null,
        }
      : null

  return (
    <>
      <section className={`${s.apertura} container`} aria-labelledby="vetrina-titolo">
        <div className={s.aperturaTesto}>
          <h1 className={s.titolo} id="vetrina-titolo">
            {t('vetrina.titolo')}
          </h1>
          <p className={s.lead}>{t('vetrina.lead')}</p>
          <p className={s.leadSecondo}>{t('vetrina.leadSecond')}</p>
          {/* Compaiono solo a dati arrivati: "0 persone" mentre si carica
              sarebbe una frase falsa. */}
          {numeri && <Numeri {...numeri} className={s.numeriApertura} />}
        </div>

        {/* La mappa c'e' mentre si carica (vuota, fa da sagoma) e quando ci
            sono persone da metterci. Non sopra un errore o un elenco vuoto:
            l'Italia senza luci li' direbbe che YET non ha membri, e "tocca un
            puntino" senza puntini sarebbe un invito a vuoto. */}
        {(status === 'loading' || (status === 'ready' && count > 0)) && (
          <div className={s.mappaBlocco}>
            <div className={s.mappaInfo}>
              <h2 className={s.mappaTitolo}>{t('mappa.titolo')}</h2>
              {numeri && <Numeri {...numeri} className={s.numeriScheda} />}
              {luoghi?.punti.some((p) => p.filtro) && (
                <p className={s.mappaSuggerimento}>{t('mappa.suggerimento')}</p>
              )}
            </div>
            <div className={s.mappaDisegno}>
              <MappaItalia luoghi={luoghi} cittaScelta={cittaScelta} onScegli={scegliDallaMappa} />
            </div>
          </div>
        )}
      </section>

      <div className="container" id="persone" aria-busy={status === 'loading'}>
        {/* Regione di stato sempre presente nel DOM: se comparisse solo a
            caricamento finito, molti screen reader non annuncerebbero nulla. */}
        <p className="sr-only" role="status">
          {liveMessage}
        </p>

        {status === 'unconfigured' && (
          <div className={s.avviso}>
            <h2 className={s.avvisoTitolo}>{t('vetrina.spentoTitolo')}</h2>
            <p className={s.avvisoTesto}>{t('vetrina.spentoTesto')}</p>
          </div>
        )}

        {status === 'loading' && (
          <ul className={`${s.griglia} ${s.grigliaCarica}`} aria-hidden="true">
            {Array.from({ length: FANTASMI }, (_, i) => (
              <li className={s.fantasma} key={i}>
                <span className={s.fantasmaFoto} />
                <span className={s.fantasmaTesto}>
                  <span className={s.fantasmaRiga} />
                  <span className={`${s.fantasmaRiga} ${s.fantasmaCorta}`} />
                </span>
              </li>
            ))}
          </ul>
        )}

        {status === 'error' && (
          <div className={s.stato}>
            <ErrorState
              title={t('vetrina.erroreTitolo')}
              message={
                error?.code === 'permission-denied'
                  ? t('vetrina.errorePermessi')
                  : /* 'unavailable' arriva da esigiRisposta in lib/db.js: la
                       richiesta non e' partita, quasi sempre per un blocco
                       dentro il browser. E' l'unico caso in cui chi guarda
                       puo' fare qualcosa per risolverlo. */
                    error?.code === 'unavailable'
                    ? t('vetrina.erroreRete')
                    : t('vetrina.erroreGenerico')
              }
              onRetry={retry}
            />
          </div>
        )}

        {status === 'ready' && count === 0 && (
          <div className={s.stato}>
            <EmptyState
              title={t('vetrina.vuotoTitolo')}
              yet
              action={
                <Link className={s.cta} to="/join">
                  {t('hero.entra')}
                </Link>
              }
            >
              {t('vetrina.vuotoTesto')}
            </EmptyState>
          </div>
        )}

        {status === 'ready' && count > 0 && (
          <>
            {/* --- I filtri per citta' -------------------------------------
                Bottoni e non link: e' un interruttore, e aria-pressed e'
                esattamente cio' che uno screen reader deve sentire. Che
                l'indirizzo cambi lo stesso e' un effetto voluto (il link a
                una citta' si puo' mandare a qualcuno). */}
            {(filtri.length > 0 || cittaFuoriRiga) && (
              <div className={s.filtri}>
                <p className={s.filtriTitolo} id="filtri-titolo">
                  {t('vetrina.filtroTitolo')}
                </p>
                <div className={s.filtriRiga} role="group" aria-labelledby="filtri-titolo">
                  <button
                    type="button"
                    className={s.filtro}
                    aria-pressed={cittaScelta === ''}
                    aria-label={etichettaFiltro(t('vetrina.filtroTutti'), count, t)}
                    onClick={() => scegliCitta('')}
                  >
                    {t('vetrina.filtroTutti')}{' '}
                    <span className={s.conta}>{count}</span>
                  </button>
                  {pillole.map((filtro, i) => (
                    <button
                      key={filtro.chiave}
                      ref={i === filtri.length ? primaAltra : undefined}
                      type="button"
                      className={s.filtro}
                      aria-pressed={cittaScelta === filtro.chiave}
                      aria-label={etichettaFiltro(cittaInLingua(filtro.etichetta, lang), filtro.conteggio, t)}
                      onClick={() => scegliCitta(filtro.chiave)}
                    >
                      {cittaInLingua(filtro.etichetta, lang)}{' '}
                      <span className={s.conta}>{filtro.conteggio}</span>
                    </button>
                  ))}
                  {cittaFuoriRiga && (
                    <button
                      type="button"
                      className={s.filtro}
                      aria-pressed="true"
                      aria-label={etichettaFiltro(etichettaScelta, cittaFuoriRiga.conteggio, t)}
                      onClick={() => scegliCitta('')}
                    >
                      {etichettaScelta}{' '}
                      <span className={s.conta}>{cittaFuoriRiga.conteggio}</span>
                    </button>
                  )}
                  {nascoste.length > 0 && (
                    <button
                      type="button"
                      className={s.filtro}
                      onClick={() => setAltreAperte(true)}
                    >
                      {t('vetrina.altreCitta', { n: nascoste.length })}
                      <span className={s.conta}>
                        {nascoste.reduce((n, c) => n + c.conteggio, 0)}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* --- Chi organizza --------------------------------------------
                Per primo perche' e' la domanda che si fa chi arriva da fuori,
                "chi c'e' dietro?", prima ancora di sfogliare i membri. */}
            {organizzatoriVisibili.length > 0 && (
              <section className={s.gruppo} aria-labelledby="chi-organizza">
                <div className={s.gruppoTesta}>
                  <h2 className={s.gruppoTitolo} id="chi-organizza">
                    {t('vetrina.chiOrganizza')}
                  </h2>
                  <p className={s.gruppoNota}>{t('vetrina.chiOrganizzaNota')}</p>
                </div>
                <ul className={s.griglia}>
                  {organizzatoriVisibili.map((member) => (
                    <li key={member.uid}>
                      <SchedaMembro persona={member} riga tuo={user?.uid === member.uid} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* --- Tutti gli altri ------------------------------------------ */}
            {membriVisibili.length > 0 && (
              <section className={s.gruppo} aria-labelledby="i-membri">
                <div className={`${s.gruppoTesta} ${s.gruppoTestaRiga}`}>
                  <h2 className={s.gruppoTitolo} id="i-membri">
                    {organizzatoriVisibili.length > 0 ? t('vetrina.iMembri') : t('vetrina.laCommunity')}
                  </h2>
                  <p className={s.gruppoConta}>
                    {membriVisibili.length}{' '}
                    {membriVisibili.length === 1 ? t('vetrina.profiloUno') : t('vetrina.profiliTanti')}
                  </p>
                </div>
                <ul className={s.griglia}>
                  {membriMostrati.map((member) => (
                    <li key={member.uid}>
                      <SchedaMembro persona={member} riga tuo={user?.uid === member.uid} />
                    </li>
                  ))}
                </ul>

                {membriVisibili.length > membriMostrati.length && (
                  <div className={s.altri}>
                    <button
                      type="button"
                      className={s.altriBottone}
                      onClick={() => setPagina({ citta: cittaScelta, quanti: quanti + PASSO })}
                    >
                      {t('vetrina.mostraAltri')}
                    </button>
                    <p className={s.altriConta}>
                      {t('vetrina.mostrati', { n: membriMostrati.length, tot: membriVisibili.length })}
                    </p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </>
  )
}

/**
 * Persone, citta', regioni. Le stesse cifre stanno in due posti: sotto il
 * titolo sul computer, nel riquadro della mappa sul telefono. Si vede una
 * copia sola per volta (l'altra e' display:none, quindi nemmeno uno screen
 * reader la legge).
 */
function Numeri({ persone, citta, regioni, className }) {
  const { t } = useI18n()
  return (
    <ul className={`${s.numeri} ${className}`} aria-label={t('vetrina.numeriTitolo')}>
      <li className={s.numeroVoce}>
        <span className={s.numero}>{persone}</span>
        <span className={s.numeroEtichetta}>
          {t(persone === 1 ? 'vetrina.numeroPersona' : 'vetrina.numeroPersone')}
        </span>
      </li>
      <li className={s.numeroVoce}>
        <span className={s.numero}>{citta}</span>
        <span className={s.numeroEtichetta}>{t('vetrina.numeroCitta')}</span>
      </li>
      {regioni !== null && (
        <li className={s.numeroVoce}>
          <span className={s.numero}>{regioni}</span>
          <span className={s.numeroEtichetta}>
            {t(regioni === 1 ? 'vetrina.numeroRegione' : 'vetrina.numeroRegioni', {
              totale: REGIONI_IN_TUTTO,
            })}
          </span>
        </li>
      )}
    </ul>
  )
}
