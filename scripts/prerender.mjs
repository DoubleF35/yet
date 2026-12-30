/**
 * Genera un file HTML vero per ogni rotta pubblica, dopo il build.
 *
 * PERCHE' NON IL TRUCCO SOLITO. La ricetta che si trova ovunque per far
 * funzionare i percorsi veri su GitHub Pages e' far redirigere 404.html verso
 * index.html conservando il percorso. Funziona per le PERSONE, e non risolve
 * niente per i motori di ricerca: la prima risposta del server resta un
 * 404, e Googlebot a quel punto non indicizza la pagina. Verificato prima di
 * scrivere questo file: https://yetcommunity.it/eventi rispondeva 404.
 *
 * Qui invece, per ogni rotta, scriviamo dist/eventi/index.html. GitHub Pages
 * lo serve con 200 perche' il file ESISTE davvero, e l'applicazione parte
 * normalmente da li'. Nessun redirect, nessun 404, nessuno sfarfallio.
 *
 * In piu' ogni file riceve il SUO titolo, la SUA descrizione, il SUO canonico
 * e un blocco di testo diverso dagli altri. E' la differenza fra dieci
 * indirizzi che sembrano la stessa pagina e dieci pagine distinte: senza
 * questo, Google le considererebbe duplicati e ne terrebbe una.
 *
 * NON e' rendering lato server: React non viene eseguito qui. E' un guscio
 * per rotta, con dentro il testo essenziale. Fare SSR vero vorrebbe dire
 * cambiare l'intera architettura del progetto per un sito di otto pagine.
 */

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { memberSlug, normalizza, primoFraOmonimi } from '../src/lib/slug.js'
import { conPreposizione, eUnaRegione, membroInCitta, percorsoCitta, tutteLeCitta } from '../src/lib/citta.js'
import { nellaLingua, progettiConPersone } from '../src/config/cantiere.js'
import { eventiRecenti } from '../src/config/eventi.js'
import { conChiStaSoloSullaMappa } from '../src/config/gruppo.js'
import { conProfiliDelCodice } from '../src/config/profili.js'
import { volumiFatti } from '../src/config/volumi.js'
import italiano from '../src/i18n/it.js'

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(RADICE, 'dist')

/* La stessa base che ha usato Vite: '/' per il sito vero, '/prova/' per la
   versione di prova su yetcommunity.it/prova. Diversa da '/' vuol dire prova,
   come in src/lib/base.js, e per la prova cambiano tre cose:

     - ogni pagina porta noindex e perde il canonico: e' una copia del sito
       con dentro del lavoro a meta', e Google non la deve ne' trovare ne'
       confondere con quello vero;
     - non c'e' la sitemap;
     - spariscono i file che contano solo in radice (robots.txt, 404.html, la
       verifica di Google): in una sottocartella non li legge nessuno. */
const BASE = process.env.VITE_BASE || '/'
const PROVA = BASE !== '/'
const SITO = `https://yetcommunity.it${BASE.replace(/\/$/, '')}`

const NOINDEX = '<meta name="robots" content="noindex, nofollow" />'
const CANONICO = /\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/

/**
 * Le rotte pubbliche, con il testo che le distingue.
 *
 * /admin non c'e' e non deve esserci: e' dietro autenticazione, non ha niente
 * da indicizzare, ed e' gia' escluso in robots.txt.
 *
 * I titoli finiscono nella linguetta del browser e nel risultato di ricerca.
 * Vanno scritti per essere LETTI da una persona che sta scegliendo su cosa
 * cliccare, non per infilarci parole chiave: "Eventi · YET" dice cosa
 * troverai, "eventi hackathon torino community giovani" no.
 */
