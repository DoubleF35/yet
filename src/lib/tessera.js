import { LOGO, LOGO_H, LOGO_W } from './marchio.js'

/**
 * La tessera, disegnata su un canvas.
 *
 * Un disegno solo per l'anteprima nella pagina e per l'immagine che si
 * scarica: quello che si vede e' quello che si ha. Fatta con l'HTML sarebbero
 * due disegni, e l'immagine scaricata non somiglierebbe mai del tutto a
 * quella vista. L'unica cosa in piu' dell'anteprima sono i segnaposto: "Il
 * tuo nome" dice dove va il nome, ma stampato nell'immagine sarebbe un errore.
 *
 * Resta tutto nel browser: il testo che uno scrive non parte per nessun
 * server, e l'immagine la fa il suo computer.
 */

/* Due formati, larghi uguale. Nelle storie la carta sta lontana dai bordi:
   sopra e sotto Instagram ci mette le sue cose. */
export const FORMATI = {
  storie: { w: 1080, h: 1920, carta: { x: 84, y: 236, w: 912, h: 1432 } },
  feed: { w: 1080, h: 1350, carta: { x: 84, y: 78, w: 912, h: 1194 } },
}

/* I colori di theme.css. Un canvas non legge le variabili CSS, e leggerle con
   getComputedStyle vorrebbe dire dipendere da dove sta nella pagina. */
const INCHIOSTRO = '#14120f'
const INCHIOSTRO_2 = '#5f574e'
const INCHIOSTRO_3 = '#756d63'
const FILO = '#e5dfd5'
const FOGLIO = '#e9e2d7'
const CORAL = '#d14a2c'
const CORAL_TESTO = '#b43b20'
const CORAL_FONDO = '#cd472a'

const SANS = '"Schibsted Grotesk Variable", system-ui, sans-serif'
const MONO = '"DM Mono", ui-monospace, Menlo, monospace'

const MARGINE = 72
const INTERLINEA = 0.98
const STRETTO = -0.04
const CORPO_MASSIMO = 132
const CORPO_MINIMO = 46

/* La lancetta del marchio, sugli stessi punti di components/Lancetta.jsx. */
const LANCETTA = [
  [76, 1],
  [75, 183],
  [118, 128],
  [160, 163],
  [58, 291],
  [21, 274],
  [21, 39],
]
const LANCETTA_W = 162
const LANCETTA_H = 292

let pronta = null
let logo = null

/** I caratteri e il logo: senza, il canvas disegnerebbe con quelli di ripiego
    e non se ne accorgerebbe nessuno. */
export function preparaTessera() {
  pronta ??= Promise.all([
    document.fonts?.load(`900 100px ${SANS}`, 'Non ho ancora'),
    document.fonts?.load(`400 28px ${MONO}`, 'VOL. 1'),
    new Promise((ok) => {
      const img = new Image()
      img.onload = () => {
        logo = img
        ok()
      }
      /* Senza logo la tessera si fa lo stesso. */
      img.onerror = ok
      img.src = LOGO
    }),
  ]).catch((e) => {
    pronta = null
    throw e
  })
  return pronta
}

/**
 * Disegna la tessera.
 *
 * @param {HTMLCanvasElement} canvas prende le misure del formato.
 * @param {object} d
 *   - pezzi     la frase a pezzi, da pezziDellaFrase()
 *   - vuota     la frase non e' ancora finita: al posto della fine una riga
 *   - fatta     se la barra e' passata
 *   - nome, citta quello che uno ha scritto, o ''
 *   - segnaposto { nome, citta } da mostrare in chiaro dove non c'e' ancora
 *               niente. Solo nell'anteprima.
 *   - numero    la scritta in alto a destra
 *   - stato     la scritta in basso a sinistra
 * @param {'storie'|'feed'} formato
 * @param {number} passo a che punto e' la barra, da 0 a 1. Serve a farla
 *   passare davanti a chi mette la spunta; di norma e' 1.
 */
