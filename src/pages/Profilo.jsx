import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import Avatar from '../components/Avatar.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Icona from '../components/Icona.jsx'
import { useAuth } from '../lib/auth.jsx'
import { indirizzoIntero } from '../lib/base.js'
import { conProfiliDelCodice } from '../config/profili.js'
import { cittaInLingua, etichettaRuolo } from '../lib/citta.js'
import { formatDate, getMemberProfile } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { messaggioErrore, useI18n } from '../lib/i18n.jsx'
import { leggiMembri, leggiProfilo, profiloInMemoria } from '../lib/letture.js'
import { findMemberByKey, memberLinks, memberName, memberPath } from '../lib/members.jsx'
import { condividi } from '../lib/share.js'

import s from './Profilo.module.css'

/**
 * La pagina di un singolo membro: /vetrina/federicofassio. Come la tavola
 * "Profilo" in Figma: la foto a sinistra e la persona a destra sul computer,
 * una sotto l'altra sul telefono. Sotto, la presentazione come una scheda,
 * con le etichette in prima persona ("Chi sono", "Cosa cerco") a sinistra e
 * il testo a destra.
 *
 * Il pezzo nell'indirizzo puo' essere lo SLUG (il nome ridotto a lettere e
 * numeri) oppure il vecchio UID. Si prova prima la strada diretta, poi quella
 * lenta, e l'ordine conta:
 *
 *  - se sembra un uid, una singola lettura del documento basta;
 *  - altrimenti si cerca il nome nell'elenco dei membri, e poi si legge quel
 *    profilo. L'elenco e' quello leggero, senza foto: con i profili interi
 *    ogni link condiviso scaricava 1,7 MB per mostrare una persona sola.
 *    Un campo `slug` nel database eviterebbe l'elenco, ma Firestore non sa
 *    imporre l'unicita' di un campo fra documenti: servirebbero una seconda
 *    collection di prenotazione e una migrazione.
 *
 * CHI ARRIVA DA UNA SCHEDA non aspetta ne' l'una ne' l'altra: il profilo e'
 * lo stesso che ha appena visto (lib/letture.js), quindi la pagina c'e'
 * subito, e si rilegge solo quel documento per vedere se nel frattempo e'
 * cambiato.
 *
 * NON e' una pagina protetta, e non deve esserlo: la vetrina e' pubblica. La
 * riservatezza sta a monte, nelle regole del database, che concedono la
 * lettura ai soli profili approvati (piu' il proprietario e gli admin). Se un
 * profilo non e' leggibile, getMemberProfile torna null e qui si vede "questo
 * profilo non c'e'": e' la risposta giusta anche quando il profilo esiste ma
 * e' in attesa, perche' il contrario direbbe a chiunque che una certa persona
 * si e' iscritta.
 *
 * NIENTE TELEFONO NE' EMAIL, nemmeno se un domani finissero nel documento:
 * solo i link che la persona ha scelto di mettere (vedi memberLinks).
 */

/* I tre campi del profilo esteso, dopo "Chi sono". In un array e non tre
   blocchi copiati: l'ordine e' una decisione di contenuto e si legge in un
   punto solo. `chiave` e' il nome del campo sul documento E il pezzo finale
   della chiave di traduzione (`profilo.project`). */
const SEZIONI = ['project', 'looking', 'skills']

/* Il segno accanto a ogni link: i loghi pieni di LinkedIn e Instagram (gli
   stessi del piede della pagina), una maglia di catena per il sito. */
const ICONA_DEL_LINK = { linkedin: 'linkedin', instagram: 'instagram', other: 'link' }

function testo(valore) {
  return typeof valore === 'string' ? valore.trim() : ''
}

/**
 * Da quel che c'e' nell'indirizzo al profilo.
 *
 * Un uid di Firebase e' lungo 20 caratteri o piu' e mescola maiuscole e
 * minuscole; uno slug e' tutto minuscolo. Non e' una distinzione perfetta, ed
 * e' per questo che quando la lettura diretta non trova niente si ricade
 * comunque sulla ricerca per nome, invece di dire "non esiste".
 */