const ROTTE = [
  {
    path: '/',
    title: 'YET · Build ambition.',
    desc: 'YET, Young Entrepreneurs Together: la community dei giovani che costruiscono qualcosa, dai 16 ai 23 anni. Eventi in tutta Italia. Nessuna selezione, nessuna quota: conta l’attitudine.',
    h1: 'YET, Young Entrepreneurs Together',
    testo: [
      'La community dei giovani che costruiscono qualcosa: un prodotto, un’associazione, un progetto, un’idea ancora confusa. Dai 16 ai 23 anni. E se non hai ancora niente fra le mani va bene lo stesso: quello che cerchiamo è l’attitudine, non il progetto già avviato.',
      'Facciamo eventi in tutta Italia. Nessuna selezione, nessuna quota di iscrizione.',
    ],
  },
  {
    path: '/home',
    title: 'YET · Build ambition.',
    desc: 'La community dei giovani che costruiscono qualcosa, dai 16 ai 23 anni. Eventi in tutta Italia.',
    h1: 'YET, Young Entrepreneurs Together',
    testo: [
      'Chi siamo, cosa facciamo e le ultime novità della community. Dai 16 ai 23 anni, eventi in tutta Italia.',
    ],
  },
  {
    path: '/vetrina',
    title: 'Membri · YET',
    desc: 'Le persone di YET: studenti, autodidatti, fondatori alle prime armi, da Torino e dal resto d’Italia. Guarda chi c’è e cosa sta costruendo.',
    h1: 'I membri di YET',
    testo: [
      'Chi costruisce qualcosa dentro YET: studenti, autodidatti, fondatori alle prime armi, da Torino e dal resto d’Italia.',
      'Apri un profilo per leggere la presentazione completa e trovare i contatti.',
    ],
  },
  {
    path: '/eventi',
    title: 'Eventi · YET',
    desc: 'Gli incontri di YET: quando, dove e di cosa si parla. Facciamo eventi in tutta Italia.',
    h1: 'Gli eventi di YET',
    testo: [
      'Incontri, annunci e cose che stiamo costruendo. Facciamo eventi in tutta Italia: se vuoi organizzarne uno dove stai tu, scrivici.',
    ],
  },
  {
    path: '/join',
    title: 'Entra in YET · Come iscriversi',
    desc: 'Come si entra in YET: accedi con Google, scrivi due righe su di te e compari fra i membri. Nessuna selezione, nessuna quota. Dai 16 ai 23 anni.',
    h1: 'Unisciti a YET',
    testo: [
      'Accedi con Google, scrivi due righe su di te e compari fra i membri. Non c’è quota di iscrizione e non c’è selezione: il passaggio di approvazione serve solo a tenere fuori gli account finti.',
      'E se non hai ancora niente in costruzione va bene lo stesso: quello che cerchiamo è l’attitudine.',
    ],
  },
  {
    path: '/contatti',
    title: 'Contatti · YET',
    desc: 'Come raggiungere YET: LinkedIn, Instagram, il gruppo WhatsApp della community e la mail info.yetcommunity@gmail.com.',
    h1: 'Contatta YET',
    testo: [
      'Che sia un’idea da costruire, una domanda o solo curiosità: qui trovi tutti i modi per raggiungerci. Rispondiamo appena possibile.',
      'Scrivici a info.yetcommunity@gmail.com, oppure trovaci su LinkedIn, Instagram e nel gruppo WhatsApp.',
    ],
  },
  {
    path: '/brand',
    title: 'Brand identity · YET',
    desc: 'Il marchio YET: logo, colori, tipografia e regole d’uso. I file da scaricare per chi ospita un evento o scrive di noi.',
    h1: 'Il marchio YET',
    testo: [
      'Logo, colori, carattere tipografico e cosa non fare. Se ci ospiti a un evento o scrivi di noi, qui trovi i file giusti.',
    ],
  },
  {
    path: '/partner',
    title: 'Partner · YET',
    desc: 'Gli sponsor e le partnership di YET, e come diventare partner della community dei giovani builder.',
    h1: 'Sponsor e partnership di YET',
    testo: [
      'Le realtà che sostengono la community e rendono possibili gli eventi, e quelle con cui collaboriamo.',
    ],
  },
  {
    path: '/privacy',
    title: 'Privacy · YET',
    desc: 'Informativa privacy di YET: quali dati raccogliamo, perché, per quanto tempo e come farli cancellare.',
    h1: 'Informativa privacy',
    testo: [
      'Cosa raccoglie questo sito, perché, per quanto tempo e come farlo smettere.',
    ],
  },
  {
    path: '/cookie',
    title: 'Cookie · YET',
    desc: 'Cosa salva YET sul tuo dispositivo, e perché non c’è un banner dei cookie: nessuna profilazione, nessun tracciamento di terze parti.',
    h1: 'Informativa cookie',
    testo: [
      'Non c’è nessun banner perché non ci sono cookie per cui chiedere il permesso. Qui l’elenco completo di quello che questo sito salva sul tuo dispositivo.',
    ],
  },
]

