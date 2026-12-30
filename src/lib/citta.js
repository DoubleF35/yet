/**
 * Le città della vetrina.
 *
 * Due cose diverse che vivono insieme perché parlano dello stesso campo:
 *
 *  - CHI E' REFERENTE di una città. Il dato sta in config/citta.js, cioè nel
 *    repo: il perché è spiegato là, in breve è che un campo scritto dal
 *    client sul proprio profilo permetterebbe a chiunque di nominarsi
 *    referente da solo.
 *
 *  - COME SI RAGGRUPPANO i profili per città. Il campo `location` è testo
 *    libero, facoltativo, e a oggi un profilo su tre non lo ha. Qualunque
 *    raggruppamento deve reggere entrambe le cose.
 *
 * PERCHE' NON UNA SEZIONE PER CITTA'. Nel database ci sono 13 scritture
 * distinte di `location` e otto contengono una persona sola: tredici sezioni
 * su telefono sono più di duemila pixel di sole intestazioni, otto delle
 * quali sopra un'unica tessera. Da cui la regola qui sotto, che tiene il
 * numero di filtri basso da solo, senza che qualcuno debba deciderlo a mano
 * ogni volta che si iscrive qualcuno da una città nuova.
 */

import { REFERENTI } from '../config/citta.js'
import { normalizza } from './slug.js'
import { eCofondatore, postoCofondatore } from '../config/cofondatori.js'

/**
 * Quante persone servono perché una città diventi un filtro a sé.
 *
 * Due, e non uno: con uno ci sarebbe un filtro per ogni città d'Italia e
 * ognuno mostrerebbe una tessera, che è esattamente il disordine da evitare.
 * Chi resta fuori NON sparisce: si vede sotto "Tutti", che è la vista
 * predefinita.
 */
const MINIMO_PER_FILTRO = 2

/**
 * Quanti filtri servono perché la riga dei filtri abbia senso.
 *
 * Con una città sola la riga direbbe "Tutti 32 | Torino 7", cioè offrirebbe
 * di filtrare via il resto della community: un comando che non serve a
 * nessuno. La riga compare quando ci sono almeno due città da distinguere.
 */
const MINIMO_FILTRI = 2

/* uid -> città dichiarata nel config. Costruite una volta a livello di
   modulo: REFERENTI non cambia durante la vita della pagina. */
const PER_UID = new Map(REFERENTI.map((r) => [r.uid, r.citta]))

/* chiave -> come va scritta la città. Il config vince su come l'hanno
   scritta i membri, che è testo libero. */
const ETICHETTE = new Map(REFERENTI.map((r) => [normalizza(r.citta), r.citta]))

/**
 * Quante citta' hanno un referente.
 *
 * E' il numero di ripiego della home, quello che si mostra finche' i profili
 * non sono arrivati (o se Firestore e' irraggiungibile). Sta qui perche' viene
 * dal config dei referenti, che e' nel bundle: e' sempre disponibile, e dice
 * una cosa vera sulla stessa domanda, cioe' in quante citta' ci sono YET.
 * Per difetto, perche' i membri senza referente non li conta, ma mai sbagliato.
 */
export const CITTA_CON_REFERENTE = ETICHETTE.size

/** La città di cui questo membro è referente, come va scritta. Null se non lo è. */
export function cittaDelReferente(membro) {
  return PER_UID.get(membro?.uid) ?? null
}

/* --- come si legge una citta' scritta a mano ------------------------------
   Le stesse regole valgono per i filtri (qui) e per la mappa (lib/mappa.js):
   se le due letture divergessero, il puntino di Torino direbbe 16 persone e
   il filtro Torino ne mostrerebbe 15. */

/** I nomi inglesi delle città che li hanno: il sito ha anche la versione
    inglese, e chi la usa può aver scritto "Turin". */
export const ESONIMI = {
  turin: 'Torino',
  milan: 'Milano',
  rome: 'Roma',
  naples: 'Napoli',
  florence: 'Firenze',
  venice: 'Venezia',
  genoa: 'Genova',
  padua: 'Padova',
  mantua: 'Mantova',
  syracuse: 'Siracusa',
  london: 'Londra',
  paris: 'Parigi',
  berlin: 'Berlino',
  barcelona: 'Barcellona',
  lisbon: 'Lisbona',
}

