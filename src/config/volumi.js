import { EVENTI, eventoDiSlug } from './eventi.js'

/**
 * I VOLUMI: ogni incontro di YET ha un numero, come i numeri di una rivista.
 *
 *   Vol. 3     un format, la prima volta che si fa
 *   Vol. 3.1   lo stesso format in un'altra citta'
 *
 * Il numero e' gia' nei titoli che usate voi ("YET Vol. 4: Aperitivo di
 * Natale"): qui sta scritto una volta per incontro, cosi' il sito lo puo'
 * mettere davanti al nome invece che dentro.
 *
 * QUANDO SERVE TOCCARE QUESTO FILE. Quasi mai: un incontro creato dal
 * pannello, o un resoconto in config/eventi.js, prende il numero dal suo
 * titolo ("YET Vol. 5: ..."). Una voce qui serve in due casi:
 *
 *   - il numero nel titolo non c'e' o e' sbagliato (YET x Wave, "Contact
 *     Vol.1"). Se la serata ha un resoconto basta lo `slug`: il posto e la
 *     data li legge da la';
 *   - l'incontro nel pannello non e' mai stato creato, e una pagina sua non
 *     ce l'ha (Pescara, Genova).
 *
 * `formato` e' il nome corto, quello che sta bene sotto un numero grande.
 */
const VOLUMI = [
  { numero: '1', formato: 'YET Connect', slug: 'torino-connect-vol1' },
  { numero: '1.1', formato: 'YET Connect', slug: 'roma-connect-vol1-1' },

  /* Nel titolo il numero non c'era. E' il secondo per data, fra il primo e il
     terzo: se per voi non e' il Vol. 2, si cambia qui. */
  { numero: '2', formato: 'YET x Wave', slug: 'torino-yet-x-wave' },

  {
    numero: '3',
    formato: 'Debate Night',
    meetupId: 'cg6J9kq1IqgjCRffJUSq',
    citta: 'Torino',
    luogo: 'I3P',
    data: '2026-11-20T16:00:00+01:00',
  },
  {
    numero: '3.1',
    formato: 'Debate Night',
    citta: 'Pescara',
    data: '2026-12-11T16:30:00+01:00',
  },
  {
    numero: '3.2',
    formato: 'Debate Night',
    citta: 'Genova',
    data: '2026-12-17T16:30:00+01:00',
  },
  { numero: '4', formato: 'Aperitivo di Natale', slug: 'torino-aperitivo-natale' },
]

/** "YET Vol. 3.1: Debate Night Pescara" -> "3.1". Null se il numero non c'e'. */
export function numeroDalTitolo(titolo) {
  const trovato = /\bvol(?:ume|\.)?\s*(\d+(?:\.\d+)?)/i.exec(String(titolo ?? ''))
  return trovato ? trovato[1] : null
}

/** "YET Vol. 3.1: Debate Night Pescara" -> "Debate Night Pescara". */
export function formatoDalTitolo(titolo) {
  const intero = String(titolo ?? '').trim()
  const senza = intero
    .replace(/^yet\s*[-–:]?\s*vol(?:ume|\.)?\s*\d+(?:\.\d+)?\s*[-–:]?\s*/i, '')
    .replace(/\s*[-–:]?\s*vol(?:ume|\.)?\s*\d+(?:\.\d+)?\s*$/i, '')
    .trim()
  return senza || intero
}

/* 3.2 -> 3.002: il decimale e' un contatore, non una frazione. Con il numero
   letto com'e' scritto, il Vol. 3.10 finirebbe prima del 3.2. */
function posto(numero) {
  if (!numero) return null
  const [intero, decimale = '0'] = String(numero).split('.')
  return Number(intero) + Number(decimale) / 1000
}

/* I resoconti che qui sopra non sono nominati: il numero e il nome li dice il
   loro titolo. Cosi' chi aggiunge una serata scrive il resoconto e basta. */
const DAI_RESOCONTI = EVENTI.filter((e) => !VOLUMI.some((v) => v.slug === e.slug)).map((e) => ({
  numero: numeroDalTitolo(e.titolo),
  formato: formatoDalTitolo(e.titolo),
  slug: e.slug,
}))
const SCRITTI = [...VOLUMI, ...DAI_RESOCONTI]