/* Sostituisce il contenuto di un tag, o lo lascia stare se non c'e'.
   Una regex e non un parser HTML: il file di partenza lo generiamo noi, la
   sua forma la conosciamo, e tirarsi dentro una dipendenza per dieci
   sostituzioni sarebbe sproporzionato. */
function sostituisci(html, regex, nuovo) {
  if (!regex.test(html)) {
    console.warn(`  attenzione: nessuna corrispondenza per ${regex}`)
    return html
  }
  return html.replace(regex, nuovo)
}

function scappa(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const base = readFileSync(join(DIST, 'index.html'), 'utf8')

/* Il precaricamento del poster dell'intro, che qui sotto viene tolto dalle
   pagine che non sono l'intro. Se un domani il nome del file cambia e questa
   regex smette di corrispondere, il danno e' silenzioso (34 kB scaricati per
   niente su quaranta pagine, piu' un avviso in console), quindi conviene
   dirlo subito invece di scoprirlo un anno dopo. */
const PRELOAD_POSTER = /\s*<link\s+rel="preload"\s+as="image"\s+href="[^"]*hero-poster\.jpg"\s*\/?>/
if (!PRELOAD_POSTER.test(base)) {
  console.warn('  attenzione: il preload di hero-poster.jpg non e\' piu\' dove me lo aspetto.')
  console.warn('  Controlla index.html: le pagine generate se lo porteranno dietro inutilmente.')
}