/* Il contrario di ESONIMI: "Torino" -> "Turin", per chi legge in inglese. */
const IN_INGLESE = new Map(
  Object.entries(ESONIMI).map(([inglese, italiano]) => [
    normalizza(italiano),
    inglese.charAt(0).toUpperCase() + inglese.slice(1),
  ]),
)

/** Il nome di una citta' nella lingua del sito. */
export function cittaInLingua(etichetta, lang) {
  return lang === 'en' ? (IN_INGLESE.get(normalizza(etichetta)) ?? etichetta) : etichetta
}

/**
 * L'indirizzo della pagina di una citta': "Reggio Calabria" ->
 * /citta/reggio-calabria.
 *
 * Coi trattini perche' e' un indirizzo che si manda a qualcuno. Chi lo legge
 * toglie tutto e confronta le chiavi (chiaveDaIndirizzo), quindi funziona
 * anche scritto in un altro modo.
 */
export function percorsoCitta(etichetta) {
  const pezzo = String(etichetta ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `/citta/${pezzo}`
}

/** La chiave di una citta' da com'e' scritta nell'indirizzo, in italiano o in
    inglese: "reggio-calabria" -> "reggiocalabria", "turin" -> "torino". */
export function chiaveDaIndirizzo(pezzo) {
  const chiave = normalizza(pezzo)
  return ESONIMI[chiave] ? normalizza(ESONIMI[chiave]) : chiave
}

/* Chi scrive una regione invece di una città ("Calabria", "Sicilia") sulla
   mappa sta sul puntino del capoluogo, col nome che ha scritto lui. La regione si
   accende e la persona conta, ma il capoluogo non diventa una città in più
   della mappa: non è detto che abiti lì. Ci sono anche i nomi in inglese,
   come per le città (ESONIMI), e le metà più usate da sole. */
export const CAPOLUOGHI = {
  piemonte: 'torino',
  piedmont: 'torino',
  valledaosta: 'aosta',
  valdaosta: 'aosta',
  aostavalley: 'aosta',
  lombardia: 'milano',
  lombardy: 'milano',
  trentinoaltoadige: 'trento',
  trentinosudtirol: 'trento',
  trentino: 'trento',
  altoadige: 'bolzano',
  sudtirol: 'bolzano',
  southtyrol: 'bolzano',
  veneto: 'venezia',
  friuliveneziagiulia: 'trieste',
  friuli: 'udine',
  liguria: 'genova',
  emiliaromagna: 'bologna',
  emilia: 'bologna',
  toscana: 'firenze',
  tuscany: 'firenze',
  umbria: 'perugia',
  marche: 'ancona',
  lazio: 'roma',
  abruzzo: 'laquila',
  abruzzi: 'laquila',
  molise: 'campobasso',
  campania: 'napoli',
  puglia: 'bari',
  puglie: 'bari',
  apulia: 'bari',
  basilicata: 'potenza',
  lucania: 'potenza',
  calabria: 'catanzaro',
  sicilia: 'palermo',
  sicily: 'palermo',
  sardegna: 'cagliari',
  sardinia: 'cagliari',
}

/** Se un posto scritto e' il nome di una regione ("Calabria"): non e' una
 *  citta', e il conto delle citta' della vetrina non lo conta. */
export function eUnaRegione(testo) {
  return normalizza(testo) in CAPOLUOGHI
}

/**
 * "a Torino", "ad Asti", "in Calabria".
 *
 * @param {string}   nome    la citta' come si mostra.
 * @param {boolean}  regione se e' una regione: vuole "in".
 * @param {Function} t       quello di useI18n().
 */
export function conPreposizione(nome, regione, t) {
  if (regione) return t('citta.inRegione', { citta: nome })
  return t(/^a/i.test(nome) ? 'citta.ad' : 'citta.a', { citta: nome })
}

/** Dove le persone mettono più di un posto ("Sondrio/Milano", "Torino e
    Milano") o una sigla e il paese ("Moncalieri (TO)", "Torino, Italia"). */
export const SEPARATORI = /[/,;|()+&]|\s+e\s+|\s+-\s+/i

/* Quello che si scrive davanti al nome: "provincia di Torino", "zona Milano". */
const PREFISSO = /^(?:provincia\s+di|provincia|prov\.|zona|area|hinterland(?:\s+di)?)\s+/i

/* Pezzi che restano dopo la divisione ma non sono una città: il paese, le
   parole di contorno rimaste sole ("Torino e provincia") e le sigle di
   provincia, che sono le uniche parole di due lettere ("TO", "MI"). */
const NON_CITTA = new Set(['italia', 'italy', 'provincia', 'prov', 'zona', 'area', 'hinterland', 'dintorni'])

/**
 * I posti scritti in un `location`: per ognuno la chiave confrontabile e la
 * forma da mostrare. "Torino, Italia" -> Torino; "Moncalieri (TO)" ->
 * Moncalieri; "Sondrio/Milano" -> Sondrio e Milano; "Turin" -> Torino.
 *
 * Qui non c'è il dizionario dei comuni (lo carica solo la mappa, ed è
 * grande): un pezzo che non è una città vera resta com'è scritto, come
 * prima. Si tolgono solo le cose che di sicuro città non sono.
 */
export function luoghiScritti(testo) {
  const grezzo = typeof testo === 'string' ? testo.trim() : ''
  if (!grezzo) return []

  const luoghi = []
  for (const pezzo of grezzo.split(SEPARATORI)) {
    let scritta = pezzo.trim().replace(PREFISSO, '').trim()
    const chiaveScritta = normalizza(scritta)
    if (chiaveScritta.length <= 2 || NON_CITTA.has(chiaveScritta)) continue
    if (ESONIMI[chiaveScritta]) scritta = ESONIMI[chiaveScritta]
    const chiave = normalizza(scritta)
    if (luoghi.some((l) => l.chiave === chiave)) continue
    /* Solo la prima lettera: "dall'Olio" o "d'Asti" scritti dentro il nome
       restano come li ha scritti la persona. */
    luoghi.push({ chiave, scritta: scritta.charAt(0).toLocaleUpperCase('it') + scritta.slice(1) })
  }
  return luoghi
}

/**
 * Le città a cui questo membro appartiene, come chiavi confrontabili.
 *
 * Un insieme e non una stringa perché le fonti possono essere più d'una: chi
 * ha scritto "Sondrio/Milano" sta in tutte e due, e un referente di Roma che
 * nel profilo ha scritto "Milano" è un errore nei dati, e in quel caso
 * comparire in entrambe è meglio che sparire da una delle due per una regola
 * di precedenza che nessuno si ricorda. Normalmente ne contiene una, o
 * nessuna per chi la città non l'ha scritta.
 */
export function chiaviDelMembro(membro) {
  const chiavi = new Set(luoghiScritti(membro?.location).map((l) => l.chiave))

  const referente = PER_UID.get(membro?.uid)
  if (referente) chiavi.add(normalizza(referente))

  return chiavi
}

/**
 * In quante citta' diverse stanno le persone.
 *
 * E' il numero che la home mostra accanto a "citta'". Prima lo ricavava dai
 * resoconti degli eventi, cioe' contava le citta' in cui si era fatta una
 * serata: due. Ma la domanda a cui quel numero risponde, letto da chi arriva
 * sul sito, e' un'altra: da quanti posti d'Italia viene questa gente.
 *
 * Conta le chiavi normalizzate, quindi "Torino", "torino" e "TORINO" sono una
 * citta' sola. Chi non ha scritto da dove viene non conta: il campo e'
 * obbligatorio da oggi, ma i profili vecchi sono stati scritti quando non lo
 * era, e dare per scontato che siano tutti di Torino sarebbe inventare.
 */
export function contaCitta(membri = []) {
  const chiavi = new Set()
  for (const m of membri) {
    for (const k of chiaviDelMembro(m)) chiavi.add(k)
  }
  return chiavi.size
}

/** Se questo membro va mostrato quando è selezionata questa città. */
export function membroInCitta(membro, chiave) {
  if (!chiave) return true
  return chiaviDelMembro(membro).has(chiave)
}

/**
 * Come si scrive una città, viste tutte le forme in cui l'hanno scritta i
 * membri.
 *
 * Vince la forma più frequente. A pari frequenza vince quella che comincia
 * per maiuscola, che è il caso vero di "londra" contro "Londra": senza
 * questo spareggio la scelta dipenderebbe dall'ordine in cui il database
 * restituisce i documenti, quindi l'etichetta potrebbe cambiare da un
 * caricamento all'altro. L'ultimo spareggio è alfabetico, per non lasciare
 * niente al caso.
 */
function etichettaDi(chiave, scritture) {
  const dichiarata = ETICHETTE.get(chiave)
  if (dichiarata) return dichiarata

  const candidate = [...scritture.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1]
    const maiuscolaA = /^\p{Lu}/u.test(a[0]) ? 0 : 1
    const maiuscolaB = /^\p{Lu}/u.test(b[0]) ? 0 : 1
    if (maiuscolaA !== maiuscolaB) return maiuscolaA - maiuscolaB

    /* Poi la forma accentata: fra "Forli" e "Forli'" scritte una volta
       ciascuna, quella giusta in italiano e' la seconda. L'alfabeto da solo
       preferirebbe l'altra, perche' la lettera senza segno viene prima. */
    const accentataA = /[^\u0000-\u007f]/.test(a[0]) ? 0 : 1
    const accentataB = /[^\u0000-\u007f]/.test(b[0]) ? 0 : 1
    if (accentataA !== accentataB) return accentataA - accentataB

    return a[0].localeCompare(b[0], 'it')
  })

  return candidate.length > 0 ? candidate[0][0] : chiave
}

