import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import AttachmentEditor from '../components/AttachmentEditor.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Icona from '../components/Icona.jsx'
import Skeleton from '../components/Skeleton.jsx'
import TestataPannello from '../components/TestataPannello.jsx'
import { useAuth } from '../lib/auth.jsx'
import { BODY_MAX, createNews, deleteNews, formatDate, listenNews, updateNews } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'
import s from './Admin.module.css'

/* Limite del titolo: non è una regola di Firestore, è una scelta editoriale.
   Un titolo più lungo di così va a capo tre volte nella card della home. */
const TITLE_MAX = 120

/* Il limite del corpo vive in lib/db.js accanto a quello delle regole. Lo
   rispecchiamo nel form perché scoprirlo DOPO aver scritto ventimila caratteri,
   sotto forma di "permission-denied", sarebbe crudele. */

const EMPTY_DRAFT = { title: '', body: '', published: false, attachments: [] }

/* Traduce un errore Firebase in una frase che dice anche COSA FARE.
   `permission-denied` è l'errore che farà chiunque configuri il progetto la
   prima volta: l'email è in src/config/admins.js (che nasconde solo il menu)
   ma non nella allowlist di firestore.rules (che è la protezione vera). */
function describeError(t, error) {
  const code = error?.code ?? ''
  const message = error?.message ?? ''

  if (code.includes('permission-denied') || /insufficient permissions/i.test(message)) {
    return t('admin.errori.permessi')
  }
  if (code.includes('unauthenticated')) return t('admin.errori.sessione')
  if (code.includes('unavailable') || code.includes('network')) return t('admin.errori.rete')
  if (code.includes('not-found')) return t('admin.errori.sparita')
  return message || t('admin.errori.generico')
}

/* Le migliaia si separano secondo la lingua: 20.000 in italiano, 20,000 in
   inglese. Un numero scritto con la punteggiatura sbagliata si legge male, e
   qui compare dentro una frase che chiede di contare caratteri. */
function numero(valore, lang) {
  return valore.toLocaleString(lang === 'en' ? 'en-GB' : 'it-IT')
}

/* Validazione condivisa fra il form di creazione e l'editing in linea, così le
   due strade non possono divergere. */
function validateDraft(t, lang, draft) {
  const errors = {}
  if (!draft.title.trim()) errors.title = t('admin.titoloObbligatorio')
  if (!draft.body.trim()) errors.body = t('admin.corpoObbligatorio')
  /* maxLength sulla textarea ferma la digitazione ma NON un incolla da
     programma, e non vale per il testo già presente in una notizia vecchia.
     Il controllo esplicito è quello che evita di scoprire il limite come
     "permission-denied" dopo aver premuto Salva. */
  if (draft.body.trim().length > BODY_MAX) {
    errors.body = t('admin.corpoTroppoLungo', {
      max: numero(BODY_MAX, lang),
      troppi: numero(draft.body.trim().length - BODY_MAX, lang),
    })
  }
  return errors
}

/* Due bozze dicono la stessa cosa? Serve a capire se nell'editor c'e'
   qualcosa che andrebbe perso aprendo un'altra notizia. */
function uguali(a, b) {
  return (
    a.title === b.title &&
    a.body === b.body &&
    a.published === b.published &&
    JSON.stringify(a.attachments) === JSON.stringify(b.attachments)
  )
}

function cx(...parti) {
  return parti.filter(Boolean).join(' ')
}

/* =========================================================================
   LE NOTIZIE, come "Notizie — computer" nel file Figma: l'elenco a sinistra,
   l'editor a destra. Come tutte le parti del pannello.

   UN EDITOR SOLO, per scrivere e per correggere. Prima c'erano un modulo
   "nuova notizia" in cima e un modulo che si apriva dentro ogni riga
   dell'elenco: due posti diversi per fare la stessa cosa. Adesso si tocca
   una notizia e si apre a destra; «Scrivi una notizia» svuota l'editor.

   Sul telefono l'editor non c'e' finche' non serve: compare in cima quando
   si tocca una notizia o «Scrivi una notizia», e si chiude con la X.
   ========================================================================= */
