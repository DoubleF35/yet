import { useMemo } from 'react'

import { prossimoVolume, volumiFatti } from '../config/volumi.js'
import gallerie from '../data/gallerie.json'
import { useGallerieCaricate, useIncontri } from './serate.js'

/**
 * I Volumi come li mostra il sito: quelli gia' fatti con la loro foto, dal
 * numero piu' alto, e il prossimo.
 *
 * I numeri e i nomi li decide config/volumi.js; qui si aggiunge quello che
 * arriva da Firestore, cioe' gli incontri nuovi e le foto caricate dal
 * pannello. Se Firestore non risponde restano i volumi scritti nel codice.
 *
 * `foto` e' `{ dataUrl, alt }` per una foto caricata dal pannello, `{ slug,
 * scatto }` per una del repo, oppure null. `quanteFoto` le conta tutte e due,
 * ed e' null finche' il pannello non ha risposto: solo zero vuol dire che di
 * quella serata le foto non ci sono.
 */
export function useVolumi() {
  const { stato, prossimi, passati } = useIncontri()
  const caricate = useGallerieCaricate()

  const fatti = useMemo(
    () =>
      volumiFatti(passati).map((v) => ({
        ...v,
        foto: fotoDi(v, caricate),
        quanteFoto: quanteFotoDi(v, caricate, stato),
      })),
    [passati, caricate, stato],
  )
  const prossimo = useMemo(() => prossimoVolume(fatti, prossimi), [fatti, prossimi])

  return { stato, fatti, prossimo, prossimi }
}

/* Quella caricata dal pannello vince, come nel resto del sito: l'ha scelta
   qualcuno dopo. */
function fotoDi(volume, caricate) {
  const caricata = volume.meetupId ? caricate?.[volume.meetupId]?.copertina : null
  if (caricata) return caricata

  const galleria = volume.slug ? gallerie[volume.slug] : null
  const scatto = galleria?.scatti.find((x) => x.base === galleria.copertina) ?? null
  return scatto ? { slug: volume.slug, scatto } : null
}

function quanteFotoDi(volume, caricate, stato) {
  const nelRepo = volume.slug ? (gallerie[volume.slug]?.scatti.length ?? 0) : 0
  /* Senza il suo incontro non puo' avere foto caricate, ma che un incontro non
     ce l'abbia si sa solo a calendario letto. */
  const saputo = volume.meetupId ? caricate !== null : stato === 'pronto' || stato === 'spento'
  if (!saputo) return nelRepo || null
  return nelRepo + (volume.meetupId ? (caricate[volume.meetupId]?.quante ?? 0) : 0)
}

/**
 * Una data come sta sotto un Volume: "12.12.26 · 16:30".
 *
 * L'ora e' sempre quella italiana, dovunque sia chi guarda: e' l'ora in cui
 * bisogna essere la'.
 */
export function dataDelVolume(quando, conOra = true) {
  if (!(quando instanceof Date) || Number.isNaN(quando.getTime())) return ''
  const p = Object.fromEntries(FORMATO.formatToParts(quando).map((x) => [x.type, x.value]))
  const giorno = `${p.day}.${p.month}.${p.year}`
  return conOra ? `${giorno} · ${p.hour}:${p.minute}` : giorno
}

const FORMATO = new Intl.DateTimeFormat('it-IT', {
  timeZone: 'Europe/Rome',
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/**
 * I numeri della riga sotto il titolo: quante serate, in quanti mesi, in
 * quante citta'. I mesi sono quelli del calendario, dal primo all'ultimo
 * volume compresi: da settembre a dicembre fa quattro.
 */
export function contoDeiVolumi(fatti) {
  const date = fatti.map((v) => v.quando).filter(Boolean)
  if (date.length === 0) return { serate: 0, mesi: 0, citta: 0 }
  const prima = new Date(Math.min(...date))
  const ultima = new Date(Math.max(...date))
  return {
    serate: fatti.length,
    mesi:
      (ultima.getFullYear() - prima.getFullYear()) * 12 +
      (ultima.getMonth() - prima.getMonth()) +
      1,
    citta: new Set(fatti.map((v) => v.citta).filter(Boolean)).size,
  }
}