export function disegnaTessera(canvas, d, formato = 'storie', passo = 1) {
  const f = FORMATI[formato]
  if (canvas.width !== f.w || canvas.height !== f.h) {
    canvas.width = f.w
    canvas.height = f.h
  }
  const ctx = canvas.getContext('2d')
  const { carta } = f
  const x = carta.x + MARGINE
  const destra = carta.x + carta.w - MARGINE
  const larga = destra - x

  /* --- il fondo e la carta --- */
  const fondo = d.fatta ? mescola(FOGLIO, CORAL_FONDO, liscio(passo)) : FOGLIO
  ctx.fillStyle = fondo
  ctx.fillRect(0, 0, f.w, f.h)

  ctx.save()
  ctx.shadowColor = 'rgba(20, 18, 15, 0.16)'
  ctx.shadowBlur = 70
  ctx.shadowOffsetY = 26
  ctx.fillStyle = '#ffffff'
  rettangoloTondo(ctx, carta.x, carta.y, carta.w, carta.h, 56)
  ctx.fill()
  ctx.restore()

  /* --- in alto: logo e numero --- */
  const alto = carta.y + MARGINE
  const logoH = 92
  if (logo) ctx.drawImage(logo, x, alto - 8, (logoH * LOGO_W) / LOGO_H, logoH)
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = INCHIOSTRO_2
  ctx.font = `400 28px ${MONO}`
  scrivi(ctx, d.numero, destra - misura(ctx, d.numero, 0.6), alto + 50, 0.6)

  /* --- in basso: chi, dove, e la riga finale --- */
  const ultima = carta.y + carta.h - MARGINE
  ctx.font = `400 26px ${MONO}`
  ctx.fillStyle = d.fatta ? CORAL_TESTO : INCHIOSTRO_2
  scrivi(ctx, d.stato, x, ultima, 0.4)
  ctx.fillStyle = INCHIOSTRO_2
  scrivi(ctx, SITO, destra - misura(ctx, SITO, 0.4), ultima, 0.4)

  const filo = ultima - 62
  ctx.fillStyle = FILO
  ctx.fillRect(x, filo, larga, 3)

  /* Dal basso in su: se manca la citta' il nome scende al suo posto, e se
     mancano tutti e due la frase ha piu' spazio. */
  let piede = filo - 42
  const citta = d.citta || d.segnaposto?.citta
  if (citta) {
    ctx.fillStyle = d.citta ? INCHIOSTRO_2 : INCHIOSTRO_3
    adatta(ctx, citta, larga, 34, (c) => `500 ${c}px ${SANS}`)
    scrivi(ctx, citta, x, piede, 0)
    piede -= 50
  }
  const nome = d.nome || d.segnaposto?.nome
  if (nome) {
    ctx.fillStyle = d.nome ? INCHIOSTRO : INCHIOSTRO_3
    const corpoNome = adatta(ctx, nome, larga, 52, (c) => `800 ${c}px ${SANS}`, -0.02)
    scrivi(ctx, nome, x, piede, corpoNome * -0.02)
    piede -= 52
  }

  /* --- in mezzo: la frase --- */
  const sopra = alto + logoH + 60
  const sotto = piede - 70
  const pagina = impagina(ctx, inParole(d.pezzi, d.vuota), larga, sotto - sopra)
  const altezza = pagina.righe.length * pagina.corpo * INTERLINEA
  const inizio = sopra + (sotto - sopra - altezza) / 2
  disegnaFrase(ctx, pagina, x, inizio, d.fatta, passo, Boolean(d.segnaposto))
}

const SITO = 'YETCOMMUNITY.IT'

/* --------------------------------------------------------------------------
   La frase
-------------------------------------------------------------------------- */

/* La frase a parole, e ogni parola a pezzi: in "haven't" la barra sta solo su
   "n't", che pero' non puo' andare a capo da solo. */
function inParole(pezzi, vuota) {
  const parole = []
  let parola = []
  let barra = -1
  for (const pezzo of pezzi) {
    if (pezzo.barrato) barra += 1
    pezzo.testo.split(' ').forEach((testo, i) => {
      if (i > 0 && parola.length > 0) {
        parole.push({ pezzi: parola })
        parola = []
      }
      if (testo) parola.push({ testo, barra: pezzo.barrato ? barra : null })
    })
  }
  if (parola.length > 0) parole.push({ pezzi: parola })
  if (vuota) parole.push({ riga: true, pezzi: [] })
  return parole
}