/**
 * Tutte le città in cui sta almeno una persona, con l'etichetta e il numero.
 *
 * Nessuna soglia: è l'elenco da cui escono i filtri, e anche quello che usa
 * la mappa della vetrina, dove ogni città conta, anche quella di una persona
 * sola. Ordinate per numero di profili e a pari numero per alfabeto.
 */
export function tutteLeCitta(membri) {
  const gruppi = new Map()

  for (const membro of Array.isArray(membri) ? membri : []) {
    const scritti = luoghiScritti(membro?.location)
    for (const chiave of chiaviDelMembro(membro)) {
      let gruppo = gruppi.get(chiave)
      if (!gruppo) {
        gruppo = { chiave, conteggio: 0, scritture: new Map() }
        gruppi.set(chiave, gruppo)
      }
      gruppo.conteggio += 1

      /* La forma scritta serve solo a scegliere l'etichetta. Il referente
         che la sua citta' non l'ha scritta non vota: non deve poter
         diventare l'etichetta della propria citta' una chiave senza
         maiuscole e senza accenti. */
      const scritta = scritti.find((l) => l.chiave === chiave)?.scritta
      if (scritta) gruppo.scritture.set(scritta, (gruppo.scritture.get(scritta) ?? 0) + 1)
    }
  }

  return [...gruppi.values()]
    .map((g) => ({
      chiave: g.chiave,
      etichetta: etichettaDi(g.chiave, g.scritture),
      conteggio: g.conteggio,
    }))
    .sort((a, b) => {
      if (b.conteggio !== a.conteggio) return b.conteggio - a.conteggio
      return a.etichetta.localeCompare(b.etichetta, 'it')
    })
}

