import { useEffect, useMemo, useState } from 'react'

import { eventiRecenti } from '../config/eventi.js'
import { incontriDalCodice } from '../config/prossimi.js'
import gallerie from '../data/gallerie.json'
import { getGallerie, getMedia, listenMeetups } from './db.js'
import { isFirebaseConfigured } from './firebase.js'

/**
 * Le serate gia' fatte, come le vede chi visita il sito.
 *
 * Le usano in due: la home ne mostra le ultime tre, la pagina Eventi tutte.
 * Stanno qui perche' le due liste devono dire la stessa cosa: scritte due
 * volte, prima o poi una conta una serata che l'altra non vede.
 *
 * DUE FONTI, E SERVONO TUTTE E DUE
 *
 * I RESOCONTI stanno in config/eventi.js: le serate con una pagina loro, il
 * racconto e le foto nel repo. Arrivano col bundle, quindi la lista c'e'
 * anche se Firestore non risponde.
 *
 * Gli INCONTRI stanno su Firestore e li aggiungono gli admin dal pannello.
 * Non tutti diventano un resoconto, quindi le due liste si uniscono e si
 * ordinano per data. Il legame e' `meetupId`: un incontro che ha gia' il suo
 * resoconto non compare due volte, e vince il resoconto, che e' la versione
 * controllata (su Firestore la prima serata si chiama ancora "YET - Contact
 * Vol.1", con un refuso).
 *
 * Una serata senza resoconto non ha una pagina: chi la disegna non ci mette
 * un link, e non promette foto "in arrivo" che non avrebbero dove arrivare.
 *
 * @param {object[]} passati   gli incontri gia' fatti, da listenMeetups.
 * @param {object[]} resoconti di solito quelli del config; si passano a mano
 *                             solo per provare la funzione.
 */
export function unisciSerate(passati = [], resoconti = eventiRecenti()) {
  const giaRaccontati = new Set(resoconti.map((e) => e.meetupId).filter(Boolean))

  const daResoconto = resoconti.map((e) => {
    const galleria = gallerie[e.slug] ?? null
    return {
      chiave: e.slug,
      slug: e.slug,
      meetupId: e.meetupId ?? null,
      titolo: e.titolo,
      citta: e.citta ?? '',
      luogo: e.luogo ?? '',
      indirizzo: e.indirizzo ?? '',
      quando: e.data ? new Date(e.data) : null,
      segnaposto: e.citta || e.titolo,
      testo: e.racconto?.[0] ?? '',
      fotoNeiFile: galleria?.scatti.length ?? 0,
      copertinaFile: galleria?.scatti.find((x) => x.base === galleria.copertina) ?? null,
    }
  })

  const daIncontro = passati
    .filter((m) => !giaRaccontati.has(m.id))
    .map((m) => ({
      chiave: `incontro:${m.id}`,
      slug: null,
      meetupId: m.id,
      titolo: String(m.title ?? '').trim(),
      citta: '',
      luogo: m.place ?? '',
      indirizzo: '',
      quando: m._quando ?? null,
      /* La citta' di un incontro non la sappiamo: al posto della foto va
         l'ultimo pezzo del posto ("Talent Garden, Milano" -> "Milano"). */
      segnaposto: String(m.place ?? '').split(',').pop().trim() || String(m.title ?? '').trim(),
      testo: String(m.body ?? '').trim(),
      fotoNeiFile: 0,
      copertinaFile: null,
    }))
    .filter((m) => m.titolo)

  return [...daResoconto, ...daIncontro].sort(
    (a, b) => (b.quando?.getTime() ?? 0) - (a.quando?.getTime() ?? 0),
  )
}

/**
 * I prossimi incontri: quelli del pannello e quelli scritti in
 * config/prossimi.js, dal piu' vicino.
 *
 * Uno del codice si fa da parte quando nel pannello c'e' lo stesso incontro:
 * stesso giorno, e la sua citta' nominata nel titolo o nel posto. Il giorno
 * da solo non basta, perche' due serate in due citta' possono cadere insieme.
 * Vince il pannello perche' e' quello che gli admin possono correggere.
 *
 * @param {object[]} dalPannello i prossimi da listenMeetups.
 * @param {object[]} dalCodice   di solito quelli del config; si passano a
 *                               mano solo per provare la funzione.
 */