function dalConfig(voce) {
  const resoconto = voce.slug ? eventoDiSlug(voce.slug) : null
  const data = resoconto?.data ?? voce.data
  return {
    chiave: `vol-${voce.numero ?? voce.slug}`,
    numero: voce.numero,
    formato: voce.formato,
    citta: resoconto?.citta ?? voce.citta ?? '',
    luogo: resoconto?.luogo ?? voce.luogo ?? '',
    quando: data ? new Date(data) : null,
    slug: voce.slug ?? null,
    meetupId: resoconto?.meetupId ?? voce.meetupId ?? null,
  }
}

/* Un incontro del pannello. Il posto e' una riga libera ("Talent Garden,
   Milano"): l'ultimo pezzo e' la citta' quasi sempre, il primo il locale. */
function dalPannello(incontro) {
  const pezzi = String(incontro.place ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
  const citta = incontro.citta || (pezzi.length > 0 ? pezzi[pezzi.length - 1] : '')
  return {
    chiave: `incontro-${incontro.id}`,
    numero: numeroDalTitolo(incontro.title),
    formato: formatoDalTitolo(incontro.title),
    citta,
    luogo: pezzi.length > 1 ? pezzi[0] : '',
    quando: incontro._quando ?? null,
    slug: null,
    meetupId: incontro.id,
    url: incontro.url ?? '',
  }
}

/** Se un incontro del pannello e' uno di quelli scritti qui: stesso
    identificativo, oppure stesso giorno e la citta' nominata. */
function stesso(volume, incontro) {
  if (volume.meetupId && volume.meetupId === incontro.id) return true
  if (!volume.quando || !incontro._quando || !volume.citta) return false
  if (volume.quando.toDateString() !== incontro._quando.toDateString()) return false
  const scritto = `${incontro.title ?? ''} ${incontro.place ?? ''}`.toLocaleLowerCase('it')
  return scritto.includes(volume.citta.toLocaleLowerCase('it'))
}

/* Dal numero piu' alto. Chi un numero non ce l'ha sta al suo posto per data,
   subito sopra l'ultimo volume fatto prima. */
function ordina(volumi) {
  const conPosto = volumi.map((v) => ({ v, p: posto(v.numero) }))
  for (const x of conPosto) {
    if (x.p !== null) continue
    const prima = conPosto
      .filter((y) => y.v.numero && (y.v.quando ?? 0) <= (x.v.quando ?? 0))
      .map((y) => posto(y.v.numero))
    x.p = Math.max(0, ...prima) + 0.0005
  }
  return conPosto.sort((a, b) => b.p - a.p).map((x) => x.v)
}

/**
 * I volumi gia' fatti, dal numero piu' alto.
 *
 * Uno scritto qui senza `meetupId` prende quello del suo incontro, se nel
 * pannello c'e': per dare una foto a Pescara basta creare l'incontro con quel
 * giorno e quella citta', e caricargliela.
 *
 * @param {object[]} passati gli incontri gia' fatti del pannello. Senza,
 *   restano quelli scritti qui: e' quello che vede il build, e chi apre il
 *   sito quando Firestore non risponde.
 */
export function volumiFatti(passati = [], adesso = new Date()) {
  const scritti = SCRITTI.map(dalConfig)
    .filter((v) => v.quando && v.quando <= adesso)
    .map((v) => ({ ...v, meetupId: v.meetupId ?? passati.find((m) => stesso(v, m))?.id ?? null }))
  const nuovi = passati
    .filter((m) => String(m.title ?? '').trim() && !scritti.some((v) => stesso(v, m)))
    .map(dalPannello)
  return ordina([...scritti, ...nuovi])
}

/** Il volume di una serata che ha una pagina sua, o null. */
export function volumeDiSlug(slug) {
  const voce = SCRITTI.find((v) => v.slug === slug)
  return voce ? dalConfig(voce) : null
}

/**
 * Il prossimo volume. Se un incontro e' gia' in calendario e' quello, col suo
 * numero; altrimenti e' il numero intero dopo l'ultimo, senza una data:
 * `quando` null vuol dire proprio "non c'e' ancora una data".
 */
export function prossimoVolume(fatti, prossimi = []) {
  const interi = fatti.map((v) => Math.floor(posto(v.numero) ?? 0))
  const seguente = String(Math.max(0, ...interi) + 1)

  const vicino = prossimi[0]
  if (vicino) {
    const volume = dalPannello(vicino)
    return { ...volume, numero: volume.numero ?? seguente, prossimo: true }
  }
  return {
    chiave: 'prossimo',
    numero: seguente,
    formato: '',
    citta: '',
    luogo: '',
    quando: null,
    slug: null,
    meetupId: null,
    url: '',
    prossimo: true,
  }
}
