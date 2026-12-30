import { useEffect, useState } from 'react'

import Apertura from '../components/Apertura.jsx'
import Cantiere from '../components/Cantiere.jsx'
import FasciaCitta from '../components/FasciaCitta.jsx'
import Ospiti from '../components/Ospiti.jsx'
import Persone from '../components/Persone.jsx'
import ToccaATe from '../components/ToccaATe.jsx'
import Volumi from '../components/Volumi.jsx'
import { EVENTI } from '../config/eventi.js'
import { contaMembriEProfili, listUsers } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { ricordaProfili } from '../lib/letture.js'

/* =========================================================================
   La home.

   YET vuol dire "ancora", e la pagina e' una frase sola detta in sei modi:

     Apertura      una cosa che qualcuno non aveva ancora fatto, cancellata
     Cantiere      cosa si costruisce qui dentro
     Volumi        le serate, numerate; la prossima non ha ancora una data
     Persone       qualche faccia vera
     Citta'        da dove vengono, e dove non siamo ancora stati
     Tocca a te    la frase di chi legge, e come si entra

   QUELLO CHE NON ARRIVA NON SI VEDE. Se Firestore non risponde la pagina
   perde le facce e le citta', ma resta in piedi con quello che sta nel
   codice: la frase, i progetti, i volumi, gli ospiti. Nessun messaggio
   d'errore in mezzo a una vetrina.

   OGNI PEZZO LEGGE IL SUO quando sta per entrare nello schermo (vedi
   lib/letture.js). Qui si leggono solo le due cose che servono a piu' di uno.
   ========================================================================= */

/* Quanti profili si leggono: quattro per le schede, e qualcuno di scorta per
   chi non ha ancora la foto, che sta dentro i documenti e pesa. */
const PROFILI_DA_LEGGERE = 12
const SCHEDE = 4

/* Gli ospiti se dal pannello non e' stato salvato un elenco: i posti delle
   serate e chi e' salito a parlare, in ordine alfabetico. */
const OSPITI_DAI_RESOCONTI = [
  ...new Set(EVENTI.flatMap((e) => [e.luogo, ...(e.ospiti ?? [])]).filter(Boolean)),
].sort((a, b) => a.localeCompare(b, 'it'))

export default function Home() {
  const { membri, profili, iscritti } = useConti()
  const conFoto = useProfiliConFoto()

  return (
    <>
      <Apertura />

      <Cantiere />

      <Volumi />

      <Persone persone={conFoto.slice(0, SCHEDE)} profili={profili} />

      <FasciaCitta persone={membri} />

      <ToccaATe iscritti={iscritti} />

      <Ospiti predefiniti={OSPITI_DAI_RESOCONTI} />
    </>
  )
}

/** Quante persone ci sono, quanti profili, quanti iscritti. Null finche' non
    si sa. */
function useConti() {
  const [conti, setConti] = useState({ membri: null, profili: null, iscritti: null })

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    contaMembriEProfili()
      .then((c) => vivo && setConti(c))
      .catch((e) => console.warn('[YET] Non riesco a contare i membri.', e))
    return () => {
      vivo = false
    }
  }, [])

  return conti
}

/** Qualche profilo approvato, solo fra quelli con la foto. */
function useProfiliConFoto() {
  const [profili, setProfili] = useState([])

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true
    listUsers({ massimo: PROFILI_DA_LEGGERE })
      .then((elenco) => {
        if (!vivo) return
        ricordaProfili(elenco)
        setProfili(elenco.filter((p) => String(p.photoURL ?? '').trim() !== ''))
      })
      .catch((e) => console.warn('[YET] Non riesco a leggere i profili per la home.', e))
    return () => {
      vivo = false
    }
  }, [])

  return profili
}