/** Scrive dist/<path>/index.html per una pagina descritta come le ROTTE. */
function scriviPagina(rotta) {
  let html = base
  /* Con la barra finale, perche' e' cosi' che GitHub Pages serve davvero la
     pagina: il file sta in eventi/index.html, quindi /eventi viene rediretto
     con un 301 su /eventi/. Un canonico senza barra manderebbe Google su un
     indirizzo che rimbalza indietro, e in Search Console diventa un avviso di
     pagina duplicata. Il canonico deve dire l'indirizzo VERO. */
  const url = rotta.path === '/' ? `${SITO}/` : `${SITO}${rotta.path}/`

  html = sostituisci(html, /<title>[\s\S]*?<\/title>/, `<title>${scappa(rotta.title)}</title>`)
  html = sostituisci(
    html,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    `$1${scappa(rotta.desc)}$2`,
  )
  html = sostituisci(
    html,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    `$1${scappa(rotta.desc)}$2`,
  )
  html = sostituisci(
    html,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    `$1${scappa(rotta.title)}$2`,
  )
  /* Il canonico punta a SE STESSO e non alla home, ed e' il punto di tutta
     questa operazione: dire a Google che queste sono dieci pagine diverse. */
  html = sostituisci(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`)
  html = sostituisci(html, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)

  if (PROVA) {
    html = html.replace(CANONICO, '').replace('</title>', `</title>\n    ${NOINDEX}`)
  }

  /* Il poster dell'intro si precarica SOLO sull'intro, che sta su "/".
     Altrove non lo usa nessuno: e' quello che il tag <video> mostra mentre il
     filmato arriva, e non c'e' nessun <video> in /privacy.

     Ce ne siamo accorti perche' il browser lo dice ("preloaded with link
     preload was not used within a few seconds"), e tirando quel filo e'
     venuto fuori il difetto vero: l'indirizzo era scritto relativo, quindi su
     /vetrina/daniele diventava /vetrina/daniele/hero-poster.jpg, un 404. Ora
     l'indirizzo e' assoluto, ma su queste pagine il precaricamento resta uno
     spreco e quindi si toglie. */
  if (rotta.path !== '/') html = html.replace(PRELOAD_POSTER, '')

  /* Il testo dentro #root, diverso per ogni pagina. Senza questo, i dieci
     indirizzi avrebbero contenuto identico e Google ne terrebbe uno solo
     considerando gli altri copie. */
  const paragrafi = rotta.testo
    .map(
      (p) =>
        `<p style="margin:16px 0 0;font-size:1.0625rem;line-height:1.75;color:#b5aca3;">${scappa(p)}</p>`,
    )
    .join('\n          ')

  /* Marcatori espliciti e non "il primo </div> dopo #root": Vite sposta il
     tag <script> dentro <head>, quindi qualunque regex basata sulla posizione
     dello script sbaglia in silenzio. Con i marcatori, se un giorno la
     struttura cambia il controllo qui sotto se ne accorge e il build fallisce
     invece di produrre dieci pagine identiche senza dirlo. */
  if (!html.includes('<!--prerender:start-->')) {
    console.error('\n  ERRORE: marcatori prerender assenti in index.html.')
    console.error('  Le pagine sarebbero tutte uguali. Build interrotto.\n')
    process.exit(1)
  }

  html = html.replace(
    /<!--prerender:start-->[\s\S]*?<!--prerender:end-->/,
    `<!--prerender:start-->
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#14120f;color:#f2efe9;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
        <div style="max-width:38rem;">
          <h1 style="margin:0;font-size:clamp(2rem,6vw,3rem);font-weight:800;line-height:1.1;letter-spacing:-0.03em;">${scappa(rotta.h1)}</h1>
          ${paragrafi}
          <p style="margin:28px 0 0;font-size:0.9375rem;color:#b5aca3;">
            <a href="mailto:info.yetcommunity@gmail.com" style="color:#e2603c;">info.yetcommunity@gmail.com</a>
          </p>
        </div>
      </div>
      <!--prerender:end-->`,
  )

  const cartella = rotta.path === '/' ? DIST : join(DIST, rotta.path)
  mkdirSync(cartella, { recursive: true })
  writeFileSync(join(cartella, 'index.html'), html)

  return rotta.path === '/' ? 'index.html' : `${rotta.path.slice(1)}/index.html`
}

console.log('Genero una pagina per rotta:\n')
for (const rotta of ROTTE) {
  console.log(`  ${scriviPagina(rotta).padEnd(30)} ${rotta.title}`)
}

/* --------------------------------------------------------------------------
   I GUSCI DEL PANNELLO

   /admin e le sue sottopagine NON stanno fra le ROTTE e non devono starci:
   non hanno niente da indicizzare, non vanno nella sitemap e robots.txt le
   esclude. Un file pero' deve esistere lo stesso, e il motivo non c'entra
   niente con i motori di ricerca.

   SENZA, GITHUB PAGES RISPONDE 404 A CHI SCRIVE L'INDIRIZZO. Dentro
   l'applicazione i link al pannello funzionavano lo stesso, perche' quella
   navigazione non esce mai dal browser: e' il router che cambia schermata.
   Ma chi incolla /admin/candidature nella barra, chi lo riceve da un altro
   admin e chi semplicemente RICARICA la pagina mentre ci sta sopra chiede
   quel percorso al server, e li' un file con quel nome non c'era. E' un
   difetto che non si vede in locale (il server di sviluppo serve l'app per
   qualunque percorso) e nemmeno nel build: si vede solo in produzione.

   Il guscio e' deliberatamente vuoto: titolo, noindex, e una riga per chi
   arriva con JavaScript spento. Niente descrizione, niente canonico, niente
   testo: qui non c'e' niente di pubblico da raccontare.

   LE SOTTOPAGINE CON UN IDENTIFICATIVO DENTRO non si possono generare, perche'
   sarebbero una per candidatura e cambierebbero a ogni iscrizione. Quelle le
   recupera public/404.html, con lo stesso meccanismo delle pagine dei membri.
   -------------------------------------------------------------------------- */
const PANNELLO = [
  '/admin',
  '/admin/candidature',
  '/admin/richieste',
  '/admin/notizie',
  '/admin/eventi',
  '/admin/ospiti',
  '/admin/partner',
  '/admin/membri',
]

function scriviGuscioPannello(percorso) {
  let html = base

  html = sostituisci(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>Pannello · YET</title>\n    ${NOINDEX}`,
  )

  /* Via il canonico: quello di partenza punta alla home, e dire a un motore
     di ricerca "questa pagina e' la home" e' peggio che non dirgli niente.
     Con il noindex non cambia l'esito, ma lascia il file onesto. */
  html = html.replace(CANONICO, '')
  html = html.replace(PRELOAD_POSTER, '')

  html = html.replace(
    /<!--prerender:start-->[\s\S]*?<!--prerender:end-->/,
    `<!--prerender:start-->
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#14120f;color:#f2efe9;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
        <p style="margin:0;font-size:1.0625rem;">Il pannello di YET. Serve JavaScript e l'accesso come amministratore.</p>
      </div>
      <!--prerender:end-->`,
  )

  const cartella = join(DIST, percorso)
  mkdirSync(cartella, { recursive: true })
  writeFileSync(join(cartella, 'index.html'), html)

  return `${percorso.slice(1)}/index.html`
}

