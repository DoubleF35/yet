import { useEffect, useMemo, useRef, useState } from 'react'

import { conProfiliDelCodice } from '../config/profili.js'
import { getMemberProfile, listLuoghiMembri } from './db.js'
import { isFirebaseConfigured } from './firebase.js'
import { memberSlug, primoFraOmonimi } from './slug.js'

/**
 * Le letture che servono in piu' posti: chi sono i membri e un profilo alla
 * volta.
 *
 * PERCHE' UNA MEMORIA. Il Cantiere, la fascia delle citta', le pagine di una
 * citta' chiedono tutte le stesse persone. Senza, passare dalla home al
 * Cantiere le leggerebbe due volte, e un profilo ha la foto dentro.
 *
 * DUE PESI DIVERSI. L'elenco (nome e citta', senza foto) pesa pochi kilobyte
 * per tutti. Un profilo intero ne pesa una ventina, quasi tutti di foto: si
 * leggono uno per uno e solo quelli che si vedono.
 *
 * Una lettura fallita non si ricorda: la volta dopo si riprova. L'elenco si
 * rilegge dopo cinque minuti, cosi' una scheda lasciata aperta non mostra
 * persone che nel frattempo sono uscite.
 */
const SCADE = 5 * 60 * 1000

let elenco = null
const profili = new Map()

/** Tutti i membri approvati, con nome, citta' e data d'iscrizione. */
export function leggiMembri() {
  if (elenco && Date.now() - elenco.quando < SCADE) return elenco.promessa
  const voce = { quando: Date.now(), promessa: null, valore: null }
  voce.promessa = listLuoghiMembri()
    .then(conProfiliDelCodice)
    .then((membri) => {
      voce.valore = membri
      /* Chi sta in config/profili.js e' gia' tutto qui: chiederlo a Firestore
         darebbe un errore, perche' un documento non ce l'ha. */
      ricordaProfili(membri.filter((m) => m.dalCodice))
      return membri
    })
  elenco = voce
  voce.promessa.catch(() => {
    if (elenco === voce) elenco = null
  })
  return voce.promessa
}

/* I membri gia' in mano, se ci sono e sono freschi. Chi arriva da un'altra
   pagina del sito li ha nel primo disegno: il titolo c'e' subito, e la
   transizione ha dove posarsi. */
function membriInMemoria() {
  return elenco?.valore && Date.now() - elenco.quando < SCADE ? elenco.valore : null
}

/** Un profilo intero, per uid. Null se non c'e' o non e' approvato. */
export function leggiProfilo(uid) {
  let voce = profili.get(uid)
  if (!voce) {
    voce = { promessa: null, valore: undefined }
    voce.promessa = getMemberProfile(uid).then((p) => {
      voce.valore = p
      return p
    })
    profili.set(uid, voce)
    voce.promessa.catch(() => profili.delete(uid))
  }
  return voce.promessa
}

/**
 * Mette da parte un profilo gia' letto da un'altra parte (la vetrina, la
 * home), cosi' la sua pagina si apre senza un attimo di vuoto.
 */
export function ricordaProfili(elencoProfili = []) {
  for (const p of elencoProfili) {
    if (p?.uid && !profili.has(p.uid)) {
      profili.set(p.uid, { promessa: Promise.resolve(p), valore: p })
    }
  }
}

/** Il profilo che risponde a questo indirizzo (un nome o un uid), se l'abbiamo
    gia' in mano. Fra omonimi vale la regola di slug.js, come dappertutto. */
export function profiloInMemoria(chiave) {
  const diretto = profili.get(chiave)?.valore
  if (diretto) return diretto
  const cercato = memberSlug(chiave)
  if (!cercato) return null
  const trovati = [...profili.values()]
    .map((voce) => voce.valore)
    .filter((p) => p && memberSlug(p.displayName) === cercato)
  return primoFraOmonimi(trovati) ?? null
}