export default function Admin() {
  /* AdminLayout ha gia' fatto il controllo dei permessi: qui non lo
     ripetiamo. Ma `user` va comunque trattato come potenzialmente null:
     durante un logout la rotta resta montata per un frame, e in quel frame
     l'autore della notizia non esiste. */
  const { user, profile } = useAuth()
  const { lang, t } = useI18n()

  const [news, setNews] = useState([])
  const [listState, setListState] = useState('loading') // loading | ready | error | unconfigured
  const [listError, setListError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  /* L'editor: quale notizia e' aperta (null = una nuova), la bozza che si
     sta scrivendo e quella di partenza, per sapere se c'e' qualcosa da
     perdere. `aperto` serve solo al telefono, dove l'editor si mostra a
     richiesta. */
  const [apertaId, setApertaId] = useState(null)
  const [aperto, setAperto] = useState(false)
  const [bozza, setBozza] = useState(EMPTY_DRAFT)
  const [partenza, setPartenza] = useState(EMPTY_DRAFT)
  const [errori, setErrori] = useState({})
  const [occupato, setOccupato] = useState(null) // null | salvo | elimino
  const [conferma, setConferma] = useState(false)
  const [esito, setEsito] = useState(null)
  const [errore, setErrore] = useState(null)

  const titleRef = useRef(null)
  const bodyRef = useRef(null)
  const eliminaRef = useRef(null)
  /* Il bottone della riga che ha aperto l'editor: chiudendo, il fuoco torna
     li', e chi usa la tastiera non si ritrova in cima alla pagina. */
  const righeRef = useRef(new Map())

  const author = useMemo(() => {
    const uid = user?.uid ?? null
    const name = profile?.displayName || user?.displayName || user?.email || 'Redazione YET'
    /* Il nome in due forme perche' db.js puo' leggere `displayName`
       (trattando `author` come un utente) oppure gia' `authorName`. */
    return { uid, displayName: name, authorUid: uid, authorName: name, email: user?.email ?? null }
  }, [user, profile])

  // --- lista: sottoscrizione con cleanup -----------------------------------
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setListState('unconfigured')
      return undefined
    }

    setListState('loading')
    setListError(null)

    let cancelled = false
    let unsubscribe

    const onData = (items) => {
      if (cancelled) return
      setNews(Array.isArray(items) ? items : [])
      setListState('ready')
    }
    const onError = (error) => {
      if (cancelled) return
      setListError(describeError(t, error))
      setListState('error')
    }

    try {
      unsubscribe = listenNews({ onlyPublished: false }, onData, onError)
    } catch (error) {
      // Se la query è malformata onSnapshot lancia in modo sincrono.
      onError(error)
    }

    return () => {
      // `cancelled` oltre all'unsubscribe: onSnapshot può avere una callback
      // già in volo quando smontiamo, e un setState dopo lo smontaggio è un leak.
      cancelled = true
      if (typeof unsubscribe === 'function') unsubscribe()
    }
    /* `t` fra le dipendenze perché il messaggio d'errore della lista viene
       tradotto qui dentro: cambiando lingua, la sottoscrizione riparte e il
       messaggio si riscrive invece di restare nella lingua di prima. */
  }, [reloadKey, t])

  const sporca = !uguali(bozza, partenza)

  /* Ogni modifica spegne la conferma precedente: "Salvata" accanto a un
     testo appena cambiato sarebbe un'informazione falsa. */
  const cambia = useCallback((patch) => {
    setBozza((prima) => ({ ...prima, ...patch }))
    setEsito(null)
  }, [])

  /* Apre l'editor su `valori` e ci porta il fuoco. Con modifiche non salvate
     non si cambia notizia: lo si dice, e il fuoco va su Salva. */
  function carica(id, valori) {
    if (sporca && id !== apertaId) {
      setErrore(t('admin.nonSalvate'))
      return false
    }
    setApertaId(id)
    setAperto(true)
    setBozza(valori)
    setPartenza(valori)
    setErrori({})
    setConferma(false)
    setEsito(null)
    setErrore(null)
    requestAnimationFrame(() => titleRef.current?.focus())
    return true
  }

  const nuova = () => carica(null, EMPTY_DRAFT)

  const apri = (item) =>
    carica(item.id, {
      title: item.title ?? '',
      body: item.body ?? '',
      attachments: Array.isArray(item.attachments) ? item.attachments : [],
      published: Boolean(item.published),
    })

  function chiudi() {
    const daDove = apertaId
    setApertaId(null)
    setAperto(false)
    setBozza(EMPTY_DRAFT)
    setPartenza(EMPTY_DRAFT)
    setErrori({})
    setConferma(false)
    setErrore(null)
    if (daDove) requestAnimationFrame(() => righeRef.current.get(daDove)?.focus())
  }

  // --- salvataggio ---------------------------------------------------------
  async function salva(event) {
    event.preventDefault()

    const trovati = validateDraft(t, lang, bozza)
    setErrori(trovati)
    if (Object.keys(trovati).length > 0) {
      // Il fuoco va sul primo campo sbagliato, altrimenti chi usa uno screen
      // reader sente l'errore ma non sa dove tornare.
      if (trovati.title) titleRef.current?.focus()
      else bodyRef.current?.focus()
      return
    }

    if (!author.uid) {
      setErrore(t('admin.errori.utenteAssente'))
      return
    }

    const pulita = {
      title: bozza.title.trim(),
      body: bozza.body.trim(),
      published: bozza.published,
      attachments: bozza.attachments,
    }

    setOccupato('salvo')
    setErrore(null)
    setEsito(null)
    try {
      if (apertaId) {
        await updateNews(apertaId, pulita)
        setPartenza(bozza)
        setEsito(t('admin.salvata'))
      } else {
        await createNews(pulita, author)
        setBozza(EMPTY_DRAFT)
        setPartenza(EMPTY_DRAFT)
        setErrori({})
        setEsito(pulita.published ? t('admin.pubblicataOk') : t('admin.bozzaOk'))
        titleRef.current?.focus()
      }
    } catch (error) {
      // Restiamo dove siamo: il testo appena scritto non va perso.
      setErrore(describeError(t, error))
    } finally {
      // In finally e non nel try: se la scrittura fallisce il bottone deve
      // tornare attivo, altrimenti la pagina resta bloccata.
      setOccupato(null)
    }
  }

  async function elimina() {
    setOccupato('elimino')
    setErrore(null)
    try {
      await deleteNews(apertaId)
      setOccupato(null)
      setApertaId(null)
      setAperto(false)
      setBozza(EMPTY_DRAFT)
      setPartenza(EMPTY_DRAFT)
      setConferma(false)
      setEsito(t('admin.eliminata'))
    } catch (error) {
      setErrore(describeError(t, error))
      setConferma(false)
      setOccupato(null)
      requestAnimationFrame(() => eliminaRef.current?.focus())
    }
  }

  const drafts = news.filter((item) => !item.published).length
  const lead =
    listState === 'ready' && news.length > 0
      ? t(news.length === 1 ? 'admin.leadUna' : 'admin.leadTante', { n: news.length }) +
        (drafts > 0 ? t('admin.diCuiBozze', { n: drafts }) : '') +
        t('admin.leadDove')
      : t('admin.lead')
  const bloccato = occupato !== null

  return (
    <div className={s.page}>
      <TestataPannello
        titolo={t('pannello.voci.notizie')}
        lead={lead}
        azioni={
          <button type="button" className={s.scrivi} onClick={nuova}>
            <Icona nome="piu" size={18} />
            {t('admin.scriviNotizia')}
          </button>
        }
      />

      {listState === 'unconfigured' && (
        <p className={s.warning} role="alert">
          {t('admin.spento1')} <code>VITE_FIREBASE_*</code>
          {t('admin.spento2')} <code>.env.example</code> {t('admin.spento3')} <code>.env</code>{' '}
          {t('admin.spento4')}
        </p>
      )}

      <div className={s.corpo}>
        {/* L'editor viene prima nel codice: dal telefono e' quello che si
            vuole vedere appena aperto, e dal computer il CSS lo mette a
            destra. */}
        <section
          className={cx(s.editor, aperto && s.editorAperto)}
          aria-labelledby="editor-titolo"
        >
          <div className={s.editorTesta}>
            <h2 className={s.editorTitolo} id="editor-titolo">
              {apertaId ? t('admin.modificaNotizia') : t('admin.nuovaNotizia')}
            </h2>
            {(apertaId || aperto) && (
              <button
                type="button"
                className={s.chiudi}
                onClick={chiudi}
                aria-label={t('admin.chiudiEditor')}
                title={t('admin.chiudiEditor')}
              >
                <Icona nome="chiudi" size={20} />
              </button>
            )}
          </div>

          <form className={s.form} onSubmit={salva} noValidate>
            <div className={s.field}>
              <div className={s.labelRow}>
                <label className={s.label} htmlFor="news-title">
                  {t('admin.titoloCampo')}
                </label>
                <span className={s.counter} aria-hidden="true">
                  {bozza.title.length}/{TITLE_MAX}
                </span>
              </div>
              <input
                id="news-title"
                ref={titleRef}
                className={s.input}
                type="text"
                value={bozza.title}
                maxLength={TITLE_MAX}
                autoComplete="off"
                aria-invalid={errori.title ? 'true' : undefined}
                aria-describedby={errori.title ? 'news-title-error' : undefined}
                onChange={(e) => {
                  cambia({ title: e.target.value })
                  if (errori.title) setErrori((prima) => ({ ...prima, title: undefined }))
                }}
                disabled={bloccato}
              />
              {errori.title && (
                <p className={s.fieldError} id="news-title-error">
                  {errori.title}
                </p>
              )}
            </div>

            <div className={s.field}>
              <label className={s.label} htmlFor="news-body">
                {t('admin.corpo')}
              </label>
              <textarea
                id="news-body"
                ref={bodyRef}
                className={s.textarea}
                rows={8}
                value={bozza.body}
                aria-invalid={errori.body ? 'true' : undefined}
                aria-describedby={errori.body ? 'news-body-error news-body-hint' : 'news-body-hint'}
                maxLength={BODY_MAX}
                onChange={(e) => {
                  cambia({ body: e.target.value })
                  if (errori.body) setErrori((prima) => ({ ...prima, body: undefined }))
                }}
                disabled={bloccato}
              />
              <p className={s.hint} id="news-body-hint">
                {t('admin.corpoHint')}
              </p>
              {errori.body && (
                <p className={s.fieldError} id="news-body-error">
                  {errori.body}
                </p>
              )}
            </div>

            <div className={s.field}>
              <span className={s.label}>{t('admin.allegati')}</span>
              <AttachmentEditor
                value={bozza.attachments}
                onChange={(next) => cambia({ attachments: next })}
                disabled={bloccato}
              />
            </div>

            {/* L'interruttore della tavola Figma: dice cosa succede, acceso e
                spento. E' una casella vera (role="switch"), quindi si usa
                da tastiera con lo spazio come tutte le altre. */}
            <label className={cx(s.interruttore, bozza.published && s.interruttoreAcceso)}>
              <input
                className={s.levetta}
                type="checkbox"
                role="switch"
                checked={bozza.published}
                onChange={(e) => cambia({ published: e.target.checked })}
                disabled={bloccato}
              />
              <span className={s.interruttoreTesto}>
                <span className={s.interruttoreTitolo}>{t('admin.pubblicata')}</span>
                <span className={s.hint}>
                  {bozza.published ? t('admin.pubblicataSi') : t('admin.pubblicataHint')}
                </span>
              </span>
            </label>

            <div className={s.actions}>
              <div className={s.actionsMain}>
                <button
                  type="submit"
                  className={s.salva}
                  /* Disabilitato durante l'invio: due click = due notizie. */
                  disabled={bloccato || !isFirebaseConfigured}
                >
                  {occupato === 'salvo'
                    ? t('admin.salvataggio')
                    : apertaId
                      ? t('admin.salva')
                      : t('admin.salvaNotizia')}
                </button>
                {(apertaId || aperto || sporca) && (
                  <button type="button" className={s.annulla} onClick={chiudi} disabled={bloccato}>
                    {t('admin.annulla')}
                  </button>
                )}
              </div>

              {/* Eliminazione in due passi, reversibile fino all'ultimo
                  click. Niente window.confirm: non e' stilabile, non e'
                  annunciato bene e su telefono e' un dialogo di sistema
                  fuori contesto. */}
              {apertaId &&
                (conferma ? (
                  <span
                    className={s.confirm}
                    role="group"
                    aria-label={t('admin.confermaEliminazione', {
                      titolo: partenza.title || t('admin.senzaTitolo'),
                    })}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation()
                        setConferma(false)
                        requestAnimationFrame(() => eliminaRef.current?.focus())
                      }
                    }}
                  >
                    <span className={s.confirmText} aria-hidden="true">
                      {t('admin.sicuro')}
                    </span>
                    <button
                      type="button"
                      className={s.siElimina}
                      onClick={elimina}
                      disabled={bloccato}
                    >
                      {occupato === 'elimino' ? t('admin.elimino') : t('admin.siElimina')}
                    </button>
                    <button
                      type="button"
                      className={s.annulla}
                      /* Il fuoco va sull'opzione sicura: due Invio di fila
                         non cancellano niente. */
                      autoFocus
                      onClick={() => {
                        setConferma(false)
                        requestAnimationFrame(() => eliminaRef.current?.focus())
                      }}
                      disabled={bloccato}
                    >
                      {t('admin.no')}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className={s.elimina}
                    ref={eliminaRef}
                    onClick={() => setConferma(true)}
                    disabled={bloccato}
                  >
                    {t('admin.elimina')}
                  </button>
                ))}
            </div>

            {/* Due live region distinte: `status` non interrompe la lettura
                in corso, `alert` si'. Quella del successo e' sempre nel DOM:
                se comparisse solo al momento giusto alcuni screen reader non
                la annuncerebbero. */}
            <p className={s.statusLine} role="status">
              {esito}
            </p>
            {errore && (
              <p className={s.formError} role="alert">
                {errore}
              </p>
            )}
          </form>
        </section>

        <section className={s.elenco} aria-labelledby="tutte-le-notizie">
          <h2 id="tutte-le-notizie" className="sr-only">
            {t('admin.tutteLeNotizie')}
          </h2>

          {listState === 'loading' && (
            <>
              <p className="sr-only" role="status">
                {t('admin.caricamentoLive')}
              </p>
              <div className={s.skeletons}>
                <Skeleton height="4.5rem" count={4} />
              </div>
            </>
          )}

          {listState === 'error' && (
            <ErrorState
              title={t('admin.erroreLista')}
              message={listError}
              onRetry={() => setReloadKey((n) => n + 1)}
            />
          )}

          {listState === 'ready' && news.length === 0 && (
            <EmptyState title={t('admin.vuotoTitolo')}>{t('admin.vuotoTesto')}</EmptyState>
          )}

          {listState === 'ready' && news.length > 0 && (
            <ul className={s.list}>
              {news.map((item) => {
                const data = formatDate(item.createdAt, lang)
                const aperta = apertaId === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={cx(s.voce, aperta && s.voceAperta)}
                      aria-current={aperta ? 'true' : undefined}
                      ref={(el) => {
                        if (el) righeRef.current.set(item.id, el)
                        else righeRef.current.delete(item.id)
                      }}
                      onClick={() => apri(item)}
                    >
                      <span className={s.voceTesto}>
                        <span className={s.voceTitolo}>
                          {item.title || t('admin.senzaTitolo')}
                        </span>
                        <span className={s.voceMeta}>
                          {/* createdAt e' null per un istante dopo la
                              creazione: serverTimestamp non e' ancora
                              tornato dal server. */}
                          {data || t('admin.inPubblicazione')}
                          {' · '}
                          {item.authorName || t('admin.autoreSconosciuto')}
                        </span>
                      </span>
                      <span className={item.published ? s.badgePublished : s.badgeDraft}>
                        {item.published ? t('admin.pubblicata') : t('admin.bozza')}
                      </span>
                      <Icona nome="matita" size={18} className={s.matita} />
                      <span className="sr-only">{t('admin.modifica')}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