console.log('\nGenero i gusci del pannello (fuori dalla sitemap, noindex):\n')
for (const percorso of PANNELLO) {
  console.log(`  ${scriviGuscioPannello(percorso).padEnd(30)} ${percorso}`)
}


/* --------------------------------------------------------------------------
   Una pagina per ogni resoconto di serata

   Queste, a differenza delle pagine dei membri, NON dipendono dalla rete: il
   testo sta in src/config/eventi.js e le foto nel repo. Se la lettura di
   Firestore fallisce il sito si pubblica lo stesso e i resoconti ci sono.

   E' anche la ragione per cui il titolo finisce davvero dentro l'HTML: questa
   e' la pagina che la gente condivide, e un'anteprima su WhatsApp senza
   titolo sembra un link rotto.
-------------------------------------------------------------------------- */

const gallerie = JSON.parse(readFileSync(join(RADICE, 'src', 'data', 'gallerie.json'), 'utf8'))

const paginaEventi = eventiRecenti().map((evento) => {
  const quante = gallerie[evento.slug]?.scatti.length ?? 0
  const dove = [evento.luogo, evento.indirizzo].filter(Boolean).join(', ')

  /* Il primo paragrafo del racconto e' gia' scritto per essere letto da solo:
     e' lo stesso testo che apre la pagina, quindi non se ne inventa un altro
     per il motore di ricerca. */
  const apertura = evento.racconto[0] ?? `${evento.titolo}, a ${evento.citta}.`

  return {
    path: `/eventi/${evento.slug}`,
    title: `${evento.titolo} · YET`,
    desc: riassumi(`${evento.titolo}, ${evento.citta}. ${apertura}`),
    h1: evento.titolo,
    testo: [
      apertura,
      [dove && `Dove: ${dove}.`, quante > 0 && `${quante} foto della serata.`]
        .filter(Boolean)
        .join(' ') || `Un incontro di YET a ${evento.citta}.`,
    ],
  }
})

if (paginaEventi.length) {
  console.log(`\nGenero una pagina per resoconto (${paginaEventi.length}):\n`)
  for (const pagina of paginaEventi) {
    console.log(`  ${scriviPagina(pagina).padEnd(30)} ${pagina.title}`)
  }
}


/* --------------------------------------------------------------------------
   Una pagina per ogni membro
-------------------------------------------------------------------------- */

/**
 * Scarica i profili approvati con l'API REST di Firestore.
 *
 * Usa la CHIAVE PUBBLICA, la stessa che sta nel bundle: quindi questa lettura
 * ha esattamente i permessi di un visitatore qualunque, e vede solo cio' che
 * le regole gia' rendono pubblico. Non c'e' nessuna credenziale di servizio da
 * custodire, e non c'e' modo che qui finisca un profilo in attesa: il filtro
 * `status == approved` non e' una comodita', e' la condizione che le regole
 * pretendono perche' la query venga accettata.
 *
 * SE FALLISCE, IL BUILD PROSEGUE. Una rete assente o dei secret mancanti non
 * devono impedire la pubblicazione del sito: le pagine dei membri sono un
 * miglioramento, non una condizione di funzionamento. Chi resta senza pagina
 * generata viene comunque raggiunto dal recupero in 404.html.
 */