/**
 * I filtri da mostrare, senza "Tutti", che lo aggiunge chi disegna la riga.
 *
 * Torna [] quando non ce ne sono abbastanza: così la pagina non deve
 * conoscere la soglia, le basta guardare se l'elenco è vuoto.
 *
 * Ordinati per numero di profili e non alfabeticamente: la riga racconta
 * dov'è arrivata YET, e la città con più gente è la prima cosa vera da
 * dire. A pari numero decide l'alfabeto.
 */
export function filtriCitta(membri) {
  const filtri = tutteLeCitta(membri).filter(
    (c) => c.conteggio >= MINIMO_PER_FILTRO || ETICHETTE.has(c.chiave),
  )
  return filtri.length >= MINIMO_FILTRI ? filtri : []
}

/**
 * La città selezionata, ripulita di quello che c'è nell'indirizzo.
 *
 * Un `?citta=` che non corrisponde a nessun filtro torna stringa vuota, cioè
 * "Tutti": un indirizzo scritto a mano, o il link a una città che nel
 * frattempo è scesa sotto la soglia, non deve produrre una griglia vuota con
 * nessun filtro evidenziato, che sembrerebbe un guasto.
 */
export function cittaValida(grezza, filtri) {
  const chiave = normalizza(grezza)
  if (!chiave) return ''
  return filtri.some((f) => f.chiave === chiave) ? chiave : ''
}

