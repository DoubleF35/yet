import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import Avatar from '../components/Avatar.jsx'
import DeleteAccount from '../components/DeleteAccount.jsx'
import DomandeSelezione from '../components/DomandeSelezione.jsx'
import { Foto } from '../components/Galleria.jsx'
import Icona from '../components/Icona.jsx'
import SchedaMembro from '../components/SchedaMembro.jsx'
import Skeleton from '../components/Skeleton.jsx'
import Yet from '../components/Yet.jsx'
import { anniCompiuti } from '../config/candidatura.js'
import { eventoDiSlug } from '../config/eventi.js'
import gallerie from '../data/gallerie.json'
import { authErrorText, isInAppBrowser, useAuth } from '../lib/auth.jsx'
import { PROVA } from '../lib/base.js'
import {
  BIO_MAX,
  LOCATION_MAX,
  LOOKING_MAX,
  PROJECT_MAX,
  SKILLS_MAX,
  formatDate,
  getCandidatura,
  normalizzaWhatsapp,
  saveCandidatura,
  saveUserProfile,
} from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { messaggioErrore, useI18n } from '../lib/i18n.jsx'
import { compressAvatar } from '../lib/imageCompress.js'
import { memberPath } from '../lib/members.jsx'
import { prefersReducedMotion } from '../lib/motion.js'
import { avvisaDellaCandidatura } from '../lib/posta.js'

import s from './Join.module.css'

/* =========================================================================
   /join, "Entra in YET", come le tavole Join del file Figma.

   Tre facce sulla stessa rotta:

   - NON LOGGATO: due righe, il bottone di Google, i quattro passi e una foto
     di una serata vera.
   - LOGGATO: il modulo, in tre schede. Il profilo (quello che si vede in
     vetrina), le domande (che leggiamo solo noi), l'invio. Dal computer a
     sinistra ci sono i passi, che si spuntano da soli mentre si compila; sul
     telefono al loro posto c'e' una barra che resta in alto.
   - APPENA MANDATA: cosa succede adesso, e come ti vedranno in vetrina.

   Chi un profilo ce l'ha gia' torna qui per MODIFICARLO: stesso modulo,
   senza passi, con lo stato della candidatura al loro posto.

   La pagina non reindirizza mai: chi arriva qui da un link condiviso deve
   vedere di cosa si tratta *prima* di decidere se accedere.
   ========================================================================= */

// Sotto questa soglia di caratteri residui il contatore della bio cambia colore.
const BIO_WARN_AT = 30

// Quanto resta a schermo la conferma del salvataggio, in modifica.
const SAVED_MESSAGE_MS = 6000

/* La foto della pagina d'ingresso, dalla prima serata con un fotografo. Per
   cambiarla basta cambiare il nome: deve essere uno scatto di quella
   galleria, in src/data/gallerie.json. */
const FOTO_INGRESSO = { slug: 'torino-connect-vol1', base: '10-al-fondale-prima-di-salutarsi' }

/* I quattro passi, nell'ordine. Le parole stanno nel catalogo (join.passi). */
const PASSI = ['google', 'profilo', 'domande', 'risposta']

function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}

// aria-describedby vuole una stringa di id separati da spazi, oppure niente
// attributo: la stringa vuota farebbe puntare il campo a un id inesistente.
function describedBy(...parts) {
  const value = parts.filter(Boolean).join(' ')
  return value || undefined
}

/* Un campo che ha una risposta. Con String() perche' quello che arriva dalla
   candidatura salvata puo' essere null, e null.trim() fa cadere la pagina. */
function pieno(valore) {
  return String(valore ?? '').trim() !== ''
}