async function scaricaMembri() {
  /* In CI le variabili arrivano dai secret, gia' dentro process.env. In locale
     stanno solo nel .env, che Vite legge per il bundle ma che un processo Node
     separato non vede: senza questa riga il build locale salterebbe sempre le
     pagine dei membri, e il difetto si scoprirebbe solo in produzione. Il file
     e' opzionale, quindi l'assenza non e' un errore.
     `process.loadEnvFile` esiste da Node 21; la CI usa Node 22. */
  try {
    process.loadEnvFile(join(RADICE, '.env'))
  } catch {
    /* Nessun .env: si va avanti con quello che c'e' in process.env. */
  }

  const progetto = process.env.VITE_FIREBASE_PROJECT_ID
  const chiave = process.env.VITE_FIREBASE_API_KEY
  if (!progetto || !chiave) {
    console.warn('\n  Nessuna chiave Firebase: salto le pagine dei membri.')
    return []
  }

  const risposta = await fetch(
    `https://firestore.googleapis.com/v1/projects/${progetto}/databases/(default)/documents:runQuery?key=${chiave}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'users' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'approved' },
            },
          },
        },
      }),
    },
  )

  if (!risposta.ok) throw new Error(`Firestore ha risposto ${risposta.status}`)
  const dati = await risposta.json()

  return dati
    .filter((riga) => riga.document)
    .map((riga) => {
      const campi = riga.document.fields ?? {}
      const testo = (nome) => campi[nome]?.stringValue ?? ''
      return {
        uid: riga.document.name.split('/').pop(),
        displayName: testo('displayName'),
        bio: testo('bio'),
        location: testo('location'),
        project: testo('project'),
      }
    })
}

/** Taglia a lunghezza da risultato di ricerca, senza spezzare una parola. */
function riassumi(testo, max = 155) {
  const pulito = String(testo).replace(/\s+/g, ' ').trim()
  if (pulito.length <= max) return pulito
  const tagliato = pulito.slice(0, max)
  const spazio = tagliato.lastIndexOf(' ')
  return `${(spazio > max * 0.6 ? tagliato.slice(0, spazio) : tagliato).replace(/[.,;:]$/, '')}…`
}

let paginaMembri = []
/* I membri letti, o null se la lettura non e' riuscita: servono anche alle
   pagine del Cantiere e delle citta', qui sotto. */
let membriLetti = null

try {
  /* Piu' chi fa parte di YET senza un account (src/config/profili.js): in
     vetrina c'e', quindi la sua pagina va generata come le altre. */
  const scaricati = await scaricaMembri()
  const membri = conProfiliDelCodice(scaricati)
  if (scaricati.length > 0) membriLetti = membri

  /* Due persone con lo stesso nome darebbero lo stesso indirizzo, e la seconda
     sovrascriverebbe il file della prima senza un avviso. Vince chi c'era
     prima, che e' anche la scelta che fa il browser quando risolve uno slug:
     le due strade devono portare alla stessa persona, altrimenti la pagina
     generata mostrerebbe un profilo e l'applicazione, una volta partita, un
     altro. */
  const perSlug = new Map()
  for (const membro of membri) {
    const slug = memberSlug(membro.displayName)
    if (!slug) continue
    if (!perSlug.has(slug)) perSlug.set(slug, [])
    perSlug.get(slug).push(membro)
  }

  const visti = new Map()
  for (const [slug, candidati] of perSlug) {
    const scelto = primoFraOmonimi(candidati)
    if (candidati.length > 1) {
      const altri = candidati.filter((c) => c.uid !== scelto.uid).map((c) => c.uid).join(', ')
      console.warn(`  attenzione: piu' profili si chiamano "${scelto.displayName}". La pagina /vetrina/${slug} e' di ${scelto.uid}; gli altri (${altri}) restano raggiungibili col proprio identificativo.`)
    }
    visti.set(slug, scelto)
  }

  paginaMembri = [...visti.entries()].map(([slug, membro]) => {
    const nome = membro.displayName.trim()
    const dove = membro.location.trim()

    /* Il testo del guscio: e' quello che Google legge e che vede chi apre il
       link con JavaScript disattivato. La biografia e' scritta dalla persona,
       quindi va bene com'e'; quando manca si dice cosa E' questa pagina invece
       di lasciarla vuota, perche' una pagina vuota per un motore di ricerca e'
       una pagina di bassa qualita' e trascina giu' anche le altre. */
    const presentazione = membro.bio.trim()
      ? membro.bio.trim()
      : `${nome} fa parte di YET, la community dei giovani che costruiscono qualcosa.`

    return {
      path: `/vetrina/${slug}`,
      title: `${nome} · YET`,
      desc: riassumi(membro.bio.trim() ? `${nome}, YET. ${membro.bio}` : presentazione),
      h1: nome,
      testo: [presentazione, dove ? `${dove} · Membro di YET, Young Entrepreneurs Together.` : 'Membro di YET, Young Entrepreneurs Together.'],
    }
  })

  if (paginaMembri.length) {
    console.log(`\nGenero una pagina per membro (${paginaMembri.length}):\n`)
    for (const pagina of paginaMembri) {
      console.log(`  ${scriviPagina(pagina).padEnd(30)} ${pagina.title}`)
    }
  }
} catch (err) {
  /* Vedi sopra: si avvisa e si va avanti.

     L'annotazione ::warning:: non e' decorativa. E' gia' successo che la
     lettura fallisse per un intoppo di rete: il build e' andato a buon fine e
     ha pubblicato un sito senza le pagine dei profili, e in mezzo a cento
     righe di log non se ne accorgeva nessuno. Cosi' invece compare in cima al
     riepilogo dell'esecuzione. Il sito resta comunque funzionante, perche' i
     profili passano dal recupero in 404.html: quello che si perde e'
     l'indicizzazione, quindi vale un avviso e non un errore. */
  console.warn(`\n  Pagine dei membri non generate: ${err.message}`)
  console.warn('  Il sito funziona lo stesso, i profili passano dal recupero in 404.html.')
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::warning::Pagine dei profili non generate (${err.message}). I profili funzionano ma non sono indicizzabili: rilancia il workflow.`)
  }
  paginaMembri = []
}

