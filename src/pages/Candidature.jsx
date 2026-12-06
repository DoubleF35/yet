import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import Avatar from '../components/Avatar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import GruppoWhatsApp from '../components/GruppoWhatsApp.jsx'
import Icona from '../components/Icona.jsx'
import Skeleton from '../components/Skeleton.jsx'
import TestataPannello from '../components/TestataPannello.jsx'
import { chiaveOpzione } from '../config/candidatura.js'
import { ESITI, FASCE, aCsv, componiDossiers, conteggi, filtra } from '../lib/candidature.js'
import {
  adminGetGruppo,
  adminListUsers,
  aggiornaValutazione,
  listCandidature,
  toDate,
} from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { useInCimaQuandoPronta } from '../lib/scorrimento.js'

import s from './Candidature.module.css'

/* =========================================================================
   L'ELENCO DELLE CANDIDATURE

   La coda delle richieste (/admin/richieste) risponde a "chi devo approvare
   adesso". Questa pagina risponde a una domanda diversa, che arriva dopo:
   "a chi ho gia' scritto, chi mi manca, e chi ho deciso di prendere". Sono
   due mestieri e stanno su due pagine, come le richieste stanno fuori dal
   pannello per non finire in mezzo alle notizie.

   IL PUNTEGGIO NON SI LEGGE DAL DATABASE perche' nel database non c'e': lo
   calcola componiDossiers() mentre guardi la pagina. Vedi lib/punteggio.js.

   QUANTO PESA. Si leggono tutte le candidature e tutti i profili, e i profili
   si portano dietro la foto come data URL: oggi sono meno di un megabyte in
   tutto. E' il prezzo di poter filtrare e contare senza un server, e lo paga
   solo chi e' admin, una volta per apertura della pagina. Il giorno in cui
   fosse troppo, la strada non e' alleggerire questa lettura: e' smettere di
   tenere le foto dentro i documenti.
   ========================================================================= */

/* Si apre su «Da scrivere»: e' il lavoro da fare, e chi apre il pannello
   apre per farlo. «Tutte» e' a una pillola di distanza. */
const FILTRI_VUOTI = {
  testo: '',
  scritto: 'da-scrivere',
  esito: 'tutti',
  fascia: 'tutte',
  senzaLinkedin: false,
}

/* Le cinque viste in cima, come le pillole della tavola Figma. Ognuna e' una
   combinazione dei due filtri che contano (scritto o no, com'e' finita): le
   due domande restano separate nei dati, ma chi scorre ne fa una alla volta. */
const VISTE = [
  { chiave: 'daScrivere', scritto: 'da-scrivere', esito: 'tutti' },
  { chiave: 'daDecidere', scritto: 'tutti', esito: 'non-deciso' },
  { chiave: 'nelSito', scritto: 'tutti', esito: 'accettato' },
  { chiave: 'esclusi', scritto: 'tutti', esito: 'escluso' },
  { chiave: 'tutte', scritto: 'tutti', esito: 'tutti' },
]

/* Quanto resta a schermo l'avviso "segnato come scritto", con il suo Annulla. */
const AVVISO_MS = 6000

function cx(...parti) {
  return parti.filter(Boolean).join(' ')
}

/** "oggi", "ieri", "2 dic": quanto basta per capire chi aspetta da piu' tempo. */
function quando(valore, lang, t) {
  const data = toDate(valore)
  if (!data) return '—'
  const adesso = new Date()
  const inizio = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const giorni = Math.round((inizio(adesso) - inizio(data)) / 86400000)
  if (giorni === 0) return t('candidaturePagina.oggi')
  if (giorni === 1) return t('candidaturePagina.ieri')
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'it-IT', {
    day: 'numeric',
    month: 'short',
    ...(data.getFullYear() === adesso.getFullYear() ? {} : { year: 'numeric' }),
  }).format(data)
}

