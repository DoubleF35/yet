import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'

import Avatar from '../components/Avatar.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Icona from '../components/Icona.jsx'
import Skeleton from '../components/Skeleton.jsx'
import { ETA_MASSIMA, ETA_MINIMA, chiaveOpzione } from '../config/candidatura.js'
import { ESITI, componiDossier, linkInstagram, linkLinkedin } from '../lib/candidature.js'
import {
  NOTA_CANDIDATURA_MAX,
  aggiornaValutazione,
  getCandidatura,
  getUserProfile,
  setStatoCandidatura,
  setUserStatus,
  toDate,
} from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import { avvisaAccettazione } from '../lib/posta.js'
import { useInCimaQuandoPronta } from '../lib/scorrimento.js'

import s from './Candidatura.module.css'

/* =========================================================================
   LA SCHEDA DI UNA CANDIDATURA

   Una pagina sua e non un pannello che si apre dentro l'elenco, perche' e'
   la pagina su cui si sta al telefono mentre si parla con qualcuno: ha un
   indirizzo che si puo' mandare a un altro admin, un tasto Indietro che
   funziona, e non perde il punto in cui eri quando ricarichi.

   COSA SI PUO' SCRIVERE DA QUI, e si vede dal fatto che sono quattro cose:
   l'esito, la data dell'ultimo contatto, il promemoria di scrivere e gli
   appunti. LE RISPOSTE NO: quelle sono quello che la persona ha detto, e si
   leggono come le ha dette. Lo impongono anche le rules, non solo questa
   pagina.
   ========================================================================= */

/* Le date di questa pagina sono CORTE, e non e' una scelta estetica: qui si
   guarda una scheda alla volta con il telefono in mano, e "29/10/26, 22:21"
   si legge in un colpo d'occhio mentre "29 ottobre 2026 alle 22:21" fa andare
   la riga a capo. Il resto del sito usa il formato disteso di lib/db.js,
   perche' li' le date si leggono, non si consultano. */
const tagLingua = (lang) => (lang === 'en' ? 'en-GB' : 'it-IT')