/* --------------------------------------------------------------------------
   Il Cantiere e le citta'

   Vengono per ultime perche' dipendono dai membri: un progetto si mostra
   finche' c'e' qualcuno che ci lavora, e una citta' ha la sua pagina da quando
   qualcuno la scrive nel profilo.

   SENZA I MEMBRI (rete assente, chiavi mancanti) il Cantiere esce con tutti i
   progetti, e restano le citta' dove c'e' stata una serata: quelle stanno nel
   codice. Le altre passano dal recupero in 404.html, come i profili.
-------------------------------------------------------------------------- */

/* Le frasi sono quelle della pagina vera, prese dallo stesso catalogo: se
   cambiano la', cambiano anche qui. */
function frase(chiave, valori = {}) {
  const testo = chiave.split('.').reduce((o, pezzo) => o?.[pezzo], italiano)
  if (typeof testo !== 'string') throw new Error(`Manca la frase ${chiave}`)
  return testo.replace(/\{(\w+)\}/g, (intero, nome) => valori[nome] ?? intero)
}
const maiuscola = (testo) => testo.charAt(0).toUpperCase() + testo.slice(1)

const progetti = progettiConPersone(membriLetti)

const paginaCantiere = {
  path: '/cantiere',
  title: frase('titoli.cantiere'),
  desc: 'Cosa costruiscono i giovani di YET: i progetti, a che punto sono e chi ci lavora.',
  h1: frase('cantiere.titolo'),
  testo: [
    frase('cantiere.paginaLead', { n: progetti.length }),
    ...progetti.map((p) => `${nellaLingua(p.nome, 'it')}. ${nellaLingua(p.cosa, 'it')}`),
  ],
}

const volumi = volumiFatti()
const conMembri = tutteLeCitta(conChiStaSoloSullaMappa(membriLetti ?? []))
const citta = [
  ...(membriLetti ? conMembri : []),
  /* Dove c'e' stata una serata ma nessuno l'ha scritto nel profilo. */
  ...[...new Map(volumi.map((v) => [normalizza(v.citta), v.citta]))]
    .filter(([chiave]) => !membriLetti || !conMembri.some((c) => c.chiave === chiave))
    .map(([chiave, etichetta]) => ({ chiave, etichetta, conteggio: 0 })),
]