/* Il corpo piu' grande con cui la frase ci sta, e le sue righe. */
function impagina(ctx, parole, larga, alta) {
  let scelta = null
  for (let corpo = CORPO_MASSIMO; corpo >= CORPO_MINIMO; corpo -= 2) {
    const righe = aCapo(ctx, parole, larga, corpo)
    const entra =
      righe.length * corpo * INTERLINEA <= alta && righe.every((r) => r.larga <= larga)
    if (entra || corpo <= CORPO_MINIMO + 1) {
      scelta = { corpo, righe }
      break
    }
  }

  /* Righe pari: la larghezza piu' stretta che da' lo stesso numero di righe,
     come `text-wrap: balance` nella pagina. */
  const { corpo } = scelta
  const quante = scelta.righe.length
  let min = larga * 0.4
  let max = larga
  for (let i = 0; i < 12; i++) {
    const prova = (min + max) / 2
    const righe = aCapo(ctx, parole, prova, corpo)
    if (righe.length <= quante && righe.every((r) => r.larga <= prova)) {
      max = prova
      scelta = { corpo, righe }
    } else {
      min = prova
    }
  }
  return scelta
}

function aCapo(ctx, parole, larga, corpo) {
  ctx.font = `900 ${corpo}px ${SANS}`
  const spazio = STRETTO * corpo
  const bianco = misura(ctx, ' ', spazio)
  const righe = []
  let riga = { parole: [], larga: 0 }

  parole.forEach((parola, i) => {
    let w
    if (parola.riga) {
      w = Math.min(corpo * 4.6, larga)
    } else {
      w = parola.pezzi.reduce((tot, p) => tot + misura(ctx, p.testo, spazio), 0)
      /* Il posto della lancetta c'e' sempre, anche prima della spunta: se no
         mettendola la frase andrebbe a capo in un altro modo. */
      if (i === parole.length - 1) w += corpo * (0.14 + (0.74 * LANCETTA_W) / LANCETTA_H)
    }
    const conSpazio = riga.parole.length > 0 ? bianco + w : w
    if (riga.parole.length > 0 && riga.larga + conSpazio > larga) {
      righe.push(riga)
      riga = { parole: [], larga: 0 }
    }
    const inizio = riga.parole.length > 0 ? riga.larga + bianco : 0
    riga.parole.push({ ...parola, x: inizio, w })
    riga.larga = inizio + w
  })
  righe.push(riga)
  return righe
}

function disegnaFrase(ctx, { corpo, righe }, x0, y0, fatta, passo, conCursore) {
  const spazio = STRETTO * corpo
  const barre = []
  let fine = null

  righe.forEach((riga, i) => {
    const base = y0 + i * corpo * INTERLINEA + corpo * 0.8
    for (const parola of riga.parole) {
      let x = x0 + parola.x
      if (parola.riga) {
        ctx.fillStyle = INCHIOSTRO
        ctx.fillRect(x, base + corpo * 0.05, parola.w, corpo * 0.07)
        /* Il cursore dice "scrivi qui": nell'immagine resta la riga, da
           riempire a penna. */
        if (conCursore) {
          ctx.fillStyle = CORAL
          ctx.fillRect(x + corpo * 0.03, base - corpo * 0.68, corpo * 0.06, corpo * 0.62)
        }
        continue
      }
      ctx.font = `900 ${corpo}px ${SANS}`
      for (const pezzo of parola.pezzi) {
        const w = misura(ctx, pezzo.testo, spazio)
        const barrato = pezzo.barra !== null
        const quanto = barrato && fatta ? tempoBarra(passo, pezzo.barra) : 0
        ctx.fillStyle = quanto > 0 ? mescola(INCHIOSTRO, INCHIOSTRO_3, quanto) : INCHIOSTRO
        scrivi(ctx, pezzo.testo, x, base, spazio)
        /* `w` conta anche lo spazio (negativo) dopo l'ultima lettera. */
        if (quanto > 0) barre.push({ x, w: w - spazio, base, quanto })
        x += w
      }
      fine = { x, base }
    }
  })

  /* Le barre dopo tutte le lettere, o la parola accanto ne coprirebbe la
     punta. */
  for (const b of barre) {
    const spessa = corpo * 0.15
    const lunga = b.w + corpo * 0.14
    ctx.save()
    ctx.translate(b.x + b.w / 2, b.base - corpo * 0.29)
    ctx.rotate((-5 * Math.PI) / 180)
    ctx.strokeStyle = INCHIOSTRO
    ctx.lineWidth = spessa
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-lunga / 2 + spessa / 2, 0)
    ctx.lineTo(-lunga / 2 + spessa / 2 + (lunga - spessa) * b.quanto, 0)
    ctx.stroke()
    ctx.restore()
  }

  const arrivo = fatta && fine ? tempoLancetta(passo) : 0
  if (arrivo > 0) {
    const alta = corpo * 0.74
    const scala = alta / LANCETTA_H
    const larga = LANCETTA_W * scala
    ctx.save()
    ctx.globalAlpha = Math.min(1, arrivo * 1.6)
    ctx.translate(fine.x + corpo * 0.14 - spazio + larga / 2, fine.base + corpo * 0.04 - alta / 2)
    ctx.rotate(((1 - arrivo) * -24 * Math.PI) / 180)
    ctx.scale(scala * (0.8 + 0.2 * arrivo), scala * (0.8 + 0.2 * arrivo))
    ctx.fillStyle = CORAL
    ctx.beginPath()
    LANCETTA.forEach(([px, py], i) => {
      const a = px - LANCETTA_W / 2
      const b = py - LANCETTA_H / 2
      if (i === 0) ctx.moveTo(a, b)
      else ctx.lineTo(a, b)
    })
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
}