async function risolviMembro(chiave, inMano) {
  /* Chi sta in config/profili.js non ha un documento da rileggere. */
  if (inMano) return inMano.dalCodice ? inMano : getMemberProfile(inMano.uid)

  const sembraUid = /[A-Z]/.test(chiave) && chiave.length >= 16

  if (sembraUid) {
    const diretto = await getMemberProfile(chiave)
    if (diretto) return diretto
  }

  /* Nell'elenco ci sono anche i profili di config/profili.js, che in vetrina
     compaiono: senza, il loro nome porterebbe a "questo profilo non c'e'". Se
     Firestore non risponde quelle pagine si vedono lo stesso, perche' stanno
     nel codice. */
  let membri
  try {
    membri = await leggiMembri()
  } catch (errore) {
    const dalCodice = findMemberByKey(conProfiliDelCodice([]), chiave)
    if (dalCodice) return dalCodice
    throw errore
  }
  const trovato = findMemberByKey(membri, chiave)
  if (trovato) return trovato.dalCodice ? trovato : leggiProfilo(trovato.uid)

  // Ultimo tentativo: poteva essere un uid tutto minuscolo.
  return sembraUid ? null : getMemberProfile(chiave)
}

/* --------------------------------------------------------------------------
   Il ritorno alla vetrina e gli stati senza profilo
-------------------------------------------------------------------------- */

/* Il ritorno sta in cima e non in fondo: chi apre un profilo per sbaglio non
   deve scorrere tutta la pagina per uscirne. */
function Indietro() {
  const { t } = useI18n()
  return (
    <Link className={s.indietro} to="/vetrina">
      <Icona nome="freccia-sx" size={18} />
      {t('profilo.vetrina')}
    </Link>
  )
}

/* Una pagina con un titolo, due righe e la strada per tornare: profilo che
   non c'e', o Firebase non configurato. */
function Avviso({ titolo, children }) {
  const { t } = useI18n()
  return (
    <section className={`${s.pagina} container`}>
      <Indietro />
      <div className={s.avviso}>
        <h1 className={s.avvisoTitolo}>{titolo}</h1>
        <p className={s.avvisoTesto}>{children}</p>
        <Link className={s.avvisoAzione} to="/vetrina">
          {t('profilo.tornaVetrina')}
        </Link>
      </div>
    </section>
  )
}

/* La sagoma della pagina mentre arriva il profilo: la foto e le righe al
   loro posto, cosi' all'arrivo dei dati niente salta. */
function Caricamento() {
  const { t } = useI18n()
  return (
    <section className={`${s.pagina} container`}>
      <Indietro />
      <div className={s.profilo} aria-hidden="true">
        <div className={`${s.foto} ${s.sagoma}`} />
        <div className={s.colonna}>
          <div className={s.chi}>
            <span className={`${s.sagoma} ${s.sagomaNome}`} />
            <span className={`${s.sagoma} ${s.sagomaRiga}`} />
          </div>
          <div className={s.voce}>
            <span className={`${s.sagoma} ${s.sagomaRiga}`} />
            <span className={`${s.sagoma} ${s.sagomaTesto}`} />
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {t('profilo.caricamento')}
      </p>
    </section>
  )
}

/* --------------------------------------------------------------------------
   La pagina
-------------------------------------------------------------------------- */

