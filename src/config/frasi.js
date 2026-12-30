/**
 * LE FRASI DELL'APERTURA.
 *
 * YET vuol dire "ancora". L'idea di tutta la home sta qui: una cosa che
 * qualcuno di noi non aveva ancora fatto, e la barra del marchio che cancella
 * il "non" e l'"ancora" quando l'ha fatta.
 *
 *   ~Non~ ho ~ancora~ portato BookFlow in 450 scuole.
 *
 * COME SI SCRIVE. Le parole fra due ~ sono quelle che la barra cancella, e la
 * frase deve restare giusta anche senza: qui sopra resta "ho portato BookFlow
 * in 450 scuole". Corta: sul telefono ci stanno quattro righe da quindici
 * lettere.
 *
 * SOLO COSE VERE. Ogni frase ripete quello che la persona ha scritto nel suo
 * profilo pubblico, con nome e citta' e niente eta'. Prima di mettere qui
 * qualcuno glielo si chiede: finire in prima pagina e' un'altra cosa che
 * stare in vetrina.
 *
 * L'ULTIMA e' di chi legge: `vuota` disegna la riga da riempire al posto
 * delle parole.
 */
export const FRASI = [
  {
    id: 'bookflow',
    it: '~Non~ ho ~ancora~ portato BookFlow in 450 scuole.',
    en: 'I have~n’t~ taken BookFlow to 450 schools ~yet~.',
    chi: 'Giulio, Milano',
    chiEn: 'Giulio, Milan',
    progetto: 'BookFlow',
  },
  {
    id: 'iceroute',
    it: '~Non~ abbiamo ~ancora~ vinto un hackathon dell’ESA.',
    en: 'We have~n’t~ won an ESA hackathon ~yet~.',
    chi: 'Federico e Lorenzo, Torino',
    chiEn: 'Federico and Lorenzo, Turin',
    progetto: 'IceRoute',
  },
  {
    id: 'resellstone',
    it: '~Non~ abbiamo ~ancora~ messo ResellStone sugli store.',
    en: 'We have~n’t~ put ResellStone on the app stores ~yet~.',
    chi: 'Alessandro e Manuel, Torino',
    chiEn: 'Alessandro and Manuel, Turin',
    progetto: 'ResellStone',
  },
  {
    id: 'hackrome',
    it: '~Non~ ho ~ancora~ vinto HackRome.',
    en: 'I have~n’t~ won HackRome ~yet~.',
    chi: 'Diego, Roma',
    chiEn: 'Diego, Rome',
    progetto: null,
  },
  {
    id: 'tua',
    it: '~Non~ ho ~ancora~ ',
    en: 'I have~n’t~ ',
    vuota: true,
    chi: null,
    progetto: null,
  },
]

/**
 * La frase a pezzi: `[{ testo, barrato }]`. I pezzi dispari di uno split su ~
 * sono quelli fra due segni, cioe' quelli da cancellare.
 */
export function pezziDellaFrase(frase) {
  return String(frase)
    .split('~')
    .map((testo, i) => ({ testo, barrato: i % 2 === 1 }))
    .filter((p) => p.testo !== '')
}

/** La frase com'era prima, da leggere ad alta voce: senza segni. */
export function frasePulita(frase) {
  return String(frase).replaceAll('~', '')
}