/* Prima una barra, poi l'altra, poi la lancetta: gli stessi tempi della frase
   nell'apertura, stesi su un passo che va da 0 a 1. */
const tempoBarra = (passo, quale) => liscio((passo - quale * 0.26) / 0.42)
const tempoLancetta = (passo) => liscio((passo - 0.62) / 0.38)

/** Quanto dura la barra in tutto, in millisecondi. */
export const DURATA_BARRA = 1050

/* --------------------------------------------------------------------------
   Gli attrezzi
-------------------------------------------------------------------------- */

/* La distanza fra le lettere: Safari sul canvas non la conosceva fino a poco
   fa, e li' si scrive una lettera alla volta tenendo la crenatura. */
function misura(ctx, testo, spazio = 0) {
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spazio}px`
    return ctx.measureText(testo).width
  }
  return ctx.measureText(testo).width + spazio * testo.length
}

function scrivi(ctx, testo, x, y, spazio = 0) {
  if (!testo) return
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spazio}px`
    ctx.fillText(testo, x, y)
    return
  }
  const lettere = [...testo]
  let prima = ''
  lettere.forEach((lettera, i) => {
    ctx.fillText(lettera, x + ctx.measureText(prima + lettera).width - ctx.measureText(lettera).width + spazio * i, y)
    prima += lettera
  })
}

/* Rimpicciolisce il carattere finche' il testo ci sta. Torna il corpo. */
function adatta(ctx, testo, larga, corpo, font, spazio = 0) {
  let c = corpo
  ctx.font = font(c)
  while (c > 20 && misura(ctx, testo, c * spazio) > larga) {
    c -= 2
    ctx.font = font(c)
  }
  return c
}

function rettangoloTondo(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/* Parte svelto e si posa piano. */
function liscio(v) {
  const p = Math.min(1, Math.max(0, v))
  return 1 - (1 - p) ** 3
}

function mescola(da, a, quanto) {
  const canale = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)
  const q = Math.min(1, Math.max(0, quanto))
  const v = [0, 1, 2].map((i) => Math.round(canale(da, i) + (canale(a, i) - canale(da, i)) * q))
  return `rgb(${v.join(', ')})`
}

/* Il foglio su cui si disegna l'immagine da scaricare. Uno solo per tutta la
   pagina: se ne servisse uno nuovo a ogni lettera scritta, l'iPhone finirebbe
   la memoria che tiene per i canvas. */
let foglio = null

/**
 * L'immagine, pronta da scaricare o da condividere: la stessa dell'anteprima,
 * con la barra gia' passata e senza i segnaposto.
 */
export function fileDellaTessera(d, formato) {
  foglio ??= document.createElement('canvas')
  disegnaTessera(foglio, { ...d, segnaposto: null }, formato)
  return new Promise((ok, no) => {
    foglio.toBlob((blob) => {
      if (!blob) {
        no(new Error('Il canvas non ha dato un’immagine.'))
        return
      }
      ok(new File([blob], 'tessera-yet.png', { type: 'image/png' }))
    }, 'image/png')
  })
}