/**
 * L'ordine in cui si mostrano le persone: prima chi organizza, poi gli altri.
 *
 * Dentro ciascun gruppo resta l'ordine che arriva da listUsers(), cioe' per
 * data di iscrizione e a parita' alfabetico. In cima si legge chi tiene in
 * piedi la community invece di chi ha il nome piu' avanti nell'alfabeto.
 *
 * Sta QUI e non dentro la pagina Vetrina perche' ora la usano in due, la
 * vetrina e la fila sulla home, e due copie della stessa regola divergono al
 * primo cambiamento: e' lo stesso motivo per cui memberSlug sta in slug.js.
 *
 * @returns {{organizzatori: Array, altri: Array, tutti: Array}}
 */
/**
 * Davanti chi ha caricato una foto, dietro gli altri, SENZA mescolare il
 * resto: e' una partizione e non un riordino.
 *
 * Perche' serve: su 45 profili ne hanno una 19. Una fila di facce che a meta'
 * diventa una fila di iniziali grigie sembra mezza rotta; con le facce davanti
 * la parte che si vede per prima e' fatta di persone, e il resto arriva dopo.
 *
 * Perche' NON e' un sort: `Array.prototype.sort` con un comparatore che
 * guarda solo la foto e' stabile per specifica, ma il comparatore direbbe
 * "uguali" per due persone che foto non ce l'hanno, e l'ordine fra loro
 * dipenderebbe da dettagli che non controlliamo. Due filtri dicono invece
 * esattamente cosa succede: dentro ogni gruppo l'ordine di partenza resta.
 */
function fotoDavanti(gruppo) {
  return [...gruppo.filter((m) => m.photoURL), ...gruppo.filter((m) => !m.photoURL)]
}

export function ordinaPersone(membri = []) {
  /* I quattro che hanno fondato il club stanno davanti NELL'ORDINE SCRITTO in
     config/cofondatori.js, e sono gli unici esenti dalla regola della foto:
     quello e' un ordine deciso, e una regola automatica non deve poterlo
     riscrivere perche' uno di loro non ha caricato un'immagine. */
  const cofondatori = membri
    .filter(eCofondatore)
    .sort((a, b) => postoCofondatore(a) - postoCofondatore(b))

  /* La preferenza per la foto si applica DENTRO ogni fascia, non sopra tutte.
     Altrimenti chi tiene in piedi il club finirebbe dietro a un iscritto di
     ieri solo per non aver caricato un'immagine, e la gerarchia che la vetrina
     dichiara ("ORGANIZZA" in cima) sarebbe smentita dall'ordine. */
  const altriOrganizzatori = fotoDavanti([
    ...membri.filter((m) => !eCofondatore(m) && m.role === 'admin'),
    ...membri.filter(
      (m) => !eCofondatore(m) && m.role !== 'admin' && cittaDelReferente(m),
    ),
  ])

  const organizzatori = [...cofondatori, ...altriOrganizzatori]
  const altri = fotoDavanti(
    membri.filter(
      (m) => !eCofondatore(m) && m.role !== 'admin' && !cittaDelReferente(m),
    ),
  )
  return { cofondatori, organizzatori, altri, tutti: [...organizzatori, ...altri] }
}

/**
 * Cosa dice il distintivo sotto al nome.
 *
 * STA QUI, e non dentro la tessera della vetrina dov'era prima, perche' le
 * tessere che lo mostrano sono due: quella della vetrina e quella della fila
 * sulla home. Finche' la regola era scritta in un posto solo e ricopiata
 * nell'altro, le due dicevano gia' cose diverse (la fila non sapeva niente
 * degli admin). Una copia sola non puo' divergere.
 *
 * L'ORDINE DEI CASI E' LA GERARCHIA. Aver fondato il club vince su tutto:
 * e' il fatto piu' raro e non scade. Poi la citta', che e' piu' precisa di
 * "Organizza" perche' dice anche dove. Poi "Organizza" per gli altri admin.
 * Null per tutti gli altri, cosi' la tessera non disegna un riquadro vuoto.
 */
export function etichettaRuolo(membro, t) {
  if (eCofondatore(membro)) return t('vetrina.cofondatore')
  const citta = cittaDelReferente(membro)
  if (citta) return t('vetrina.organizzaCitta', { citta })
  if (membro?.role === 'admin') return t('vetrina.organizza')
  return null
}