// Accettiamo solo http/https: un `javascript:` in un attributo src sarebbe una
// via d'ingresso per XSS, e i data: URI ci farebbero salvare mezzo megabyte di
// base64 in un documento Firestore.
function isHttpUrl(value) {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

// `t` come primo argomento e non un hook dentro: questa funzione sta fuori dal
// componente perché è pura. Chi la chiama ha già `t` sotto mano.
function saveErrorText(t, err) {
  const code = err && typeof err === 'object' ? err.code : ''
  switch (code) {
    case 'permission-denied':
      /* Il messaggio è lungo di proposito, vedi join.salvataggio.permessi nel
         catalogo: "le regole non permettono questa operazione" è vero e
         inutile, e la causa vera è quasi sempre una sola. */
      return t('join.salvataggio.permessi')
    case 'unavailable':
    case 'deadline-exceeded':
      return t('join.salvataggio.lento')
    case 'unauthenticated':
      return t('join.salvataggio.sessione')
    default:
      /* Un errore che porta con sé una chiave (li lancia lib/db.js: la foto
         troppo grande, per esempio) vince sul suo messaggio. */
      return messaggioErrore(t, err, 'join.salvataggio.generico')
  }
}

/* ------------------------------------------------------------------------- */

export default function Join() {
  const { user, loading } = useAuth()

  // `isFirebaseConfigured` potrebbe non esistere se lib/firebase.js cambia:
  // confrontiamo con `false` esplicito, così un `undefined` non fa comparire
  // un avviso falso e non disabilita il bottone senza motivo.
  const firebaseMissing = isFirebaseConfigured === false

  return (
    <section className={s.pagina} aria-labelledby="join-title">
      {loading ? (
        <Attesa />
      ) : user ? (
        <Modulo firebaseMissing={firebaseMissing} />
      ) : (
        <Ingresso firebaseMissing={firebaseMissing} />
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------
   I pezzi comuni
------------------------------------------------------------------------- */

/** Avviso di configurazione mancante. Il sito deve aprirsi comunque. */
function ConfigNotice() {
  const { t } = useI18n()

  return (
    <p className={s.config}>
      <strong>{t('join.configTitolo')}</strong> {t('join.configTesto1')}{' '}
      <code>VITE_FIREBASE_*</code> {t('join.configTesto2')}
    </p>
  )
}

/**
 * I quattro passi, ognuno fatto, da fare adesso o dopo.
 *
 * Un elenco ordinato: il numero nel cerchio e' solo per gli occhi, la
 * posizione la dice gia' l'elenco. Chi e' fatto lo dice anche a parole.
 *
 * @param {Array<'fatto'|'adesso'|'dopo'>} stati uno per passo.
 */
function Passi({ stati, className = '' }) {
  const { t } = useI18n()

  return (
    <ol className={cx(s.passi, className)}>
      {PASSI.map((passo, i) => {
        const stato = stati[i]
        const descrizione =
          passo === 'google' && stato === 'fatto'
            ? t('join.passi.googleFatto')
            : t(`join.passi.${passo}Testo`)
        return (
          <li
            className={s.passo}
            data-stato={stato}
            aria-current={stato === 'adesso' ? 'step' : undefined}
            key={passo}
          >
            <span className={s.passoSegno} aria-hidden="true">
              {stato === 'fatto' ? <Icona nome="spunta" size={14} /> : i + 1}
            </span>
            <span className={s.passoTesto}>
              <span className={s.passoTitolo}>
                {t(`join.passi.${passo}`)}
                {stato === 'fatto' && <span className="sr-only"> {t('join.passi.fatto')}</span>}
              </span>
              <span className={s.passoDescrizione}>{descrizione}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Primo istante: onAuthStateChanged non ha ancora risposto. */
function Attesa() {
  const { t } = useI18n()

  return (
    <div className={`container ${s.griglia}`}>
      <div className={s.lato}>
        <h1 id="join-title" className={s.titolo}>
          {t('join.titolo')}
        </h1>
        <p className={s.lead}>{t('join.lead')}</p>
      </div>
      <div className={s.colonna}>
        {/* Gli scheletri sono decorativi: il messaggio parlato è quello sotto. */}
        <Scheletro />
        <p className="sr-only" role="status">
          {t('join.liveControllo')}
        </p>
      </div>
    </div>
  )
}

function Scheletro() {
  return (
    <div className={cx(s.scheda, s.scheletro)} aria-hidden="true">
      <Skeleton height="1.5rem" width="40%" />
      <Skeleton height="3rem" />
      <Skeleton height="3rem" />
      <Skeleton height="7rem" />
    </div>
  )
}

/* -------------------------------------------------------------------------
   Faccia A: chi non ha ancora fatto l'accesso
------------------------------------------------------------------------- */

function Ingresso({ firebaseMissing }) {
  const { signIn, error } = useAuth()
  const { t } = useI18n()
  const [pending, setPending] = useState(false)
  const [localError, setLocalError] = useState(null)

  /* Calcolato una volta sola: lo user agent non cambia durante la visita. */
  const [inApp] = useState(isInAppBrowser)

  async function entra() {
    setLocalError(null)
    setPending(true)
    try {
      // Per contratto signIn() non lancia, ma il try resta: se un domani
      // lanciasse, qui si vedrebbe un messaggio invece di niente.
      await signIn()
    } catch (err) {
      setLocalError(err)
    } finally {
      // Con il ripiego su signInWithRedirect la pagina se ne va prima di
      // arrivare qui, e va bene: al ritorno il componente è nuovo.
      setPending(false)
    }
  }

  const shownError = localError || error
  const statusText = pending
    ? t('join.aperturaGoogle')
    : shownError
      ? authErrorText(t, shownError)
      : ''

  return (
    <div className={`container ${s.ingresso}`}>
      <div className={s.ingressoTesto}>
        <h1 id="join-title" className={s.titolo}>
          {t('join.titolo')}
        </h1>
        <p className={s.lead}>{t('join.lead')}</p>

        {firebaseMissing && <ConfigNotice />}
        {PROVA && <p className={s.config}>{t('versione.dati')}</p>}

        <div className={s.google}>
          <button
            type="button"
            className={s.bottoneGoogle}
            onClick={entra}
            disabled={pending || firebaseMissing}
            aria-busy={pending || undefined}
          >
            <Icona nome="google" size={20} />
            {pending ? t('nav.attendi') : t('join.continuaGoogle')}
          </button>
          <p className={s.googleNota}>{t('join.ctaNota')}</p>

          {/* Il paragrafo di stato resta SEMPRE nel DOM, anche vuoto: uno
              role="status" inserito insieme al suo testo spesso non viene
              annunciato, perché lo screen reader non lo stava osservando. */}
          <p className={cx(s.statoAccesso, shownError && !pending && s.statoErrore)} role="status">
            {statusText}
          </p>
        </div>

        {/* Subito sotto il bottone, prima del tentativo: dentro il browser
            interno di un'app Google rifiuta l'accesso a prescindere, e farlo
            scoprire con un errore dopo il tocco e' solo un giro in piu'. Il
            bottone resta attivo perche' il riconoscimento guarda lo user
            agent e puo' sbagliare: non gli lasciamo il potere di bloccare. */}
        {inApp && (
          <div className={s.inApp} role="note">
            <p className={s.inAppTitolo}>{t('join.inAppTitolo')}</p>
            <p className={s.inAppTesto}>{t('join.inAppTesto')}</p>
          </div>
        )}

        <Passi stati={['adesso', 'dopo', 'dopo', 'dopo']} className={s.passiIngresso} />
      </div>

      <FotoDiUnaSerata />
    </div>
  )
}

/** Una foto vera, con la didascalia che dice dove, quando e chi ha scattato. */
function FotoDiUnaSerata() {
  const { lang, t } = useI18n()
  const scatto = gallerie[FOTO_INGRESSO.slug]?.scatti.find((x) => x.base === FOTO_INGRESSO.base)
  const evento = eventoDiSlug(FOTO_INGRESSO.slug)
  /* Se qualcuno rinomina lo scatto senza aggiornare qui, la foto sparisce
     invece di lasciare un riquadro vuoto. */
  if (!scatto || !evento) return null

  const voci = { titolo: evento.titolo, citta: evento.citta, data: formatDate(evento.data, lang) }
  const didascalia = evento.fotografo
    ? t('home.didascalia', { ...voci, chi: evento.fotografo.nome })
    : t('home.didascaliaSenzaFotografo', voci)

  return (
    <figure className={s.ingressoFoto}>
      <div className={s.cornice}>
        <Foto
          slug={FOTO_INGRESSO.slug}
          scatto={scatto}
          sizes="(min-width: 75rem) 36rem, (min-width: 60rem) 45vw, 100vw"
        />
      </div>
      <figcaption className={s.didascalia}>{didascalia}</figcaption>
    </figure>
  )
}

/* -------------------------------------------------------------------------
   Faccia B: il modulo
------------------------------------------------------------------------- */

const EMPTY_FORM = {
  displayName: '',
  location: '',
  bio: '',
  project: '',
  looking: '',
  skills: '',
  photoURL: '',
  linkedin: '',
  instagram: '',
  other: '',

  /* «NON CE L'HO», PER I TRE LINK E PER IL PROGETTO.
     Da quando ogni domanda vuole una risposta, un campo vuoto non basta piu'
     a distinguere "non ce l'ho" da "l'ho saltato", e senza questa distinzione
     chi non sta su LinkedIn non riuscirebbe piu' a mandare la candidatura.

     NON SI SALVANO DA NESSUNA PARTE, ed e' voluto: quello che resta nel
     profilo e' la stringa vuota, esattamente come prima. Servono al momento
     di premere Manda, per sapere che una risposta c'e' stata, non dopo. */
  nessunLinkedin: false,
  nessunInstagram: false,
  nessunAltro: false,
  nessunProgettoLink: false,

  /* LE RISPOSTE DI SELEZIONE.
     Stanno nello stesso stato dei campi pubblici perche' il modulo e' uno
     solo e si manda in una volta, ma finiscono in DUE documenti diversi:
     queste in candidature/{uid}, che leggono solo l'interessato e gli admin.
     Il confine e' in handleSubmit, ed e' l'unico punto dove le due strade si
     separano. */
  dataNascita: '',
  whatsapp: '',
  occupazione: '',
  ruolo: '',
  fonte: '',
  stadioProgetto: '',
  progettoLink: '',
  nPitch: '',
  nEventi: '',
  eventiQuali: '',
  motivazione: '',
  consensoPrivacy: false,
  consensoWhatsapp: false,
}

/* I campi qui sopra che vanno nella candidatura e non nel profilo. */
const CAMPI_CANDIDATURA = [
  'dataNascita', 'whatsapp', 'occupazione', 'ruolo', 'fonte',
  'stadioProgetto', 'progettoLink', 'nPitch', 'nEventi', 'eventiQuali',
  'motivazione', 'consensoPrivacy', 'consensoWhatsapp',
]

/* I tre link di "Dove trovarti", con la spunta che dice "non ce l'ho". */
const LINK = [
  { campo: 'linkedin', nessuno: 'nessunLinkedin', etichetta: 'social.linkedin', segnaposto: 'join.form.linkedinPlaceholder' },
  { campo: 'instagram', nessuno: 'nessunInstagram', etichetta: 'social.instagram', segnaposto: 'join.form.instagramPlaceholder' },
  { campo: 'other', nessuno: 'nessunAltro', etichetta: 'join.form.altro', segnaposto: 'join.form.altroPlaceholder' },
]

/**
 * «Non ce l'ho», accanto a un link che adesso vuole una risposta.
 *
 * Spuntandola il campo si svuota e si spegne, e non e' un vezzo: un indirizzo
 * rimasto scritto dentro un campo disattivato sembra salvato e non lo e'.
 * Quello che finisce nel profilo resta la stringa vuota, come prima.
 */
function NonCeLHo({ id, attivo, onCambia, testo }) {
  return (
    <label className={s.nonCeLHo} htmlFor={id}>
      <input
        className={s.casella}
        id={id}
        type="checkbox"
        checked={attivo === true}
        onChange={(e) => onCambia(e.target.checked)}
      />
      <span>{testo}</span>
    </label>
  )
}

/** Dal documento Firestore (più i dati Google come ripiego) allo stato del modulo. */
function formFromProfile(profile, user) {
  const socials = (profile && profile.socials) || {}
  return {
    displayName: (profile && profile.displayName) || (user && user.displayName) || '',
    location: (profile && profile.location) || '',
    bio: (profile && profile.bio) || '',
    /* Su un documento nato prima che questi campi esistessero sono assenti,
       non vuoti: il `|| ''` è quello che tiene il campo controllato invece
       di farlo passare a undefined, che React tratta come non controllato e
       che fa perdere il valore al primo tasto. */
    project: (profile && profile.project) || '',
    looking: (profile && profile.looking) || '',
    skills: (profile && profile.skills) || '',
    photoURL: (profile && profile.photoURL) || (user && user.photoURL) || '',
    linkedin: socials.linkedin || '',
    instagram: socials.instagram || '',
    other: socials.other || '',

    /* Ripartono spenti: chi torna qui sta MODIFICANDO, e in modifica niente
       e' obbligatorio, quindi non c'e' niente da sbloccare. Spuntarli da
       soli perche' il campo e' vuoto direbbe a nome suo una cosa che non ha
       detto. */
    nessunLinkedin: false,
    nessunInstagram: false,
    nessunAltro: false,
    nessunProgettoLink: false,
  }
}

/** Lo stato della candidatura, al posto dei passi per chi ha gia' un profilo. */
function StatoCandidatura({ stato }) {
  const { t } = useI18n()
  /* Un profilo senza stato non e' pubblico (le regole mostrano solo gli
     approvati): per chi lo guarda e' come se fosse ancora in attesa. */
  const voce = stato === 'approved' ? 'approvato' : stato === 'rejected' ? 'rifiutata' : 'attesa'
  const tono = { approvato: s.statoOk, attesa: s.statoAttesa, rifiutata: s.statoNo }[voce]

  return (
    <div className={cx(s.statoBox, tono)}>
      {/* Chi aspetta una risposta non e' dentro, ancora: e' la frase del club.
          Vale solo li': un no non e' un "non ancora". */}
      {voce === 'attesa' ? (
        <Yet className={s.statoBoxTitolo}>{t('join.form.attesaTitolo')}</Yet>
      ) : (
        <p className={s.statoBoxTitolo}>{t(`join.form.${voce}Titolo`)}</p>
      )}
      <p className={s.statoBoxTesto}>{t(`join.form.${voce}Testo`)}</p>
    </div>
  )
}

/**
 * La barra del telefono: a che passo sei e quanti ne hai fatti. Resta in
 * alto mentre si scorre il modulo, che sul telefono e' lungo.
 *
 * @param {boolean[]} fatti accesso, profilo, domande.
 */
function Avanzamento({ fatti }) {
  const { t } = useI18n()
  const n = fatti.filter(Boolean).length
  const primo = fatti.indexOf(false)
  const titolo =
    primo === 1
      ? t('join.passi.profilo')
      : primo === 2
        ? t('join.passi.domande')
        : t('candidatura.consensi')

  return (
    <div className={s.avanzamento}>
      <p className={s.avanzamentoRiga}>
        <span className={s.avanzamentoTitolo}>{titolo}</span>
        <span className={s.avanzamentoConta}>
          {t('join.avanzamento', { n, totale: fatti.length })}
        </span>
      </p>
      <span className={s.barre} aria-hidden="true">
        {fatti.map((fatto, i) => (
          <span className={cx(s.barra, fatto && s.barraFatta)} key={PASSI[i]} />
        ))}
      </span>
    </div>
  )
}

/** Faccia B, utente autenticato: si candida, o modifica il proprio profilo. */
function Modulo({ firebaseMissing }) {
  const { user, profile, profileLoading, refreshProfile } = useAuth()
  const { lang, t } = useI18n()
  const fid = useId()

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saveState, setSaveState] = useState('idle') // idle | saving | saved | error
  const [saveError, setSaveError] = useState(null)
  /* Quanti campi mancano all'ultimo tentativo di salvataggio.
     Esiste per un guaio vero: premendo il bottone con qualcosa di
     incompleto, la pagina portava il fuoco sul primo campo sbagliato e li'
     finiva. Se quel campo era gia' a schermo non si muoveva niente di
     visibile, e sotto al bottone restava il vuoto: chi lo premeva si
     convinceva di aver mandato la richiesta, e nel pannello non arrivava
     niente. Adesso sotto al bottone c'e' scritto cosa manca. */
  const [mancanti, setMancanti] = useState(0)
  /* La candidatura e' appena partita: al posto del modulo si legge cosa
     succede adesso. "Cambia una risposta" riporta al modulo. */
  const [appenaMandata, setAppenaMandata] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarError, setAvatarError] = useState(null)
  /* Il campo per incollare il link di una foto: chiuso, perche' quasi tutti
     la foto la caricano dal telefono. */
  const [linkFotoAperto, setLinkFotoAperto] = useState(false)
  const [photoCheck, setPhotoCheck] = useState('idle') // idle | badUrl | checking | ok | error

  const nameRef = useRef(null)
  const placeRef = useRef(null)
  const bioRef = useRef(null)
  const photoRef = useRef(null)
  const fileRef = useRef(null)
  const savedTimer = useRef(null)
  const apriLinkOra = useRef(false)

  // `dirty` distingue "modulo mai toccato" da "l'utente sta scrivendo". Serve
  // all'effect di sotto e NON viene mai riazzerato: una volta che l'utente ha
  // scritto qualcosa, nessun aggiornamento del profilo può più sovrascriverlo.
  const dirty = useRef(false)
  const hydratedUid = useRef(null)

  /* Comprime la foto scelta e la mette nel campo come data URL.
     Il ridimensionamento non è un vezzo: la foto profilo finisce DENTRO il
     documento dell'utente, e la vetrina scarica i profili con le foto
     dentro. Una foto da telefono non compressa vorrebbe dire decine di
     megabyte su un elenco di trenta persone. */
  async function caricaAvatar(file, input) {
    if (!file) return
    dirty.current = true
    setAvatarError(null)
    setAvatarBusy(true)
    try {
      const esito = await compressAvatar(file)
      setForm((prev) => ({ ...prev, photoURL: esito.dataUrl }))
      setErrors((prev) => ({ ...prev, photoURL: undefined }))
      setLinkFotoAperto(false)
    } catch (err) {
      setAvatarError(messaggioErrore(t, err, 'join.form.fotoNonUsabile'))
    } finally {
      setAvatarBusy(false)
      // Senza azzerare, riscegliere lo STESSO file non fa scattare onChange e
      // sembra che il bottone si sia rotto.
      if (input) input.value = ''
    }
  }

  /* Pre-riempimento. `profile` arriva in modo asincrono, quindi lo stato del
     modulo si inizializza qui e non in useState.

     Tre casi da non sbagliare:
     - l'utente sta già scrivendo -> non tocchiamo niente;
     - il profilo non è ancora arrivato e lo stiamo ancora caricando ->
       aspettiamo, perché riempire ora con i soli dati Google cancellerebbe la
       bio salvata nel momento in cui il documento arriva;
     - cambio di account (uid diverso) -> si ricomincia da zero. */
  useEffect(() => {
    if (!user) return

    const switched = hydratedUid.current !== user.uid
    if (switched) dirty.current = false
    if (!switched && dirty.current) return
    if (profile == null && profileLoading) return

    hydratedUid.current = user.uid
    /* FUSO, NON SOSTITUITO: formFromProfile() torna i soli campi PUBBLICI,
       e un setForm secco cancellerebbe dallo stato le risposte di selezione,
       lasciandole a `undefined` invece che a stringa vuota.

       Quando si cambia account si riparte invece da zero: tenere la data di
       nascita di chi c'era prima dentro il modulo di qualcun altro non e'
       comodita', e' un dato della persona sbagliata. */
    setForm((prec) => ({ ...(switched ? EMPTY_FORM : prec), ...formFromProfile(profile, user) }))
  }, [user, profile, profileLoading])

  /* Le risposte di selezione arrivano da un'altra collection, quindi da una
     lettura a parte. Vanno fuse in quello che c'e' GIA' nel modulo, e non
     toccano niente se la persona ha gia' cominciato a scrivere: una risposta
     di rete che arriva tardi e sovrascrive quello che uno sta battendo e' il
     modo piu' veloce di far perdere fiducia a un modulo. */
  useEffect(() => {
    if (!user) return undefined
    let vivo = true

    getCandidatura(user.uid)
      .then((c) => {
        if (!vivo || !c || dirty.current) return
        const risposte = {}
        for (const campo of CAMPI_CANDIDATURA) {
          if (c[campo] !== undefined && c[campo] !== null) risposte[campo] = c[campo]
        }
        setForm((prec) => ({ ...prec, ...risposte }))
      })
      .catch(() => {
        /* In silenzio: non averne una e non riuscire a leggerla portano
           allo stesso posto, cioe' un modulo da riempire. */
      })

    return () => {
      vivo = false
    }
  }, [user])

  // Un timer pendente su un componente smontato scriverebbe su uno stato morto.
  useEffect(() => () => clearTimeout(savedTimer.current), [])

  /* Anteprima della foto. Non basta l'onError di <Avatar> (che ricade sulle
     iniziali in silenzio): qui vogliamo dirlo. Sondiamo l'URL con un Image()
     fuori dal DOM, con mezzo secondo di attesa per non fare una richiesta di
     rete a ogni tasto. */
  const photoValue = form.photoURL.trim()
  useEffect(() => {
    if (!photoValue) {
      setPhotoCheck('idle')
      return
    }
    if (photoValue.startsWith('data:')) {
      // Foto appena compressa da noi: è già stata decodificata per comprimerla.
      setPhotoCheck('ok')
      return
    }
    if (!isHttpUrl(photoValue)) {
      setPhotoCheck('badUrl')
      return
    }

    setPhotoCheck('checking')
    let cancelled = false
    const timer = setTimeout(() => {
      const probe = new Image()
      probe.onload = () => {
        if (!cancelled) setPhotoCheck('ok')
      }
      probe.onerror = () => {
        if (!cancelled) setPhotoCheck('error')
      }
      probe.src = photoValue
    }, 500)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [photoValue])

  /* Aperto il campo del link, il fuoco ci va dentro: chi ha toccato "incolla
     il link" vuole incollare, non cercare dove. */
  const linkFotoVisibile = linkFotoAperto || photoCheck === 'badUrl' || photoCheck === 'error'
  useEffect(() => {
    if (linkFotoVisibile && apriLinkOra.current) {
      apriLinkOra.current = false
      photoRef.current?.focus()
    }
  }, [linkFotoVisibile])

  function update(field) {
    return (event) => {
      dirty.current = true
      const { value } = event.target
      setForm((prev) => ({ ...prev, [field]: value }))
      // L'errore di un campo sparisce appena lo si modifica: tenerlo lì mentre
      // si corregge è solo rumore.
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
      if (saveState === 'error') setSaveState('idle')
    }
  }

  /* Come update(), ma prende il valore gia' pronto invece di cavarlo
     dall'evento. Serve ai campi che non sono caselle di testo: una scelta
     singola porta il valore nell'attributo, una spunta lo porta in
     `checked`, e un solo handler che legge `event.target.value` prenderebbe
     la stringa "on" da tutte le spunte. */
  function scrivi(campo, valore) {
    dirty.current = true
    setForm((prec) => ({ ...prec, [campo]: valore }))
    setErrors((prec) => (prec[campo] ? { ...prec, [campo]: undefined } : prec))
    if (saveState === 'error') setSaveState('idle')
  }

  function togliFoto() {
    dirty.current = true
    setForm((prev) => ({ ...prev, photoURL: '' }))
    setAvatarError(null)
  }

  const bioLength = form.bio.length
  const bioRemaining = BIO_MAX - bioLength
  const bioOver = bioRemaining < 0
  const bioWarn = bioRemaining < BIO_WARN_AT

  const saving = saveState === 'saving'

  /* Chi ha gia' un profilo lo sta MODIFICANDO, non si sta candidando. In quel
     caso l'unico campo obbligatorio e' il nome (piu' la foto, vedi sotto):
     chi torna qui per cambiare un link non deve dover ricompilare citta',
     presentazione e tutte le domande di selezione. L'obbligo vale per la
     PRIMA volta, quando la scheda nasce e quelle risposte servono a decidere
     se approvarla. */
  const modifica = profile != null

  /* Un profilo gia' salvato ma senza foto. E' il caso per cui la Layout
     manda qui chiunque entri nel sito: finche' non ne mette una, questa e'
     l'unica pagina che puo' vedere (piu' le informative). */
  const senzaFoto = modifica && !String(profile?.photoURL ?? '').trim()

  /* A che punto e' chi si candida: servono ai passi e alla barra. Le stesse
     condizioni che handleSubmit pretende, guardate prima di premere. */
  const profiloCompleto =
    pieno(form.displayName) &&
    pieno(form.location) &&
    pieno(form.bio) &&
    !bioOver &&
    pieno(form.photoURL) &&
    pieno(form.project) &&
    pieno(form.looking) &&
    pieno(form.skills) &&
    LINK.every(({ campo, nessuno }) => pieno(form[campo]) || form[nessuno] === true)

  const domandeComplete =
    anniCompiuti(form.dataNascita) !== null &&
    normalizzaWhatsapp(form.whatsapp) !== '' &&
    ['occupazione', 'ruolo', 'stadioProgetto', 'nPitch', 'nEventi', 'fonte'].every((c) => pieno(form[c])) &&
    (form.stadioProgetto === 'nessuno' || pieno(form.progettoLink) || form.nessunProgettoLink === true) &&
    (form.nEventi === 'zero' || pieno(form.eventiQuali)) &&
    pieno(form.motivazione)

  const fatti = [true, profiloCompleto, domandeComplete]
  const primoDaFare = fatti.indexOf(false)
  const stati = appenaMandata
    ? ['fatto', 'fatto', 'fatto', 'adesso']
    : [...fatti.map((f, i) => (f ? 'fatto' : i === primoDaFare ? 'adesso' : 'dopo')), 'dopo']

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const displayName = form.displayName.trim()
    const photoURL = form.photoURL.trim()
    const nextErrors = {}

    if (!displayName) {
      nextErrors.displayName = t('join.form.nomeErrore')
    }
    /* Citta' e presentazione sono obbligatorie, e non e' burocrazia: una
       scheda in vetrina senza un luogo e senza due righe non dice niente a
       nessuno, e i filtri per citta' non hanno niente da filtrare. */
    if (!modifica && !form.location.trim()) {
      nextErrors.location = t('join.form.luogoErrore')
    }
    if (!modifica && !form.bio.trim()) {
      nextErrors.bio = t('join.form.bioObbligatoria')
    }
    // La lunghezza si controlla anche qui: maxLength non tocca i valori
    // impostati da programma, e un profilo salvato prima che il limite
    // esistesse può arrivare già più lungo di BIO_MAX.
    if (bioOver) {
      nextErrors.bio = t('join.form.bioErrore', {
        max: BIO_MAX,
        troppi: Math.abs(bioRemaining),
      })
    }
    if (photoURL && !photoURL.startsWith('data:') && !isHttpUrl(photoURL)) {
      nextErrors.photoURL = t('join.form.fotoErrore')
    }
    /* LA FOTO E' OBBLIGATORIA, sempre: in vetrina una scheda con le iniziali
       grigie non fa capire chi sei, e chi organizza deve poter riconoscere le
       persone agli eventi. Vale anche la foto dell'account Google, che il
       modulo mette gia' da solo.

       Anche IN MODIFICA, ed e' voluto: chi ha un profilo senza foto viene
       mandato qui appena entra (vedi Layout.jsx) proprio per metterla, e un
       salvataggio che la lasciasse vuota lo rimanderebbe qui all'infinito. */
    if (!photoURL) {
      nextErrors.photoURL = t('join.form.fotoObbligatoria')
    }

    /* I TRE CAMPI DI COSA FAI E I TRE LINK VOGLIONO UNA RISPOSTA, alla prima
       candidatura. Per i link la domanda si puo' chiudere anche con un no, ed
       e' la ragione delle spunte «Non ce l'ho»: pretendere un indirizzo
       LinkedIn da chi su LinkedIn non c'e' non e' rigore, e' un muro.

       In modifica resta tutto com'era: chi ha un profilo nato prima di questa
       regola non deve ritrovarsi il salvataggio bloccato per campi che allora
       nessuno gli aveva chiesto. */
    if (!modifica) {
      for (const campo of ['project', 'looking', 'skills']) {
        if (!form[campo].trim()) nextErrors[campo] = t('join.form.rispostaObbligatoria')
      }
      for (const { campo, nessuno } of LINK) {
        if (!form[campo].trim() && form[nessuno] !== true) {
          nextErrors[campo] = t('join.form.linkOppureNessuno')
        }
      }
    }

    /* Le domande di selezione. Sono tutte obbligatorie tranne il link al
       progetto e l'elenco degli eventi, che hanno senso solo per alcuni.

       La data si controlla con anniCompiuti e non con una regex: una regex
       accetta allegramente il 30 febbraio. */
    const erroriSelezione = {}
    if (anniCompiuti(form.dataNascita) === null) {
      erroriSelezione.dataNascita = t('candidatura.dataNascitaErrore')
    }
    if (!normalizzaWhatsapp(form.whatsapp)) {
      erroriSelezione.whatsapp = t('candidatura.whatsappErrore')
    }
    for (const campo of ['occupazione', 'ruolo', 'fonte', 'stadioProgetto', 'nPitch', 'nEventi']) {
      if (!form[campo]) erroriSelezione[campo] = t('join.form.rispostaObbligatoria')
    }
    if (!pieno(form.motivazione)) {
      erroriSelezione.motivazione = t('join.form.rispostaObbligatoria')
    }

    /* Le due domande che compaiono solo a volte: si pretendono quando sono a
       schermo, e si lasciano stare quando non lo sono. */
    if (form.stadioProgetto && form.stadioProgetto !== 'nessuno') {
      if (!pieno(form.progettoLink) && form.nessunProgettoLink !== true) {
        erroriSelezione.progettoLink = t('join.form.linkOppureNessuno')
      }
    }
    if (form.nEventi && form.nEventi !== 'zero' && !pieno(form.eventiQuali)) {
      erroriSelezione.eventiQuali = t('join.form.rispostaObbligatoria')
    }
    if (form.consensoPrivacy !== true || form.consensoWhatsapp !== true) {
      erroriSelezione.consensi = t('candidatura.consensoMancante')
    }

    /* In modifica le domande di selezione non bloccano il salvataggio: si
       salva il profilo, e le risposte solo se sono complete (vedi sotto).
       Resta bloccante solo un valore SCRITTO MALE, una data impossibile o un
       numero sbagliato: lì la persona ha voluto cambiare qualcosa, e buttare
       via la sua modifica in silenzio sarebbe peggio di dirglielo. */
    const candidaturaCompleta = Object.keys(erroriSelezione).length === 0
    if (!modifica) {
      Object.assign(nextErrors, erroriSelezione)
    } else {
      if (form.dataNascita && erroriSelezione.dataNascita) {
        nextErrors.dataNascita = erroriSelezione.dataNascita
      }
      if (pieno(form.whatsapp) && erroriSelezione.whatsapp) {
        nextErrors.whatsapp = erroriSelezione.whatsapp
      }
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      /* Il fuoco va sul PRIMO campo sbagliato, nell'ordine in cui compaiono:
         senza, chi naviga da tastiera resta in fondo alla pagina e non sa
         dove sia il problema. La foto: il campo del link se e' quello
         sbagliato, se no il bottone per caricarla. */
      const perId = (id) => document.getElementById(`${fid}-${id}`)
      const first =
        (nextErrors.photoURL && (photoRef.current ?? fileRef.current)) ||
        (nextErrors.displayName && nameRef.current) ||
        (nextErrors.location && placeRef.current) ||
        (nextErrors.bio && bioRef.current) ||
        ['project', 'looking', 'skills', 'linkedin', 'instagram', 'other']
          .filter((c) => nextErrors[c])
          .map(perId)
          .find(Boolean) ||
        (nextErrors.dataNascita && perId('nascita')) ||
        (nextErrors.whatsapp && perId('whatsapp')) ||
        ['occupazione', 'ruolo', 'stadioProgetto']
          .filter((c) => nextErrors[c])
          .map((c) => document.querySelector(`input[name="${c}"]`))
          .find(Boolean) ||
        (nextErrors.progettoLink && perId('progetto')) ||
        ['nPitch', 'nEventi']
          .filter((c) => nextErrors[c])
          .map((c) => document.querySelector(`input[name="${c}"]`))
          .find(Boolean) ||
        (nextErrors.eventiQuali && perId('quali')) ||
        (nextErrors.motivazione && perId('motivazione')) ||
        (nextErrors.fonte && document.querySelector('input[name="fonte"]')) ||
        (nextErrors.consensi && perId('consenso-privacy')) ||
        null
      if (first) {
        first.focus({ preventScroll: true })
        first.scrollIntoView({
          block: 'center',
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        })
      }
      setMancanti(Object.keys(nextErrors).length)
      setSaveState('idle')
      return
    }

    clearTimeout(savedTimer.current)
    setMancanti(0)
    setSaveState('saving')
    setSaveError(null)

    try {
      await saveUserProfile(user.uid, {
        displayName,
        location: form.location.trim(),
        bio: form.bio.trim(),
        project: form.project.trim(),
        looking: form.looking.trim(),
        skills: form.skills.trim(),
        photoURL,
        socials: {
          linkedin: form.linkedin.trim(),
          instagram: form.instagram.trim(),
          other: form.other.trim(),
        },
      })

      /* La candidatura DOPO il profilo, e di proposito in questo ordine: se
         la prima scrittura passa e la seconda no, quello che resta e' un
         profilo senza risposte, che si corregge tornando sul modulo. Al
         contrario resterebbero risposte senza profilo, cioe' una persona che
         ha scritto il suo numero di telefono e non compare da nessuna parte.

         Non passa di qui nessun punteggio: lo calcola il pannello quando
         guarda la scheda. Vedi src/lib/punteggio.js.

         In modifica si scrive solo se e' completa: la funzione, e le regole
         dietro, pretendono data, numero e consensi, e chi ha un profilo nato
         prima delle domande di selezione non li ha mai dati. */
      if (!modifica || candidaturaCompleta) {
        await saveCandidatura(user.uid, {
          dataNascita: form.dataNascita,
          whatsapp: form.whatsapp,
          occupazione: form.occupazione,
          ruolo: form.ruolo,
          fonte: form.fonte,
          stadioProgetto: form.stadioProgetto,
          progettoLink: form.stadioProgetto === 'nessuno' ? '' : form.progettoLink,
          nPitch: form.nPitch,
          nEventi: form.nEventi,
          eventiQuali: form.nEventi === 'zero' ? '' : form.eventiQuali,
          motivazione: form.motivazione,
          consensoPrivacy: form.consensoPrivacy,
          consensoWhatsapp: form.consensoWhatsapp,
        })
      }

      /* LE DUE MAIL, e solo alla PRIMA candidatura: chi torna qui per
         cambiare una foto non deve far squillare la casella di nessuno.

         Senza await, e di proposito: la candidatura a questo punto e' gia'
         salvata, e un errore della posta diventerebbe una persona convinta
         di non essersi iscritta, che riprova e riscrive tutto. */
      if (!modifica) avvisaDellaCandidatura(lang)

      // Il profilo in memoria è ora vecchio: barra e vetrina devono vedere i
      // dati nuovi. Se il refresh fallisce il salvataggio è comunque riuscito.
      try {
        if (typeof refreshProfile === 'function') await refreshProfile()
      } catch {
        /* ignorato di proposito */
      }

      if (!modifica) {
        setSaveState('idle')
        setAppenaMandata(true)
        return
      }

      setSaveState('saved')
      savedTimer.current = setTimeout(() => {
        // La conferma resta qualche secondo e poi si toglie di mezzo.
        setSaveState((prev) => (prev === 'saved' ? 'idle' : prev))
      }, SAVED_MESSAGE_MS)
    } catch (err) {
      setSaveError(err)
      setSaveState('error')
    }
  }

  /* La conferma dipende dallo stato della richiesta, e non e' una finezza:
     "ora compari in vetrina" detto a chi e' in attesa e' falso, e chi poi va
     nella vetrina e non si trova conclude che il salvataggio non ha
     funzionato. `profile` qui e' gia' quello ricaricato. */
  const statoSalvatoKey =
    profile?.status === 'pending'
      ? 'join.form.statoSalvatoInAttesa'
      : profile?.status === 'rejected'
        ? 'join.form.statoSalvatoRifiutato'
        : 'join.form.statoSalvato'

  const statusText =
    saveState === 'saving'
      ? t('join.form.statoSalvando')
      : saveState === 'saved'
        ? t(statoSalvatoKey)
        : saveState === 'error'
          ? t('join.form.statoErrore', { dettaglio: saveErrorText(t, saveError) })
          : mancanti > 0
            ? t(mancanti === 1 ? 'join.form.statoMancaUno' : 'join.form.statoMancano', {
                n: mancanti,
              })
            : ''

  const photoMessage =
    photoCheck === 'badUrl'
      ? t('join.form.fotoIncompleto')
      : photoCheck === 'checking'
        ? t('join.form.fotoControllo')
        : photoCheck === 'error'
          ? t('join.form.fotoNonCarica')
          : ''

  const fotoVisibile =
    photoValue.startsWith('data:') || (isHttpUrl(photoValue) && photoCheck !== 'error')

  /* L'indirizzo per nome si risolve cercando nell'elenco pubblico, che ha i
     soli approvati: per chi e' in attesa il proprio uid e' l'unica strada che
     funziona, perche' le regole gli lasciano leggere il proprio documento. */
  const mioProfilo = memberPath(profile?.status === 'approved' ? profile : user.uid)

  return (
    <div className={`container ${s.griglia}`}>
      <div className={cx(s.lato, appenaMandata && s.latoMandata)}>
        {/* Appena mandata, il titolo della pagina diventa "Candidatura
            mandata", dentro la colonna: qui resta il nome della pagina. */}
        {appenaMandata ? (
          <p className={s.titolo}>{t('join.titolo')}</p>
        ) : (
          <h1 id="join-title" className={s.titolo}>
            {t(modifica ? 'join.form.titoloModifica' : 'join.titolo')}
          </h1>
        )}
        <p className={s.lead}>
          {t(modifica && !appenaMandata ? 'join.form.leadModifica' : 'join.lead')}
        </p>

        {firebaseMissing && <ConfigNotice />}
        {PROVA && <p className={s.config}>{t('versione.dati')}</p>}

        {modifica && !appenaMandata ? (
          <StatoCandidatura stato={profile.status} />
        ) : (
          <Passi stati={stati} className={s.passiLato} />
        )}
      </div>

      <div className={s.colonna}>
        {appenaMandata ? (
          <Mandata
            persona={{
              uid: user.uid,
              displayName: form.displayName.trim(),
              location: form.location.trim(),
              bio: form.bio.trim(),
              photoURL: form.photoURL.trim(),
            }}
            a={memberPath(user.uid)}
            onCambia={() => setAppenaMandata(false)}
          />
        ) : profile == null && profileLoading ? (
          /* Il profilo può ancora essere in arrivo: lo diciamo invece di
             mostrare un modulo vuoto che poi si riempie da solo sotto le dita. */
          <Scheletro />
        ) : (
          <>
            {!modifica && <Avanzamento fatti={fatti} />}

            <form className={s.modulo} onSubmit={handleSubmit} noValidate>
              {/* --- 1. il profilo pubblico ------------------------------ */}
              <section className={s.scheda} aria-labelledby={`${fid}-profilo`}>
                <div className={s.schedaTesta}>
                  <h2 className={s.schedaTitolo} id={`${fid}-profilo`}>
                    {t('join.form.titolo')}
                  </h2>
                  <p className={s.schedaLead}>{t('join.form.lead')}</p>
                </div>

                {/* Detto in cima e non solo accanto al campo: chi e' stato
                    mandato qui all'ingresso deve capire subito perche',
                    prima di pensare che il sito si sia rotto. */}
                {senzaFoto && (
                  <p className={s.avvisoFoto} role="alert">
                    {t('join.form.fotoMancanteProfilo')}
                  </p>
                )}

                <div className={s.foto}>
                  <div className={s.fotoRiga}>
                    <span className={cx(s.fotoAnteprima, fotoVisibile && s.fotoPiena)}>
                      {fotoVisibile ? (
                        <Avatar
                          src={photoValue}
                          name={form.displayName || user.displayName || t('join.form.fotoNomeTu')}
                          size={96}
                        />
                      ) : (
                        <Icona nome="foto" size={26} />
                      )}
                    </span>
                    <div className={s.fotoTesto}>
                      <p className={s.etichetta}>{t('join.form.foto')}</p>
                      <p className={s.aiuto} id={`${fid}-photo-hint`}>
                        {t('join.form.fotoHint')}
                      </p>
                      <div className={s.fotoAzioni}>
                        {/* Il caricamento viene prima del link perché è quello
                            che quasi tutti vogliono fare. */}
                        <label className={s.fotoCarica}>
                          <input
                            ref={fileRef}
                            className={s.fotoFile}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            disabled={saving || avatarBusy}
                            onChange={(e) => caricaAvatar(e.target.files?.[0], e.target)}
                            aria-invalid={errors.photoURL ? 'true' : undefined}
                            aria-describedby={describedBy(
                              `${fid}-photo-hint`,
                              errors.photoURL && `${fid}-photo-err`,
                            )}
                          />
                          <Icona nome="foto" size={18} />
                          {avatarBusy
                            ? t('join.form.preparoFoto')
                            : photoValue
                              ? t('join.form.cambiaFoto')
                              : t('join.form.caricaFoto')}
                        </label>
                        {photoValue && (
                          <button
                            type="button"
                            className={s.fotoTogli}
                            onClick={togliFoto}
                            disabled={saving || avatarBusy}
                          >
                            {t('join.form.togli')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {avatarError && (
                    <p className={s.errore} role="alert">
                      {avatarError}
                    </p>
                  )}

                  {/* Con una foto caricata il campo del link non c'e'. Non è
                      cosmesi: un data URL compresso sono decine di migliaia
                      di caratteri, e riversarli in un campo a riga singola lo
                      renderebbe inutilizzabile. */}
                  {!photoValue.startsWith('data:') &&
                    (linkFotoVisibile ? (
                      <div className={s.campo}>
                        <label className={s.etichetta} htmlFor={`${fid}-photo`}>
                          {t('join.form.fotoLink')}
                        </label>
                        <input
                          className={s.input}
                          id={`${fid}-photo`}
                          ref={photoRef}
                          type="url"
                          inputMode="url"
                          value={form.photoURL}
                          onChange={update('photoURL')}
                          placeholder="https://…/foto.jpg"
                          autoComplete="off"
                          spellCheck="false"
                          aria-invalid={errors.photoURL ? 'true' : undefined}
                          aria-describedby={describedBy(
                            photoMessage && `${fid}-photo-note`,
                            errors.photoURL && `${fid}-photo-err`,
                          )}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={s.fotoLink}
                        aria-expanded="false"
                        onClick={() => {
                          apriLinkOra.current = true
                          setLinkFotoAperto(true)
                        }}
                      >
                        {t('join.form.fotoLink')}
                      </button>
                    ))}

                  {photoMessage && (
                    <p className={s.aiuto} id={`${fid}-photo-note`}>
                      {photoMessage}
                    </p>
                  )}
                  {errors.photoURL && (
                    <p className={s.errore} id={`${fid}-photo-err`}>
                      {errors.photoURL}
                    </p>
                  )}
                </div>

                <div className={s.coppia}>
                  <div className={s.campo}>
                    <label className={s.etichetta} htmlFor={`${fid}-name`}>
                      {t('join.form.nome')}
                    </label>
                    <input
                      className={s.input}
                      id={`${fid}-name`}
                      ref={nameRef}
                      type="text"
                      value={form.displayName}
                      onChange={update('displayName')}
                      maxLength={80}
                      autoComplete="name"
                      required
                      aria-invalid={errors.displayName ? 'true' : undefined}
                      aria-describedby={describedBy(
                        `${fid}-name-hint`,
                        errors.displayName && `${fid}-name-err`,
                      )}
                    />
                    <p className={s.aiuto} id={`${fid}-name-hint`}>
                      {t('join.form.nomeHint')}
                    </p>
                    {errors.displayName && (
                      <p className={s.errore} id={`${fid}-name-err`}>
                        {errors.displayName}
                      </p>
                    )}
                  </div>

                  <div className={s.campo}>
                    <label className={s.etichetta} htmlFor={`${fid}-place`}>
                      {t('join.form.luogo')}
                    </label>
                    <input
                      className={s.input}
                      id={`${fid}-place`}
                      ref={placeRef}
                      type="text"
                      value={form.location}
                      onChange={update('location')}
                      maxLength={LOCATION_MAX}
                      placeholder="Torino"
                      /* address-level2 e non "address": non vogliamo
                         l'indirizzo di casa di nessuno, solo la città. */
                      autoComplete="address-level2"
                      required={!modifica}
                      aria-invalid={errors.location ? 'true' : undefined}
                      aria-describedby={describedBy(
                        `${fid}-place-hint`,
                        errors.location && `${fid}-place-err`,
                      )}
                    />
                    <p className={s.aiuto} id={`${fid}-place-hint`}>
                      {t('join.form.luogoHint')}
                    </p>
                    {errors.location && (
                      <p className={s.errore} id={`${fid}-place-err`}>
                        {errors.location}
                      </p>
                    )}
                  </div>
                </div>

                <div className={s.campo}>
                  <label className={s.etichetta} htmlFor={`${fid}-bio`}>
                    {t('join.form.bio')}
                  </label>
                  <textarea
                    className={s.input}
                    id={`${fid}-bio`}
                    ref={bioRef}
                    rows={5}
                    value={form.bio}
                    onChange={update('bio')}
                    maxLength={BIO_MAX}
                    required={!modifica}
                    aria-invalid={errors.bio || bioOver ? 'true' : undefined}
                    aria-describedby={describedBy(
                      `${fid}-bio-hint`,
                      errors.bio && `${fid}-bio-err`,
                    )}
                  />
                  {/* Nessun aria-live sul contatore: cambiando a ogni tasto
                      farebbe parlare lo screen reader sopra la digitazione.
                      Si legge quando il campo prende il fuoco. */}
                  <p className={s.aiuto} id={`${fid}-bio-hint`}>
                    <span className={cx(bioWarn && s.contaVicina, bioOver && s.contaOltre)}>
                      {t('join.form.bioConteggio', { n: bioLength, max: BIO_MAX })}
                    </span>
                    {' · '}
                    {t('join.form.bioHint')}
                  </p>
                  {errors.bio && (
                    <p className={s.errore} id={`${fid}-bio-err`}>
                      {errors.bio}
                    </p>
                  )}
                </div>

                <div className={s.campo}>
                  <label className={s.etichetta} htmlFor={`${fid}-project`}>
                    {t('join.form.project')}
                  </label>
                  <textarea
                    className={cx(s.input, s.areaBassa)}
                    id={`${fid}-project`}
                    rows={2}
                    value={form.project}
                    onChange={update('project')}
                    maxLength={PROJECT_MAX}
                    aria-invalid={errors.project ? 'true' : undefined}
                    aria-describedby={describedBy(
                      `${fid}-project-hint`,
                      errors.project && `${fid}-project-err`,
                    )}
                  />
                  <p className={s.aiuto} id={`${fid}-project-hint`}>
                    {t('join.form.projectHint')}
                  </p>
                  {errors.project && (
                    <p className={s.errore} id={`${fid}-project-err`}>
                      {errors.project}
                    </p>
                  )}
                </div>

                <div className={s.coppia}>
                  {[
                    ['looking', LOOKING_MAX],
                    ['skills', SKILLS_MAX],
                  ].map(([campo, massimo]) => (
                    <div className={s.campo} key={campo}>
                      <label className={s.etichetta} htmlFor={`${fid}-${campo}`}>
                        {t(`join.form.${campo}`)}
                      </label>
                      <textarea
                        className={cx(s.input, s.areaBassa)}
                        id={`${fid}-${campo}`}
                        rows={2}
                        value={form[campo]}
                        onChange={update(campo)}
                        maxLength={massimo}
                        aria-invalid={errors[campo] ? 'true' : undefined}
                        aria-describedby={describedBy(
                          `${fid}-${campo}-hint`,
                          errors[campo] && `${fid}-${campo}-err`,
                        )}
                      />
                      <p className={s.aiuto} id={`${fid}-${campo}-hint`}>
                        {t(`join.form.${campo}Hint`)}
                      </p>
                      {errors[campo] && (
                        <p className={s.errore} id={`${fid}-${campo}-err`}>
                          {errors[campo]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <fieldset className={s.link}>
                  <legend className={s.linkTitolo}>{t('join.form.doveTrovarti')}</legend>
                  <p className={s.aiuto}>{t('join.form.doveTrovartiHint')}</p>

                  {LINK.map(({ campo, nessuno, etichetta, segnaposto }) => (
                    <div className={s.campo} key={campo}>
                      <label className={s.etichetta} htmlFor={`${fid}-${campo}`}>
                        {t(etichetta)}
                      </label>
                      <div className={s.linkRiga}>
                        {/* `type="text"` e non `url` di proposito: questi campi
                            accettano anche un nome utente nudo, e la verifica
                            del browser lo rifiuterebbe. Il resto serve sul
                            telefono: `inputMode` da' la tastiera con lo slash,
                            e senza autoCapitalize iOS scrive "Mario-rossi" con
                            la maiuscola, che su LinkedIn e' un 404. */}
                        <input
                          className={s.input}
                          id={`${fid}-${campo}`}
                          type="text"
                          inputMode="url"
                          value={form[campo]}
                          onChange={update(campo)}
                          disabled={form[nessuno] === true}
                          placeholder={t(segnaposto)}
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck="false"
                          aria-invalid={errors[campo] ? 'true' : undefined}
                          aria-describedby={errors[campo] ? `${fid}-${campo}-err` : undefined}
                        />
                        <NonCeLHo
                          id={`${fid}-${campo}-no`}
                          attivo={form[nessuno]}
                          onCambia={(acceso) => {
                            scrivi(nessuno, acceso)
                            if (acceso) scrivi(campo, '')
                          }}
                          testo={t('join.form.nonCeLHo')}
                        />
                      </div>
                      {errors[campo] && (
                        <p className={s.errore} id={`${fid}-${campo}-err`}>
                          {errors[campo]}
                        </p>
                      )}
                    </div>
                  ))}
                </fieldset>
              </section>

              {/* --- 2. le domande che leggiamo solo noi ------------------ */}
              {/* Dopo il profilo, e l'ordine e' voluto: prima si racconta chi
                  si e', poi si risponde a noi. Chiederle per prime farebbe
                  sembrare un esame quello che e' una presentazione. */}
              <DomandeSelezione
                fid={fid}
                valori={form}
                onCambia={scrivi}
                errori={errors}
                facoltative={modifica}
                className={s.scheda}
              />

              {/* --- 3. l'invio ------------------------------------------ */}
              <section className={s.scheda} aria-labelledby={`${fid}-invio`}>
                <h2 className={s.schedaTitoloPiccolo} id={`${fid}-invio`}>
                  {t(modifica ? 'join.form.salvaTitolo' : 'candidatura.consensi')}
                </h2>

                <div className={s.consensi}>
                  <div className={s.consenso}>
                    <label className={s.consensoVoce}>
                      <input
                        className={s.casella}
                        /* Un id, perche' quando i consensi sono l'unica cosa
                           che manca il fuoco deve poter arrivare qui. */
                        id={`${fid}-consenso-privacy`}
                        type="checkbox"
                        checked={form.consensoPrivacy === true}
                        onChange={(e) => scrivi('consensoPrivacy', e.target.checked)}
                        aria-describedby={errors.consensi ? `${fid}-consensi-err` : undefined}
                      />
                      <span>{t('candidatura.consensoPrivacy')}</span>
                    </label>
                    {/* In una scheda nuova: chi va a leggere l'informativa
                        non deve perdere tutto quello che ha scritto. */}
                    <Link className={s.consensoLink} to="/privacy" target="_blank" rel="noopener">
                      {t('footer.privacy')}
                      <Icona nome="freccia-esterna" size={14} />
                      <span className="sr-only">{t('footer.nuovaScheda')}</span>
                    </Link>
                  </div>
                  <div className={s.consenso}>
                    <label className={s.consensoVoce}>
                      <input
                        className={s.casella}
                        type="checkbox"
                        checked={form.consensoWhatsapp === true}
                        onChange={(e) => scrivi('consensoWhatsapp', e.target.checked)}
                        aria-describedby={errors.consensi ? `${fid}-consensi-err` : undefined}
                      />
                      <span>{t('candidatura.consensoWhatsapp')}</span>
                    </label>
                  </div>
                  {errors.consensi && (
                    <p className={s.errore} id={`${fid}-consensi-err`}>
                      {errors.consensi}
                    </p>
                  )}
                </div>

                <div className={s.invio}>
                  <button
                    type="submit"
                    className={s.manda}
                    disabled={saving || firebaseMissing}
                    aria-busy={saving || undefined}
                  >
                    {saving
                      ? t('join.form.inCorso')
                      : modifica
                        ? t('join.form.salva')
                        : t('candidatura.invia')}
                    {!saving && !modifica && <Icona nome="freccia-dx" size={18} />}
                  </button>

                  {modifica ? (
                    <Link className={s.vedi} to={mioProfilo}>
                      {t(
                        profile?.status === 'approved'
                          ? 'join.form.vediComeTiVedono'
                          : 'join.form.vediComeTiVedranno',
                      )}
                      <Icona nome="freccia-dx" size={16} />
                    </Link>
                  ) : (
                    <p className={s.invioNota}>{t('join.form.mandaNota')}</p>
                  )}
                </div>

                {/* Sempre presente, anche vuoto: vedi la nota sullo stato
                    dell'accesso. */}
                <p
                  className={cx(
                    s.statoInvio,
                    saveState === 'saved' && s.statoOkTesto,
                    (saveState === 'error' || (saveState === 'idle' && mancanti > 0)) &&
                      s.statoErrore,
                  )}
                  role="status"
                >
                  {statusText}
                </p>
              </section>
            </form>

            {/* Fuori dal <form>: è un'azione a sé, irreversibile, e non deve
                poter partire per un Invio premuto dentro un campo. Solo per
                chi un profilo ce l'ha gia'. */}
            {modifica && !firebaseMissing && <DeleteAccount />}
          </>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   Faccia C: appena mandata
------------------------------------------------------------------------- */

/**
 * Cosa succede adesso, e come ti vedranno in vetrina.
 *
 * Il titolo prende il fuoco quando compare: il modulo e' sparito da sotto le
 * dita, e chi usa uno screen reader deve sapere subito dove si trova.
 */
function Mandata({ persona, a, onCambia }) {
  const { t } = useI18n()
  const titolo = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    titolo.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className={s.mandata}>
      <span className={s.mandataSegno} aria-hidden="true">
        <Icona nome="spunta" size={28} />
      </span>
      <h1 id="join-title" className={s.mandataTitolo} ref={titolo} tabIndex={-1}>
        {t('candidatura.inviata')}
      </h1>
      <p className={s.mandataTesto}>{t('candidatura.inviataTesto')}</p>

      <div className={s.anteprima}>
        <p className={s.anteprimaEtichetta}>{t('candidatura.anteprima')}</p>
        <div className={s.anteprimaScheda}>
          <SchedaMembro persona={persona} a={a} />
        </div>
      </div>

      <div className={s.mandataAzioni}>
        <button type="button" className={s.cambia} onClick={onCambia}>
          {t('candidatura.modifica')}
        </button>
        <Link className={s.intanto} to="/eventi">
          {t('candidatura.intantoEventi')}
          <Icona nome="freccia-dx" size={18} />
        </Link>
      </div>
    </div>
  )
}