export default function Profilo() {
  const { uid: chiave } = useParams()
  const { user } = useAuth()
  const { lang, t } = useI18n()

  const configured = isFirebaseConfigured !== false
  /* Nel primo disegno, e non in un effetto: la foto che arriva dalla scheda
     cerca il suo posto appena la pagina cambia. */
  const [membro, setMembro] = useState(() => (configured ? profiloInMemoria(chiave) : null))
  const [stato, setStato] = useState(() =>
    configured ? (membro ? 'ok' : 'loading') : 'unconfigured',
  )
  const [errore, setErrore] = useState(null)
  const [esitoCondivisione, setEsitoCondivisione] = useState(null)
  /* Il contatore dei tentativi: cambiarlo rifa' l'effetto di caricamento.
     Serve perche' l'errore piu' probabile su questa pagina e' un blocco del
     browser verso i domini di Google, e in quel caso "Torna alla vetrina"
     porta su una pagina che fallira' allo stesso modo: l'unica cosa utile da
     offrire e' riprovare dopo aver toccato l'impostazione. */
  const [tentativo, setTentativo] = useState(0)

  /* `chiave` nelle dipendenze: passando da un profilo all'altro senza
     ricaricare la pagina non deve restare a schermo il membro precedente. */
  useEffect(() => {
    if (!configured) {
      setStato('unconfigured')
      return undefined
    }

    /* La guardia sullo smontaggio: la risposta puo' arrivare dopo che
       l'utente e' gia' andato altrove. */
    let vivo = true
    const inMano = profiloInMemoria(chiave)
    setStato(inMano ? 'ok' : 'loading')
    setErrore(null)
    setMembro(inMano)

    risolviMembro(chiave, inMano)
      .then((dati) => {
        if (!vivo) return
        setMembro(dati)
        setStato(dati ? 'ok' : 'missing')
      })
      .catch((err) => {
        /* Con il profilo gia' a schermo una rilettura che non riesce non e'
           una notizia. */
        if (!vivo || inMano) return
        setErrore(err)
        setStato('error')
      })

    return () => {
      vivo = false
    }
  }, [chiave, configured, tentativo])

  const riprova = useCallback(() => setTentativo((n) => n + 1), [])

  /* Il titolo della scheda del browser. Il guscio generato dal build lo porta
     gia' giusto per chi apre il link da fuori, ma non per chi arriva dalla
     vetrina cliccando (la pagina non si ricarica) ne' per chi e' stato
     approvato dopo l'ultima pubblicazione. E' anche il nome che finisce nel
     segnalibro e nella cronologia. */
  useEffect(() => {
    if (stato !== 'ok' || !membro) return undefined
    const precedente = document.title
    document.title = `${memberName(membro)} · YET`
    return () => {
      document.title = precedente
    }
  }, [stato, membro])

  if (stato === 'unconfigured') {
    return <Avviso titolo={t('profilo.spentoTitolo')}>{t('profilo.spentoTesto')}</Avviso>
  }

  if (stato === 'missing') {
    return <Avviso titolo={t('profilo.nonTrovatoTitolo')}>{t('profilo.nonTrovatoTesto')}</Avviso>
  }

  if (stato === 'loading') return <Caricamento />

  if (stato === 'error') {
    return (
      <section className={`${s.pagina} container`}>
        <Indietro />
        <div className={s.avviso}>
          {/* messaggioErrore e non errore.message: gli errori che nascono
              dentro lib/ portano con se' la CHIAVE della frase da mostrare
              (vedi esigiRisposta in lib/db.js), e il `message` grezzo e'
              scritto per chi programma. */}
          <ErrorState
            titolo="h1"
            title={t('profilo.erroreTitolo')}
            message={messaggioErrore(t, errore, 'profilo.erroreTesto')}
            onRetry={riprova}
          />
        </div>
      </section>
    )
  }

  const nome = memberName(membro, t('vetrina.nomeRipiego'))
  const links = memberLinks(membro)
  const bio = testo(membro.bio)
  const sezioni = SEZIONI.map((campo) => ({ campo, valore: testo(membro[campo]) })).filter(
    (sez) => sez.valore,
  )
  const sonoIo = Boolean(user && user.uid === membro.uid)
  const inAttesa = membro.status !== 'approved'
  const ruolo = etichettaRuolo(membro, t)
  const dove = cittaInLingua(testo(membro.location), lang)

  /* "Roma · Nel club dal 13 settembre 2026". La data c'e' solo se c'e':
     createdAt torna dal server un istante dopo la creazione del profilo, e
     "nel club dal" senza data non vuol dire niente. */
  const meta = [
    dove,
    membro.createdAt ? t('profilo.nelClubDal', { data: formatDate(membro.createdAt, lang) }) : '',
  ]
    .filter(Boolean)
    .join(' · ')

  /* Si condivide sempre l'indirizzo CON IL NOME, anche se questa pagina e'
     stata aperta con l'identificativo interno: chi riceve il link deve
     ricevere quello leggibile. */
  const indirizzo = indirizzoIntero(memberPath(membro))

  async function condividiProfilo() {
    /* condividi() va chiamata subito, senza await prima: il foglio di sistema
       si apre solo dentro il gesto dell'utente, e un'attesa in mezzo lo
       consuma. Vedi la nota in lib/share.js. */
    const esito = await condividi({
      url: indirizzo,
      titolo: `${nome} · YET`,
      testo: t('profilo.condivisioneTesto', { nome }),
    })

    /* Chi annulla ha scelto: non gli si dice niente. */
    if (esito === 'annullato' || esito === 'condiviso') return setEsitoCondivisione(null)

    setEsitoCondivisione(esito)
    window.setTimeout(() => setEsitoCondivisione((e) => (e === esito ? null : e)), 4000)
  }

  return (
    <section className={`${s.pagina} container`} aria-labelledby="profilo-nome">
      {/* Solo il proprietario e gli admin possono leggere un profilo non
          approvato (lo dicono le regole), quindi questo avviso lo vede
          soltanto chi ha senso che lo veda. */}
      {inAttesa && (
        <div className={s.attesa} role="note">
          <p className={s.attesaTitolo}>{t('profilo.attesaTitolo')}</p>
          <p className={s.attesaTesto}>{t('profilo.attesaTesto')}</p>
        </div>
      )}

      <Indietro />

      <div className={s.profilo}>
        <div className={s.foto}>
          <Avatar src={membro.photoURL} name={nome} fill subito />
        </div>

        <div className={s.colonna}>
          <header className={s.chi}>
            {(ruolo || sonoIo) && (
              <p className={s.etichette}>
                {ruolo && <span className={s.etichetta}>{ruolo}</span>}
                {sonoIo && (
                  /* Ambra mentre aspetta, come l'avviso qui sopra; coral
                     quando e' in vetrina, come la sua scheda la'. */
                  <span className={`${s.etichetta} ${inAttesa ? s.etichettaAttesa : s.etichettaTua}`}>
                    {t('vetrina.tuoProfilo')}
                  </span>
                )}
              </p>
            )}

            <h1 className={s.nome} id="profilo-nome">
              {nome}
            </h1>

            {meta && <p className={s.meta}>{meta}</p>}

            <div className={s.azioni}>
              {sonoIo && (
                <Link className={s.modifica} to="/join">
                  {t('profilo.modifica')}
                </Link>
              )}
              <button type="button" className={s.condividi} onClick={condividiProfilo}>
                <Icona nome="condividi" size={18} />
                {t('profilo.condividi')}
              </button>
            </div>

            {/* L'esito sotto al bottone e non in un avviso che sparisce da
                solo e basta: `role="status"` lo annuncia senza rubare il
                fuoco. */}
            {esitoCondivisione && (
              <p className={s.esito} role="status">
                {t(`profilo.condivisione.${esitoCondivisione}`)}
              </p>
            )}
          </header>

          <div className={s.voce}>
            <h2 className={s.voceTitolo}>{t('profilo.chiSono')}</h2>
            {bio ? (
              /* pre-line: i ritorni a capo che la persona ha scritto sono
                 parte di come si e' presentata. */
              <p className={`${s.voceTesto} ${s.voceTestoGrande}`}>{bio}</p>
            ) : (
              <p className={`${s.voceTesto} ${s.voceVuota}`}>
                {t('profilo.presentazioneVuota', { nome })}
              </p>
            )}
          </div>

          {sezioni.map(({ campo, valore }) => (
            <div className={s.voce} key={campo}>
              <h2 className={s.voceTitolo}>{t(`profilo.${campo}`)}</h2>
              <p className={s.voceTesto}>{valore}</p>
            </div>
          ))}

          {links.length > 0 && (
            <div className={s.voce}>
              <h2 className={s.voceTitolo}>{t('profilo.doveTrovarmi')}</h2>
              <ul className={s.link}>
                {links.map((link) => (
                  <li key={link.key}>
                    <a
                      className={s.linkVoce}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('social.aria', { social: t(link.chiaveEtichetta), nome })}
                    >
                      <Icona nome={ICONA_DEL_LINK[link.key] ?? 'link'} size={18} />
                      {t(link.chiaveEtichetta)}
                      <Icona nome="freccia-esterna" size={14} className={s.linkFuori} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