/**
 * Tutti i membri approvati, con nome e citta' e senza foto.
 *
 * @param {boolean} attivo finche' e' falso non si legge niente.
 * @returns {{ membri: object[]|null, errore: boolean }} `membri` e' null
 *   finche' non arrivano, e resta null se la lettura non riesce.
 */
export function useMembri(attivo = true) {
  const [stato, setStato] = useState(() => ({
    membri: membriInMemoria(),
    errore: !isFirebaseConfigured,
  }))
  const letti = stato.membri !== null

  useEffect(() => {
    if (!attivo || letti || !isFirebaseConfigured) return undefined
    let vivo = true
    leggiMembri()
      .then((membri) => vivo && setStato({ membri, errore: false }))
      .catch((e) => {
        console.warn('[YET] Non riesco a leggere i membri.', e)
        if (vivo) setStato({ membri: null, errore: true })
      })
    return () => {
      vivo = false
    }
  }, [attivo, letti])

  return stato
}

/**
 * I profili interi di qualche persona, per uid.
 *
 * @returns {Map<string, object|null>} chi e' gia' arrivato. Null vuol dire
 *   che quel profilo non c'e' piu' (o non e' approvato); chi manca dalla
 *   mappa non e' ancora arrivato, o non si e' riusciti a leggerlo.
 */
export function useProfili(uids, attivo = true) {
  const chiave = uids.join(' ')
  const [letti, setLetti] = useState(() => giaPronti(uids))

  useEffect(() => {
    const cercati = chiave ? chiave.split(' ') : []
    if (!attivo || cercati.length === 0 || !isFirebaseConfigured) return undefined
    let vivo = true
    /* Tutti insieme e non uno per volta: sette facce che compaiono in sette
       momenti diversi fanno ballare la fila. */
    Promise.allSettled(cercati.map(leggiProfilo)).then((esiti) => {
      if (!vivo) return
      const nuovi = new Map()
      esiti.forEach((esito, i) => {
        if (esito.status === 'fulfilled') nuovi.set(cercati[i], esito.value)
      })
      setLetti(nuovi)
    })
    return () => {
      vivo = false
    }
  }, [chiave, attivo])

  return letti
}

function giaPronti(uids) {
  const pronti = new Map()
  for (const uid of uids) {
    const voce = profili.get(uid)
    if (voce?.valore !== undefined) pronti.set(uid, voce.valore)
  }
  return pronti
}

/**
 * Vero da quando un blocco sta per entrare nello schermo, e poi per sempre:
 * si legge quello che serve quando serve, e una volta sola.
 *
 * @returns {[React.RefObject, boolean]}
 */
export function useVicino(margine = '600px') {
  const ref = useRef(null)
  const [vicino, setVicino] = useState(() => typeof IntersectionObserver !== 'function')

  useEffect(() => {
    const el = ref.current
    if (vicino || !el) return undefined
    const occhio = new IntersectionObserver(
      ([voce]) => voce.isIntersecting && setVicino(true),
      { rootMargin: `${margine} 0px` },
    )
    occhio.observe(el)
    return () => occhio.disconnect()
  }, [vicino, margine])

  return [ref, vicino]
}

/** Il primo nome: "Luca Francesco Rollino" -> "Luca". */
export function primoNome(persona) {
  const nome = String(persona?.displayName ?? '').trim().split(/\s+/)[0] ?? ''
  /* "a-Leonardo" e simili: chi scrive un prefisso per finire in cima
     all'alfabeto si chiama lo stesso Leonardo. */
  const pulito = nome.replace(/^[a-z]-(?=\p{Lu})/u, '')
  return pulito.charAt(0).toLocaleUpperCase('it') + pulito.slice(1)
}

/** I nomi di piu' persone: "Federico", "Federico e Lorenzo", "A, B e C". */
export function useElencoNomi(lang) {
  return useMemo(() => {
    const formato = new Intl.ListFormat(lang === 'en' ? 'en-GB' : 'it-IT', { type: 'conjunction' })
    return (nomi) => formato.format(nomi)
  }, [lang])
}
