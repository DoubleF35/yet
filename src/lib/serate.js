import { useEffect, useMemo, useState } from 'react'

import { incontriDalCodice } from '../config/prossimi.js'
import { getGallerie, getMedia, listenMeetups } from './db.js'
import { isFirebaseConfigured } from './firebase.js'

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
 * Null finche' i conti non arrivano: "questa serata non ha foto" e "non lo so
 * ancora" sono due cose diverse, e chi disegna la scheda deve poterle dire.
 *
 * @returns {{ [meetupId: string]: { quante: number, copertina: { dataUrl: string, alt: string } | null } } | null}
 */
export function useGallerieCaricate() {
  const [perIncontro, setPerIncontro] = useState(isFirebaseConfigured ? null : {})

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true

    getGallerie()
      .then(async (g) => {
        if (!vivo) return
        const voci = Object.entries(g).filter(([, x]) => x.foto.length > 0)
        const senzaCopertina = (x) => ({ quante: x.foto.length, copertina: null })
        setPerIncontro(Object.fromEntries(voci.map(([id, x]) => [id, senzaCopertina(x)])))
        if (voci.length === 0) return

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