export function unisciProssimi(dalPannello = [], dalCodice = incontriDalCodice()) {
  const giorno = (m) => m._quando?.toDateString() ?? null
  const stessoIncontro = (codice, pannello) => {
    if (!codice.citta || giorno(codice) !== giorno(pannello)) return false
    const scritto = `${pannello.title ?? ''} ${pannello.place ?? ''}`.toLocaleLowerCase('it')
    return scritto.includes(codice.citta.toLocaleLowerCase('it'))
  }

  const restano = dalCodice.filter((c) => !dalPannello.some((p) => stessoIncontro(c, p)))
  if (restano.length === 0) return dalPannello
  return [...dalPannello, ...restano].sort(
    (a, b) => (a._quando?.getTime() ?? 0) - (b._quando?.getTime() ?? 0),
  )
}

/**
 * Gli incontri del pannello, in ascolto: i prossimi (dal piu' vicino) e
 * quelli gia' fatti (dall'ultimo). Ai prossimi si aggiungono quelli scritti
 * in config/prossimi.js, che ci sono anche quando Firestore non risponde.
 *
 * `stato` serve a chi deve distinguere "non ce ne sono" da "non lo so
 * ancora": la pagina Eventi, che al posto del prossimo incontro mostra una
 * sagoma finche' la lettura non e' finita. Se la lettura non riesce le liste
 * del pannello restano vuote e restano i resoconti nei file.
 *
 * @returns {{ stato: 'caricamento' | 'pronto' | 'errore' | 'spento', prossimi: object[], passati: object[] }}
 */
export function useIncontri() {
  const incontri = useIncontriDelPannello()
  const prossimi = useMemo(() => unisciProssimi(incontri.prossimi), [incontri.prossimi])
  return { ...incontri, prossimi }
}

function useIncontriDelPannello() {
  const [incontri, setIncontri] = useState({
    stato: isFirebaseConfigured ? 'caricamento' : 'spento',
    prossimi: [],
    passati: [],
  })

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    const stop = listenMeetups(
      { onlyPublished: true },
      (d) => vivo && setIncontri({ stato: 'pronto', prossimi: d.prossimi ?? [], passati: d.passati ?? [] }),
      (e) => {
        console.warn('[YET] Non riesco a leggere gli incontri.', e)
        if (vivo) setIncontri((prima) => ({ ...prima, stato: 'errore' }))
      },
    )
    return () => {
      vivo = false
      stop?.()
    }
  }, [])

  return incontri
}

/**
 * Le gallerie caricate dal pannello, per id dell'incontro: quante foto ha
 * ogni serata e la prima, che fa da copertina.
 *
 * Due tempi: i conti arrivano con la prima lettura, le copertine con la
 * seconda, che scarica le immagini vere da /media. Se qualcosa non arriva
 * restano le foto nei file, e nessuno se ne accorge.
 *
 * @returns {{ [meetupId: string]: { quante: number, copertina: { dataUrl: string, alt: string } | null } }}
 */
export function useGallerieCaricate() {
  const [perIncontro, setPerIncontro] = useState({})

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true

    getGallerie()
      .then(async (g) => {
        if (!vivo) return
        const voci = Object.entries(g).filter(([, x]) => x.foto.length > 0)
        if (voci.length === 0) return

        const senzaCopertina = (x) => ({ quante: x.foto.length, copertina: null })
        setPerIncontro(Object.fromEntries(voci.map(([id, x]) => [id, senzaCopertina(x)])))

        const media = await getMedia(voci.map(([, x]) => x.foto[0]))
        if (!vivo) return

        const out = {}
        for (const [id, x] of voci) {
          const dato = media[x.foto[0]]
          out[id] = dato?.dataUrl
            ? { quante: x.foto.length, copertina: { dataUrl: dato.dataUrl, alt: x.alt[0] ?? '' } }
            : senzaCopertina(x)
        }
        setPerIncontro(out)
      })
      .catch(() => {
        /* In silenzio: restano le foto nei file. */
      })

    return () => {
      vivo = false
    }
  }, [])

  return perIncontro
}