function quando(valore, lang) {
  const d = toDate(valore)
  if (!d) return null
  return new Intl.DateTimeFormat(tagLingua(lang), {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

/** "oggi", "ieri" o "il 2 dicembre": quando e' arrivata, detto come lo si
    direbbe. L'anno solo se non e' quello in corso. */
function arrivata(valore, lang, t) {
  const d = toDate(valore)
  if (!d) return null
  const adesso = new Date()
  const inizio = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const giorni = Math.round((inizio(adesso) - inizio(d)) / 86400000)
  if (giorni === 0) return t('schedaCandidatura.oggi')
  if (giorni === 1) return t('schedaCandidatura.ieri')
  return t('schedaCandidatura.il', {
    data: new Intl.DateTimeFormat(tagLingua(lang), {
      day: 'numeric',
      month: 'long',
      ...(d.getFullYear() === adesso.getFullYear() ? {} : { year: 'numeric' }),
    }).format(d),
  })
}

/** "+393001234567" diventa "+39 300 123 4567": come lo si detta a voce. Il
    numero e' salvato tutto attaccato, che e' la forma giusta per cercarlo e
    confrontarlo, ma non per leggerlo. */
function numeroLeggibile(numero) {
  const m = /^\+39(\d{3})(\d{3})(\d{3,4})$/.exec(String(numero ?? '').replace(/\s/g, ''))
  return m ? `+39 ${m[1]} ${m[2]} ${m[3]}` : numero
}

function cx(...parti) {
  return parti.filter(Boolean).join(' ')
}

/**
 * La data di nascita, da "2007-10-18" a "18/10/2007".
 *
 * Il mezzogiorno attaccato in fondo non e' un vezzo: senza, la stringa viene
 * letta come mezzanotte UTC, e in qualunque fuso a ovest di Greenwich la data
 * mostrata scalerebbe di un giorno. Con T12:00:00 viene letta come ora
 * locale, e nessun fuso la sposta abbastanza da cambiarle il giorno.
 */
function dataNascita(iso, lang) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) return null
  return new Intl.DateTimeFormat(tagLingua(lang), {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`))
}

/**
 * L'etichetta tradotta di un'opzione, o null se la risposta non c'e'.
 *
 * chiaveOpzione() torna null su una risposta mancante, e t(null) non e' una
 * stringa vuota: e' il nome di una chiave che non esiste stampato a schermo.
 */
function etichetta(t, gruppo, valore) {
  const chiave = chiaveOpzione(gruppo, valore)
  return chiave ? t(chiave) : null
}

/** Una riga domanda / risposta. Non disegna niente se la risposta manca. */
function Riga({ etichetta, valore, href }) {
  if (!valore) return null
  return (
    <div className={s.riga}>
      <dt className={s.domanda}>{etichetta}</dt>
      <dd className={s.risposta}>
        {href ? (
          <a className={s.link} href={href} target="_blank" rel="noopener noreferrer">
            {valore}
          </a>
        ) : (
          valore
        )}
      </dd>
    </div>
  )
}

export default function Candidatura() {
  const { uid } = useParams()
  const { lang, t } = useI18n()

  /* LA CODA: l'elenco passa, con il link, gli identificativi della vista da
     cui si arriva («Da scrivere», per dire). Con quelli le frecce in alto
     portano alla candidatura dopo senza tornare all'elenco. Aperta da un
     link mandato da un altro admin la coda non c'e', e le frecce nemmeno. */
  const { state } = useLocation()
  const coda = Array.isArray(state?.coda) ? state.coda : null
  const posizione = coda ? coda.indexOf(uid) : -1
  const precedente = posizione > 0 ? coda[posizione - 1] : null
  const successiva = posizione >= 0 && posizione < coda.length - 1 ? coda[posizione + 1] : null

  const [dossier, setDossier] = useState(null)
  const [stato, setStato] = useState('loading') // loading | ready | assente | error | spento
  const [errore, setErrore] = useState(null)
  const [tentativo, setTentativo] = useState(0)

  const [note, setNote] = useState('')
  const [noteSalvate, setNoteSalvate] = useState(false)
  const [occupato, setOccupato] = useState(null)
  const [erroreAzione, setErroreAzione] = useState(null)
  /* Com'e' andata la mail di conferma: null finche' non si conferma. */
  const [mailConferma, setMailConferma] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStato('spento')
      return undefined
    }

    let vivo = true
    setStato('loading')
    setErrore(null)

    /* Il profilo con allSettled e la candidatura con il suo errore: senza
       profilo la scheda si legge lo stesso (manca il nome, e si vede), senza
       candidatura non c'e' niente da leggere. */
    Promise.all([getCandidatura(uid), Promise.allSettled([getUserProfile(uid)])])
      .then(([candidatura, [profilo]]) => {
        if (!vivo) return
        if (!candidatura) {
          setStato('assente')
          return
        }
        const d = componiDossier(
          candidatura,
          profilo.status === 'fulfilled' ? profilo.value : null,
        )
        setDossier(d)
        setNote(d.note)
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
  }, [uid, tentativo])

  /* La pagina si allunga di colpo quando i dati arrivano: senza questo,
     dove ci si ritrova lo decide il browser. Vedi lib/scorrimento.js. */
  useInCimaQuandoPronta(stato === 'ready')

  /* Un solo punto per tutte le scritture della pagina, cosi' il messaggio di
     errore e il bottone bloccato si comportano allo stesso modo qualunque
     tasto si sia premuto. `dopo` aggiorna la scheda in locale: ricaricare
     tutto per aver spuntato una casella sarebbe un giro di rete per niente. */
  const scrivi = useCallback(
    async (azione, lavoro, dopo) => {
      setOccupato(azione)
      setErroreAzione(null)
      try {
        await lavoro()
        setDossier((d) => (d ? { ...d, ...dopo } : d))
        return true
      } catch (err) {
        setErroreAzione(
          err?.code === 'permission-denied'
            ? t('schedaCandidatura.scritturaRifiutata')
            : err?.message || t('schedaCandidatura.operazioneFallita'),
        )
        return false
      } finally {
        setOccupato(null)
      }
    },
    [t],
  )

  /* CONFERMA METTE NEL SITO, ESCLUDI TOGLIE. E' quello che i due tasti
     promettono, quindi e' quello che fanno: scrivono lo status del PROFILO
     (approved / rejected), che e' cio' che decide la vetrina, e poi lo
     stato della candidatura, perche' il pannello si ricordi la decisione.

     Il profilo PRIMA, di proposito: e' la meta' che si vede. Se la seconda
     scrittura fallisce, la persona e' comunque dove deve stare e l'errore
     a schermo dice di riprovare; al contrario resterebbe una candidatura
     "confermata" di qualcuno che in vetrina non c'e', che era esattamente il
     difetto di prima. */
  const decidi = async (esito) => {
    const statoProfilo = esito === 'accettato' ? 'approved' : 'rejected'
    setMailConferma(null)
    const andata = await scrivi(
      esito,
      async () => {
        await setUserStatus(uid, statoProfilo)
        await setStatoCandidatura(uid, esito)
      },
      { stato: esito, esito, profilo: { ...dossier.profilo, status: statoProfilo } },
    )
    /* La mail parte solo a decisione SALVATA: dire a qualcuno "sei dentro"
       mentre il suo profilo e' ancora fuori sarebbe la cosa peggiore. */
    if (andata && esito === 'accettato') {
      setMailConferma('in-corso')
      setMailConferma(await avvisaAccettazione(uid))
    }
  }

  const salvaNote = async () => {
    const andata = await scrivi('note', () => aggiornaValutazione(uid, { note }), {
      note: note.trim(),
    })
    if (andata) setNoteSalvate(true)
  }

  const nome = dossier?.nome ?? t('candidaturePagina.senzaNome')
  const instagram = dossier ? linkInstagram(dossier.instagram) : null
  const linkedin = dossier ? linkLinkedin(dossier.linkedin) : null

  /* I due tasti della decisione. Stanno nella scheda «Decisione» dal
     computer e nella barra ferma in basso sul telefono: stessi tasti, stesso
     effetto, due posti. Sul telefono «Escludi» va a sinistra e «Metti nel
     sito» a destra, sotto il pollice. */
  const bottoni = (ordine) =>
    ordine.map((e) => (
      <button
        className={e === 'accettato' ? s.mettiNelSito : s.escludi}
        key={e}
        type="button"
        disabled={occupato !== null || dossier.esito === e}
        onClick={() => decidi(e)}
      >
        {occupato === e ? t('schedaCandidatura.salvo') : t(`schedaCandidatura.conferma.${e}`)}
      </button>
    ))

  return (
    <div className={s.pagina}>
      <nav className={s.navigazione} aria-label={t('schedaCandidatura.navigazione')}>
        <Link className={s.indietro} to="/admin/candidature">
          <Icona nome="freccia-sx" size={18} />
          {t('pannello.voci.candidature')}
        </Link>

        {posizione >= 0 && coda.length > 1 && (
          <div className={s.coda}>
            <span className={s.codaTesto}>
              {t('schedaCandidatura.posizione', { n: posizione + 1, tot: coda.length })}
            </span>
            {precedente ? (
              <Link
                className={s.tondo}
                to={`/admin/candidature/${precedente}`}
                state={state}
                aria-label={t('schedaCandidatura.precedente')}
              >
                <Icona nome="indietro" size={18} />
              </Link>
            ) : (
              <span className={cx(s.tondo, s.tondoSpento)} aria-hidden="true">
                <Icona nome="indietro" size={18} />
              </span>
            )}
            {successiva ? (
              <Link
                className={s.tondo}
                to={`/admin/candidature/${successiva}`}
                state={state}
                aria-label={t('schedaCandidatura.successiva')}
              >
                <Icona nome="avanti" size={18} />
              </Link>
            ) : (
              <span className={cx(s.tondo, s.tondoSpento)} aria-hidden="true">
                <Icona nome="avanti" size={18} />
              </span>
            )}
          </div>
        )}
      </nav>

      {stato === 'spento' && <p className={s.nota}>{t('candidaturePagina.spento')}</p>}

      {stato === 'loading' && (
        <div className={s.scheletro} aria-hidden="true">
          <Skeleton height="4rem" width="50%" />
          <Skeleton height="10rem" count={2} />
        </div>
      )}

      {stato === 'assente' && <p className={s.nota}>{t('schedaCandidatura.nonTrovata')}</p>}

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

      {stato === 'ready' && dossier && (
        <>
          <header className={s.testata}>
            <Avatar src={dossier.foto} name={nome} size={64} className={s.avatar} />
            <div className={s.testataTesto}>
              <div className={s.nomeRiga}>
                <h1 className={s.titolo}>{nome}</h1>
                <span className={dossier.scritto ? s.badgeOk : s.badgeTodo}>
                  {dossier.scritto
                    ? t('candidaturePagina.scritto')
                    : t('candidaturePagina.daScrivere')}
                </span>
                {(dossier.fascia === 'u16' || dossier.stato === 'minorenne') && (
                  <span className={s.badgeU16}>U16</span>
                )}
                {dossier.fascia === 'over' && (
                  <span className={s.badge}>
                    {t('schedaCandidatura.fascia.over', { min: ETA_MINIMA, max: ETA_MASSIMA })}
                  </span>
                )}
              </div>
              <p className={s.meta}>
                {[
                  dossier.anni !== null && t('candidaturePagina.anni', { n: dossier.anni }),
                  dossier.citta,
                  arrivata(dossier.creataIl, lang, t) &&
                    t('schedaCandidatura.candidata', {
                      quando: arrivata(dossier.creataIl, lang, t),
                    }),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </header>

          <div className={s.colonne}>
            {/* A SINISTRA quello che ha scritto la persona, A DESTRA quello
                che decidete voi: due cose che non si devono confondere. Sul
                telefono le schede vanno in colonna, con WhatsApp in cima
                perche' e' il primo gesto, e la decisione nella barra in
                basso. */}
            <div className={s.sinistra}>
              <section className={cx(s.scheda, s.profilo)} aria-labelledby="profilo-titolo">
                <div className={s.schedaTesta}>
                  <h2 className={s.occhiello} id="profilo-titolo">
                    {t('schedaCandidatura.profiloPubblico')}
                  </h2>
                  <p className={s.occhielloNota}>{t('schedaCandidatura.profiloNota')}</p>
                </div>

                {dossier.bio ? (
                  <p className={s.bio}>{dossier.bio}</p>
                ) : (
                  <p className={s.vuoto}>{t('schedaCandidatura.senzaBio')}</p>
                )}

                <ul className={s.social}>
                  <li>
                    {linkedin ? (
                      <a className={s.socialLink} href={linkedin} target="_blank" rel="noopener noreferrer">
                        <Icona nome="linkedin" size={18} />
                        LinkedIn
                        <span className="sr-only">{t('footer.nuovaScheda')}</span>
                      </a>
                    ) : (
                      <span className={s.socialAssente}>
                        <Icona nome="linkedin" size={18} />
                        {t('candidaturePagina.senzaLinkedin')}
                      </span>
                    )}
                  </li>
                  {instagram && (
                    <li>
                      <a className={s.socialLink} href={instagram} target="_blank" rel="noopener noreferrer">
                        <Icona nome="instagram" size={18} />
                        Instagram
                        <span className="sr-only">{t('footer.nuovaScheda')}</span>
                      </a>
                    </li>
                  )}
                </ul>
              </section>

              {/* Il riquadro del punteggio non c'e' piu': chi decide non lo
                  usava, e le quattro spunte erano gia' tutte nelle risposte
                  qui sotto, dette con le parole della persona invece che come
                  una somma. */}
              <section className={cx(s.scheda, s.risposte)} aria-labelledby="risposte-titolo">
                <div className={s.schedaTesta}>
                  <h2 className={s.occhiello} id="risposte-titolo">
                    {t('schedaCandidatura.risposte')}
                  </h2>
                  <p className={s.occhielloNota}>{t('schedaCandidatura.risposteNota')}</p>
                </div>

                <dl className={s.elenco}>
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.dataNascita')}
                    valore={dataNascita(dossier.candidatura.dataNascita, lang)}
                  />
                  <Riga etichetta={t('schedaCandidatura.domanda.citta')} valore={dossier.citta} />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.occupazione')}
                    valore={etichetta(t, 'occupazione', dossier.candidatura.occupazione)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.ruolo')}
                    valore={etichetta(t, 'ruolo', dossier.candidatura.ruolo)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.stadioProgetto')}
                    valore={etichetta(t, 'stadio', dossier.candidatura.stadioProgetto)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.progettoLink')}
                    valore={dossier.candidatura.progettoLink}
                    href={dossier.candidatura.progettoLink}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.nPitch')}
                    valore={etichetta(t, 'nPitch', dossier.candidatura.nPitch)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.nEventi')}
                    valore={etichetta(t, 'nEventi', dossier.candidatura.nEventi)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.eventiQuali')}
                    valore={dossier.candidatura.eventiQuali}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.fonte')}
                    valore={etichetta(t, 'fonte', dossier.candidatura.fonte)}
                  />
                  <Riga
                    etichetta={t('schedaCandidatura.domanda.motivazione')}
                    valore={dossier.candidatura.motivazione}
                  />
                  <Riga
                    etichetta="Instagram"
                    valore={dossier.instagram}
                    href={instagram}
                  />
                  <Riga etichetta="LinkedIn" valore={dossier.linkedin} href={linkedin} />
                </dl>
              </section>

              <p className={s.consensi}>
                {t('schedaCandidatura.consensi', {
                  privacy: dossier.candidatura.consensoPrivacy ? '✓' : '✗',
                  whatsapp: dossier.candidatura.consensoWhatsapp ? '✓' : '✗',
                  data: quando(dossier.creataIl, lang) ?? '—',
                })}
              </p>
            </div>

            <div className={s.destra}>
              <section className={cx(s.scheda, s.decisione)} aria-labelledby="decisione-titolo">
                <h2 className={s.occhiello} id="decisione-titolo">
                  {t('schedaCandidatura.decisione')}
                </h2>
                <p className={s.statoDecisione}>
                  {dossier.esito === 'accettato'
                    ? t('schedaCandidatura.statoNelSito')
                    : dossier.esito === 'escluso'
                      ? t('schedaCandidatura.statoEsclusa')
                      : t('schedaCandidatura.statoNonDecisa')}
                </p>
                <p className={s.spiega}>{t('schedaCandidatura.cosaFannoITasti')}</p>
                <div className={s.bottoniScheda}>{bottoni(['accettato', 'escluso'])}</div>

                {mailConferma && (
                  <p className={mailConferma === 'mandata' ? s.mailOk : s.mail} role="status">
                    {t(`schedaCandidatura.mail.${mailConferma}`)}
                  </p>
                )}
                {erroreAzione && (
                  <p className={s.errore} role="alert">
                    {erroreAzione}
                  </p>
                )}
              </section>

              <section className={cx(s.scheda, s.contatto)} aria-labelledby="contatto-titolo">
                <h2 className={s.occhiello} id="contatto-titolo">
                  {t('candidaturePagina.whatsapp')}
                </h2>
                <p className={s.numero}>{dossier.whatsapp
                    ? numeroLeggibile(dossier.whatsapp)
                    : t('schedaCandidatura.senzaNumero')}</p>
                {dossier.numeroWa && (
                  <a
                    className={s.scriviWa}
                    href={`https://wa.me/${dossier.numeroWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icona nome="messaggio" size={18} />
                    {t('schedaCandidatura.scriviWa')}
                    <span className="sr-only">{t('footer.nuovaScheda')}</span>
                  </a>
                )}
                {/* UNA spunta sola per "ho scritto": scrive insieme il
                    promemoria e la data, cosi' non possono piu' dire due cose
                    diverse come facevano la spunta e il vecchio tasto
                    "segna come contattato". */}
                <label className={s.spunta}>
                  <input
                    className={s.casella}
                    type="checkbox"
                    checked={dossier.scritto}
                    disabled={occupato !== null}
                    onChange={(e) => {
                      const scritto = e.target.checked
                      scrivi(
                        'scritto',
                        () =>
                          aggiornaValutazione(uid, {
                            daScrivere: !scritto,
                            contattatoIl: scritto,
                          }),
                        { scritto, contattatoIl: scritto ? new Date() : null },
                      )
                    }}
                  />
                  {t('candidaturePagina.scritto')}
                </label>
                <p className={s.ultimo}>
                  {t('schedaCandidatura.ultimoContatto')}{' '}
                  {quando(dossier.contattatoIl, lang) ?? t('schedaCandidatura.mai')}
                </p>
              </section>

              <section className={cx(s.scheda, s.note)}>
                <div className={s.campo}>
                  <label className={s.occhiello} htmlFor="note-campo">
                    {t('schedaCandidatura.note')}
                  </label>
                  <textarea
                    className={s.area}
                    id="note-campo"
                    value={note}
                    maxLength={NOTA_CANDIDATURA_MAX}
                    rows={4}
                    placeholder={t('schedaCandidatura.notePlaceholder')}
                    aria-describedby="note-aiuto"
                    onChange={(e) => {
                      setNote(e.target.value)
                      setNoteSalvate(false)
                    }}
                  />
                  {/* L'avviso sotto al campo e non nel README: queste note
                      stanno dentro un documento che la persona puo' leggere. */}
                  <p className={s.aiuto} id="note-aiuto">
                    {t('schedaCandidatura.noteAvviso')}
                  </p>
                </div>
                <div className={s.azioniNote}>
                  <button
                    className={s.salvaNote}
                    type="button"
                    disabled={occupato !== null}
                    onClick={salvaNote}
                  >
                    {occupato === 'note'
                      ? t('schedaCandidatura.salvo')
                      : t('schedaCandidatura.salvaNote')}
                  </button>
                  <span className={s.salvate} role="status">
                    {noteSalvate && t('schedaCandidatura.salvate')}
                  </span>
                </div>
              </section>
            </div>
          </div>

          {/* La barra ferma in basso, solo dove le colonne non ci stanno: la
              decisione a portata di pollice, qualunque punto si stia
              leggendo. */}
          <div className={s.barraFissa}>{bottoni(['escluso', 'accettato'])}</div>
        </>
      )}
    </div>
  )
}