export default function Candidature() {
  const { lang, t } = useI18n()

  const [dossiers, setDossiers] = useState([])
  /* Il gruppo WhatsApp: null finche' non e' letto, o se le regole non lo
     lasciano leggere (non pubblicate): in quel caso il bottone non compare e
     il resto della pagina funziona lo stesso. */
  const [gruppo, setGruppo] = useState(null)
  const [stato, setStato] = useState('loading') // loading | ready | error | spento
  const [errore, setErrore] = useState(null)
  const [tentativo, setTentativo] = useState(0)

  const [filtri, setFiltri] = useState(FILTRI_VUOTI)
  const [altriFiltri, setAltriFiltri] = useState(false)
  const [esitoCsv, setEsitoCsv] = useState('accettato')
  /* Quale strumento della testata e' aperto: il gruppo WhatsApp, il CSV, o
     nessuno. Uno alla volta: due pannelli aperti spingono l'elenco fuori
     dallo schermo. */
  const [strumento, setStrumento] = useState(null)

  /* Quale riga sta salvando la spunta, e l'errore di quella riga. Per riga e
     non globale: con un flag solo, spuntare una casella bloccherebbe tutte le
     altre e un errore non direbbe quale persona non e' stata salvata. */
  const [occupato, setOccupato] = useState({})
  const [erroriRiga, setErroriRiga] = useState({})

  /* LE RIGHE APPENA SPUNTATE RESTANO DOVE SONO, spente, finche' non si cambia
     vista. In «Da scrivere» una persona spuntata non c'entrerebbe piu', e
     vederla sparire sotto il dito e' il modo piu' rapido per spuntare quella
     sbagliata, o per non capire se ha funzionato. */
  const [restano, setRestano] = useState(() => new Set())
  const [avviso, setAvviso] = useState(null) // { uid, nome, scritto }
  const timerAvviso = useRef(null)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStato('spento')
      return undefined
    }

    let vivo = true
    setStato('loading')
    setErrore(null)

    /* Le due letture insieme. Qui pero' servono TUTTE E DUE: senza i profili
       l'elenco non avrebbe nemmeno i nomi, e un elenco di identificativi non
       e' una pagina, e' un dump. Quindi Promise.all e non allSettled. */
    adminGetGruppo()
      .then((g) => vivo && setGruppo(g))
      .catch(() => vivo && setGruppo({ numeri: [], nonLeggibile: true }))

    Promise.all([listCandidature(), adminListUsers()])
      .then(([candidature, profili]) => {
        if (!vivo) return
        setDossiers(componiDossiers(candidature, profili))
        setStato('ready')
      })
      .catch((err) => {
        if (!vivo) return
        setErrore(err)
        setStato('error')
      })

    return () => {
      vivo = false
    }
  }, [tentativo])

  useEffect(() => () => clearTimeout(timerAvviso.current), [])

  /* La pagina si allunga di colpo quando i dati arrivano: senza questo,
     dove ci si ritrova lo decide il browser. Vedi lib/scorrimento.js. */
  useInCimaQuandoPronta(stato === 'ready')

  const numeri = useMemo(() => conteggi(dossiers), [dossiers])
  const contaVista = {
    daScrivere: numeri.daScrivere,
    daDecidere: dossiers.filter((d) => d.esito === null).length,
    nelSito: numeri.nelSito,
    esclusi: numeri.esclusi,
    tutte: numeri.totale,
  }
  const vista = VISTE.find((v) => v.scritto === filtri.scritto && v.esito === filtri.esito)?.chiave
  const filtriInPiu = (filtri.fascia !== 'tutte' ? 1 : 0) + (filtri.senzaLinkedin ? 1 : 0)

  /* I numeri di chi si e' candidato e quelli del gruppo, nella stessa forma
     (+39...): la candidatura salva il numero gia' normalizzato, e il gruppo
     anche, quindi basta confrontarli. */
  const numeriCandidati = useMemo(
    () => new Set(dossiers.map((d) => d.whatsapp).filter(Boolean)),
    [dossiers],
  )
  const numeriGruppo = useMemo(() => new Set(gruppo?.numeri ?? []), [gruppo])
  const visibili = useMemo(() => {
    const dentro = new Set(filtra(dossiers, filtri).map((d) => d.uid))
    return dossiers.filter((d) => dentro.has(d.uid) || restano.has(d.uid))
  }, [dossiers, filtri, restano])

  /* La vista di adesso, in ordine, passata con il link alla scheda: le
     frecce in cima alla scheda la scorrono senza tornare qui. */
  const coda = useMemo(() => visibili.map((d) => d.uid), [visibili])

  /* Cambiando i filtri le righe spente se ne vanno: la vista nuova e' quella
     vera, senza eccezioni rimaste dalla precedente. */
  function cambiaFiltri(aggiorna) {
    setRestano(new Set())
    setFiltri((f) => ({ ...f, ...aggiorna }))
  }

  /* La spunta "da scrivere" si cambia anche da qui e non solo dalla scheda:
     il giro che si fa davvero e' scorrere l'elenco col telefono in mano,
     scrivere, e spuntare. Farlo aprendo e chiudendo venti schede non lo
     farebbe nessuno. */
  const segnaScritto = useCallback(
    async (uid, scritto, nome) => {
      setOccupato((o) => ({ ...o, [uid]: true }))
      setErroriRiga((e) => ({ ...e, [uid]: null }))
      try {
        /* I due campi insieme, sempre: la spunta e la data dell'ultimo
           contatto dicono la stessa cosa, e scriverne uno solo e' il modo in
           cui prima finivano per dire cose opposte. */
        await aggiornaValutazione(uid, { daScrivere: !scritto, contattatoIl: scritto })
        setDossiers((lista) =>
          lista.map((d) =>
            d.uid === uid
              ? { ...d, scritto, contattatoIl: scritto ? new Date() : null }
              : d,
          ),
        )
        setRestano((r) => new Set(r).add(uid))
        clearTimeout(timerAvviso.current)
        setAvviso({ uid, nome, scritto })
        timerAvviso.current = setTimeout(() => setAvviso(null), AVVISO_MS)
      } catch (err) {
        setErroriRiga((e) => ({
          ...e,
          [uid]:
            err?.code === 'permission-denied'
              ? t('candidaturePagina.scritturaRifiutata')
              : err?.message || t('candidaturePagina.operazioneFallita'),
        }))
      } finally {
        setOccupato((o) => ({ ...o, [uid]: false }))
      }
    },
    [t],
  )

  /* Il CSV si fabbrica nel browser e si scarica da un indirizzo che vive il
     tempo di un clic: non c'e' un server a cui chiederlo, e non serve. */
  const scaricaCsv = useCallback(() => {
    const scelti = dossiers.filter((d) => d.esito === esitoCsv)
    const testo = aCsv(scelti, [
      t('candidaturePagina.csv.nome'),
      t('candidaturePagina.csv.whatsapp'),
      t('candidaturePagina.csv.citta'),
      t('candidaturePagina.csv.instagram'),
      t('candidaturePagina.csv.linkedin'),
    ])

    const blob = new Blob([testo], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `yet-${esitoCsv}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }, [dossiers, esitoCsv, t])

  const pronta = stato === 'ready' && dossiers.length > 0
  const apri = (quale) => setStrumento((s) => (s === quale ? null : quale))

  return (
    <div className={s.pagina}>
      <TestataPannello
        titolo={t('candidaturePagina.titolo')}
        lead={t('candidaturePagina.intro')}
        azioni={
          pronta && (
            <>
              {gruppo && !gruppo.nonLeggibile && (
                <button
                  type="button"
                  className={s.bottoneTesto}
                  aria-expanded={strumento === 'gruppo'}
                  aria-controls="strumento-gruppo"
                  onClick={() => apri('gruppo')}
                >
                  {t('candidaturePagina.gruppoBottone')}
                </button>
              )}
              <button
                type="button"
                className={s.bottoneSecondario}
                aria-expanded={strumento === 'csv'}
                aria-controls="strumento-csv"
                onClick={() => apri('csv')}
              >
                <Icona nome="scarica" size={18} />
                {t('candidaturePagina.esportaBottone')}
              </button>
            </>
          )
        }
      />

      {stato === 'spento' && <p className={s.nota}>{t('candidaturePagina.spento')}</p>}

      {stato === 'loading' && (
        <div className={s.scheletro} aria-hidden="true">
          <Skeleton height="2.5rem" width="60%" />
          <Skeleton height="4.75rem" count={5} />
        </div>
      )}

      {stato === 'error' && (
        <ErrorState
          title={t('candidaturePagina.erroreTitolo')}
          message={
            errore?.code === 'permission-denied'
              ? t('candidaturePagina.errorePermessi')
              : t('candidaturePagina.erroreGenerico')
          }
          onRetry={() => setTentativo((n) => n + 1)}
        />
      )}

      {stato === 'ready' && dossiers.length === 0 && (
        <EmptyState title={t('candidaturePagina.vuotoTitolo')}>
          {t('candidaturePagina.vuotoTesto')}
        </EmptyState>
      )}

      {pronta && (
        <>
          {strumento === 'gruppo' && gruppo && (
            <div className={s.strumento} id="strumento-gruppo">
              <GruppoWhatsApp
                key={gruppo.numeri.length}
                gruppo={gruppo}
                onSalvato={setGruppo}
                numeriCandidati={numeriCandidati}
              />
            </div>
          )}

          {strumento === 'csv' && (
            <div className={cx(s.strumento, s.csv)} id="strumento-csv">
              <label className={s.etichetta} htmlFor="csv-esito">
                {t('candidaturePagina.esporta')}
              </label>
              <div className={s.csvRiga}>
                <select
                  className={s.select}
                  id="csv-esito"
                  value={esitoCsv}
                  onChange={(e) => setEsitoCsv(e.target.value)}
                >
                  {ESITI.map((e) => (
                    <option key={e} value={e}>
                      {t(`candidaturePagina.esito.${e}`)}
                    </option>
                  ))}
                </select>
                <button className={s.bottoneScuro} type="button" onClick={scaricaCsv}>
                  {t('candidaturePagina.scarica')}
                </button>
              </div>
            </div>
          )}

          <div className={s.barraFiltri}>
            <div className={s.viste} role="group" aria-label={t('candidaturePagina.viste.aria')}>
              {VISTE.map((v) => (
                <button
                  type="button"
                  className={s.vista}
                  key={v.chiave}
                  aria-pressed={vista === v.chiave}
                  onClick={() => cambiaFiltri({ scritto: v.scritto, esito: v.esito })}
                >
                  {t(`candidaturePagina.viste.${v.chiave}`)}
                  <span className={s.conta}>{contaVista[v.chiave]}</span>
                </button>
              ))}
            </div>

            {/* I filtri si applicano MENTRE scrivi. Invio manda il fuoco ai
                risultati: su un telefono chiude anche la tastiera. */}
            <form
              className={s.strumenti}
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                document.getElementById('risultati')?.focus()
              }}
            >
              <div className={s.cerca}>
                <Icona nome="cerca" size={18} className={s.cercaIcona} />
                <input
                  className={s.cercaCampo}
                  type="search"
                  value={filtri.testo}
                  onChange={(e) => cambiaFiltri({ testo: e.target.value })}
                  placeholder={t('candidaturePagina.cerca')}
                  aria-label={t('candidaturePagina.cerca')}
                />
              </div>
              <button
                type="button"
                className={s.bottoneSecondario}
                aria-expanded={altriFiltri}
                aria-controls="altri-filtri"
                onClick={() => setAltriFiltri((a) => !a)}
              >
                <Icona nome="filtri" size={18} />
                <span className={s.altriFiltriTesto}>{t('candidaturePagina.altriFiltri')}</span>
                {filtriInPiu > 0 && <span className={s.contaFiltri}>{filtriInPiu}</span>}
              </button>
            </form>
          </div>

          {altriFiltri && (
            <div className={s.altriFiltri} id="altri-filtri">
              <select
                className={s.select}
                value={filtri.fascia}
                onChange={(e) => cambiaFiltri({ fascia: e.target.value })}
                aria-label={t('candidaturePagina.fascia.aria')}
              >
                <option value="tutte">{t('candidaturePagina.fascia.tutte')}</option>
                {FASCE.map((f) => (
                  <option key={f} value={f}>
                    {t(`candidaturePagina.fascia.${f}`)}
                  </option>
                ))}
                <option value="ignota">{t('candidaturePagina.fascia.ignota')}</option>
              </select>

              <label className={s.spunta}>
                <input
                  className={s.casella}
                  type="checkbox"
                  checked={filtri.senzaLinkedin}
                  onChange={(e) => cambiaFiltri({ senzaLinkedin: e.target.checked })}
                />
                {t('candidaturePagina.soloSenzaLinkedin')}
              </label>

              <button
                className={s.bottoneTesto}
                type="button"
                onClick={() => cambiaFiltri({ fascia: 'tutte', senzaLinkedin: false })}
              >
                {t('candidaturePagina.azzera')}
              </button>
            </div>
          )}

          {/* tabIndex -1 per poterci mandare il fuoco con Invio, aria-live
              perche' chi non vede lo schermo sappia quante ne sono rimaste
              senza dover rileggere tutto l'elenco. A vista lo dicono gia' i
              numeri sulle pillole. */}
          <p className="sr-only" id="risultati" tabIndex={-1} aria-live="polite">
            {visibili.length === 1
              ? t('candidaturePagina.unRisultato')
              : t('candidaturePagina.risultati', { n: visibili.length })}
          </p>

          {visibili.length === 0 ? (
            <div className={s.nessuno}>
              <p>{t('candidaturePagina.nessunRisultato')}</p>
              {vista !== 'tutte' && (
                <button
                  type="button"
                  className={s.bottoneSecondario}
                  onClick={() => cambiaFiltri({ scritto: 'tutti', esito: 'tutti' })}
                >
                  {t('candidaturePagina.cercaInTutte')}
                </button>
              )}
            </div>
          ) : (
            <div className={s.tabella}>
              {/* Le intestazioni delle colonne sono solo per gli occhi: ogni
                  cella dice gia' da sola cos'e', e a chi legge con uno screen
                  reader le parole che servono le diamo dentro la riga. */}
              <div className={s.intestazione} aria-hidden="true">
                <span>{t('candidaturePagina.colonne.persona')}</span>
                <span>{t('candidaturePagina.colonne.progetto')}</span>
                <span>{t('candidaturePagina.colonne.arrivata')}</span>
                <span>{t('candidaturePagina.colonne.whatsapp')}</span>
                <span>{t('candidaturePagina.colonne.esito')}</span>
              </div>

              <ul className={s.elenco}>
                {visibili.map((d) => {
                  const nome = d.nome ?? t('candidaturePagina.senzaNome')
                  const stadio = chiaveOpzione('stadio', d.candidatura?.stadioProgetto)
                  const u16 = d.fascia === 'u16' || d.stato === 'minorenne'
                  const meta = [
                    d.anni != null && t('candidaturePagina.anni', { n: d.anni }),
                    d.citta,
                  ].filter(Boolean)

                  return (
                    <li className={cx(s.riga, d.scritto && s.rigaFatta)} key={d.uid}>
                      <div className={s.persona}>
                        <Avatar src={d.foto} name={nome} size={40} />
                        <div className={s.personaTesto}>
                          <p className={s.personaRiga}>
                            {/* Il nome copre tutta la riga (vedi il CSS): la
                                riga intera porta alla scheda, tranne i due
                                controlli che ci stanno sopra. */}
                            <Link
                              className={s.nome}
                              to={`/admin/candidature/${d.uid}`}
                              state={{ coda }}
                            >
                              {nome}
                            </Link>
                            {u16 && <span className={s.tagU16}>U16</span>}
                            {numeriGruppo.has(d.whatsapp) && (
                              <span className={s.tag}>{t('gruppo.badge')}</span>
                            )}
                            {d.senzaLinkedin && (
                              <span className={s.tag}>{t('candidaturePagina.senzaLinkedin')}</span>
                            )}
                            {/* Sul telefono l'esito sta qui, accanto al nome:
                                la colonna dell'esito non c'e'. Dal computer
                                questo si spegne e vale la colonna. */}
                            {d.esito && (
                              <span
                                className={cx(
                                  s.esitoBreve,
                                  d.esito === 'accettato' ? s.badgeOk : s.badgeSpento,
                                )}
                              >
                                {t(`candidaturePagina.badge.${d.esito}`)}
                              </span>
                            )}
                          </p>
                          <p className={s.meta}>
                            {meta.join(' · ')}
                            {/* Sul telefono la data sta in questa riga; dal
                                computer ha la sua colonna e questa si spegne. */}
                            <span className={s.metaQuando}>
                              {meta.length > 0 && ' · '}
                              {quando(d.creataIl, lang, t)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className={s.info}>
                        <p className={s.progetto}>
                          <span className="sr-only">{t('candidaturePagina.colonne.progetto')}: </span>
                          {stadio ? t(stadio) : '—'}
                        </p>
                        <p className={s.arrivata}>
                          <span className="sr-only">{t('candidaturePagina.colonne.arrivata')}: </span>
                          {quando(d.creataIl, lang, t)}
                        </p>
                      </div>

                      <div className={s.contatto}>
                        {d.numeroWa ? (
                          <a
                            className={s.scrivi}
                            href={`https://wa.me/${d.numeroWa}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Icona nome="messaggio" size={16} />
                            <span className={s.scriviTesto}>
                              {t('candidaturePagina.scrivi')}
                              <span className="sr-only">
                                {' '}
                                {nome}
                                {t('footer.nuovaScheda')}
                              </span>
                            </span>
                          </a>
                        ) : (
                          <span className={s.senzaNumero}>—</span>
                        )}
                        {/* UNA SPUNTA SOLA. Non due controlli: "da scrivere" e
                            "scritto" sono lo stesso fatto visto dai due lati,
                            e due caselle che dicono la stessa cosa finiscono
                            prima o poi in disaccordo. */}
                        {/* L'etichetta intorno allarga il bersaglio a 44px:
                            la casella si vede da 20, ma si tocca col pollice. */}
                        <label className={s.spuntaRiga} title={t('candidaturePagina.scritto')}>
                          <input
                            className={s.casella}
                            type="checkbox"
                            checked={d.scritto}
                            disabled={!!occupato[d.uid]}
                            onChange={(e) => segnaScritto(d.uid, e.target.checked, nome)}
                            aria-label={t('candidaturePagina.segnaScritto', { nome })}
                          />
                        </label>
                      </div>

                      <p className={s.esito}>
                        {d.esito ? (
                          <span className={cx(s.badge, d.esito === 'accettato' ? s.badgeOk : s.badgeSpento)}>
                            {t(`candidaturePagina.badge.${d.esito}`)}
                          </span>
                        ) : (
                          <span className={s.daDecidere}>{t('candidaturePagina.daDecidere')}</span>
                        )}
                      </p>

                      <Icona nome="avanti" size={20} className={s.freccia} />

                      {erroriRiga[d.uid] && (
                        <p className={s.erroreRiga} role="alert">
                          {erroriRiga[d.uid]}
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <p className={s.piede}>{t('candidaturePagina.piede')}</p>

          <div className={s.note}>
            {/* Detto a schermo e non solo nel README: chi apre questa pagina
                e' esattamente la persona che si sta chiedendo dove sia
                l'email. */}
            <p>{t('candidaturePagina.nienteEmail')}</p>
            <p>
              <Link className={s.linkNota} to="/admin/richieste">
                {t('richiestePagina.senzaCandidatura')}
              </Link>
            </p>
          </div>
        </>
      )}

      {/* Sempre nel DOM, per lo screen reader; a vista solo quando c'e'. */}
      <div className={cx(s.avviso, avviso && s.avvisoVisibile)} role="status">
        {avviso && (
          <>
            <span>
              {t(avviso.scritto ? 'candidaturePagina.segnatoScritto' : 'candidaturePagina.segnatoDaScrivere', {
                nome: avviso.nome,
              })}
            </span>
            <button
              type="button"
              className={s.avvisoAnnulla}
              onClick={() => {
                clearTimeout(timerAvviso.current)
                setAvviso(null)
                segnaScritto(avviso.uid, !avviso.scritto, avviso.nome)
              }}
            >
              {t('candidaturePagina.annulla')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