const paginaCitta = citta
  /* Un nome senza nemmeno una lettera latina non ha un indirizzo suo. */
  .filter((c) => percorsoCitta(c.etichetta) !== '/citta/')
  .map(({ chiave, etichetta, conteggio }) => {
    const dove = conPreposizione(etichetta, eUnaRegione(chiave), frase)
    const qui = volumi.filter((v) => normalizza(v.citta) === chiave)
    const suoi = membriLetti
      ? progetti.filter((p) => p.persone.some((m) => membroInCitta(m, chiave)))
      : []
    const numeri = [
      conteggio > 0 &&
        frase(conteggio === 1 ? 'mappa.personaUna' : 'mappa.personeTante', { n: conteggio }),
      qui.length > 0 &&
        frase(qui.length === 1 ? 'citta.unVolume' : 'citta.tantiVolumi', { n: qui.length }),
      suoi.length > 0 &&
        frase(suoi.length === 1 ? 'cantiere.unProgetto' : 'cantiere.tantiProgetti', { n: suoi.length }),
    ].filter(Boolean)

    return {
      path: percorsoCitta(etichetta),
      title: frase('titoli.citta', { dove }),
      desc:
        qui.length > 0
          ? `Chi c’è di YET ${dove}, cosa ci abbiamo fatto e cosa ci si costruisce.`
          : `Chi c’è di YET ${dove}, cosa ci si costruisce e come portarci una serata.`,
      h1: frase('titoli.citta', { dove }),
      testo: [
        `${maiuscola(dove)}: ${numeri.join(', ')}.`,
        qui.length > 0
          ? `${frase('citta.volumi')}: ${qui.map((v) => v.formato).join(', ')}.`
          : frase('citta.nessunVolume', { dove, Dove: maiuscola(dove) }),
        ...(suoi.length > 0
          ? [`${frase('citta.cantiere')}: ${suoi.map((p) => nellaLingua(p.nome, 'it')).join(', ')}.`]
          : []),
      ],
    }
  })

/* /citta da solo nell'applicazione porta alla fascia della home. Il file serve
   lo stesso: e' da li' che 404.html fa ripartire una citta' nuova. Non sta
   nella sitemap, perche' non e' una pagina. */
const elencoCitta = {
  path: '/citta',
  title: 'Le città di YET',
  desc: 'Da dove vengono i giovani di YET: tutte le città.',
  h1: 'Le città di YET',
  testo: [citta.map((c) => c.etichetta).join(', ')],
}

console.log(`\nGenero il Cantiere e una pagina per citta' (${paginaCitta.length}):\n`)
for (const pagina of [paginaCantiere, elencoCitta, ...paginaCitta]) {
  console.log(`  ${scriviPagina(pagina).padEnd(30)} ${pagina.title}`)
}

const altrePagine = [...paginaEventi, paginaCantiere, ...paginaCitta, ...paginaMembri]

/* La sitemap elenca gli indirizzi VERI. Prima ne conteneva uno solo, ed era
   corretto: con il router a cancelletto esisteva davvero una pagina sola. */
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [...ROTTE, ...altrePagine]
    /* /home e' la stessa pagina di / per un lettore: elencarle entrambe
       significherebbe dichiarare a Google due pagine identiche. */
    .filter((r) => r.path !== '/home')
    .map((r) => {
      const url = r.path === '/' ? `${SITO}/` : `${SITO}${r.path}/`
      const priorita =
        r.path === '/'
          ? '1.0'
          : r.path === '/join' || r.path === '/eventi'
            ? '0.8'
            : r.path.startsWith('/eventi/')
              ? '0.7'
              : '0.6'
      return `  <url>\n    <loc>${url}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${priorita}</priority>\n  </url>`
    })
    .join('\n') +
  '\n</urlset>\n'

if (PROVA) {
  /* `force`: sitemap.xml arriva da public/ con la copia di Vite, ma se un
     giorno non ci fosse piu' non e' un motivo per fermare il build. */
  for (const nome of readdirSync(DIST)) {
    if (/^(sitemap\.xml|robots\.txt|404\.html|google[0-9a-f]+\.html)$/.test(nome)) {
      rmSync(join(DIST, nome), { force: true })
    }
  }
  console.log(`\n  versione di prova su ${BASE}: noindex ovunque, niente sitemap`)
} else {
  writeFileSync(join(DIST, 'sitemap.xml'), sitemap)
  console.log(`\n  sitemap.xml                    ${ROTTE.length - 1 + altrePagine.length} indirizzi`)
}
console.log('\nFatto.')
