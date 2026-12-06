/**
 * Gli incontri in arrivo scritti qui nel codice invece che dal pannello.
 *
 * DI SOLITO NON SERVE: gli incontri li aggiungono gli admin dalla pagina
 * Eventi ("Nuovo incontro"), e compaiono subito senza toccare niente. Questo
 * file e' per quando un incontro va annunciato e nel pannello non c'e'
 * ancora, e ha un vantaggio in piu': arriva col sito, quindi si vede anche se
 * Firestore non risponde.
 *
 * COME SI COMPORTANO
 *
 *   - Spariscono da soli quando sono passati, con la stessa regola del
 *     pannello: restano fra i prossimi per tutta la loro giornata.
 *   - Se dal pannello si crea un incontro NELLO STESSO GIORNO che nel titolo
 *     o nel posto nomina la stessa citta', sul sito si vede quello del
 *     pannello e questo si fa da parte. E' il modo per cambiare qualcosa
 *     (il posto quando e' confermato, il link per iscriversi) senza passare
 *     di qui: si crea l'incontro nel pannello e basta.
 *
 * I CAMPI sono quelli di un incontro del pannello, piu' due:
 *
 *   id       resta nell'indirizzo /eventi#incontro-<id>, che si puo'
 *            condividere: lettere minuscole e trattini, e non si cambia.
 *   citta    serve a riconoscere lo stesso incontro creato nel pannello.
 *   startsAt inizio, con il fuso: "+01:00" d'inverno, "+02:00" d'estate.
 *   endsAt   la fine, facoltativa: nella scheda l'ora diventa "16:30–18:30".
 *   url      il link per iscriversi. Vuoto, il bottone non compare.
 *   body     il testo. Le righe vuote separano i paragrafi; nella scheda si
 *            vedono le prime righe, il resto con "Leggi tutto".
 */
const PROSSIMI = [
  {
    id: 'debate-night-pescara',
    title: 'YET Vol. 3.1: Debate Night Pescara',
    citta: 'Pescara',
    place: 'Pescara, location in arrivo',
    startsAt: '2026-12-11T16:30:00+01:00',
    endsAt: '2026-12-11T18:30:00+01:00',
    url: '',
    body: `Basta networking da “ciao, cosa fai nella vita?”.

Dopo Torino, la Debate Night arriva a Pescara. Il format è lo stesso: ci conosciamo discutendo.

Tavoli da 3-4 persone. Su ogni tavolo un topic: imprenditoria, tecnologia, futuro del lavoro, scelte che prima o poi tutti ci troviamo a fare. Non c’è una risposta giusta.

C’è solo il tuo punto di vista, e quello di chi ti siede davanti.

Quattro round da 15 minuti, e a ogni round cambi tavolo, topic e persone. A fine serata avrai conosciuto più ragazzi che in qualsiasi aperitivo, e li avrai conosciuti davvero.

Perché il modo migliore per conoscere qualcuno non è sentirlo parlare di sé. È vedere come ragiona.

Il programma

16:30 · Accoglienza e networking
17:00 · Debate Night: 4 tavoli, 4 topic, 15 minuti ciascuno
18:00 · Chiusura e saluti finali
18:30 · Fine dell’evento. Per chi vuole, si continua tutti insieme con un aperitivo o una cena

A chi è rivolto

Hai tra i 16 e i 23 anni e stai costruendo qualcosa, o vuoi iniziare a farlo
Ti piace confrontarti, anche quando non sei d’accordo
Vuoi conoscere persone della tua età con la tua stessa ambizione
Non serve avere una startup. Serve avere qualcosa da dire.

Registrati ora: appena confermiamo la location, la riceverai direttamente via mail.

I posti sono limitati.

Build Ambition. Build YET.`,
  },
  {
    id: 'debate-night-genova',
    title: 'YET Vol. 3.2: Debate Night Genova',
    citta: 'Genova',
    place: 'Genova, location in arrivo',
    startsAt: '2026-12-17T16:30:00+01:00',
    endsAt: '2026-12-17T18:30:00+01:00',
    url: '',
    body: `Basta networking da “ciao, cosa fai nella vita?”.

Dopo Torino e Pescara, YET Debate Night arriva a Genova. Il format è lo stesso: ci conosciamo discutendo.

Tavoli da 3-4 persone. Su ogni tavolo un topic: imprenditoria, tecnologia, futuro del lavoro, scelte che prima o poi tutti ci troviamo a fare. Non c’è una risposta giusta. C’è solo il tuo punto di vista, e quello di chi ti siede davanti.

Quattro round da 15 minuti, e a ogni round cambi tavolo, topic e persone. A fine serata avrai conosciuto più ragazzi che in qualsiasi aperitivo, e li avrai conosciuti davvero.

Perché il modo migliore per conoscere qualcuno non è sentirlo parlare di sé. È vedere come ragiona.

Il programma

16:30 · Accoglienza e networking
17:00 · Debate Night: 4 tavoli, 4 topic, 15 minuti ciascuno
18:00 · Chiusura e saluti finali
18:30 · Fine dell’evento. Per chi vuole, si continua tutti insieme con un aperitivo o una cena

A chi è rivolto

Hai tra i 16 e i 23 anni e stai costruendo qualcosa, o vuoi iniziare a farlo
Ti piace confrontarti, anche quando non sei d’accordo
Vuoi conoscere persone della tua età con la tua stessa ambizione
Non serve avere una startup. Serve avere qualcosa da dire.

Registrati ora: appena confermiamo la location, la riceverai direttamente via mail.

I posti sono limitati.

Build Ambition. Build YET.`,
  },
]

/**
 * Gli incontri di questo file non ancora passati, dal piu' vicino, nella
 * stessa forma di quelli che arrivano da listenMeetups.
 *
 * @param {Date} adesso si passa a mano solo per provare la funzione.
 */
export function incontriDalCodice(adesso = new Date()) {
  /* Inizio del giorno, come in listenMeetups: un incontro delle 16:30 resta
     fra i prossimi anche alle 17, mentre e' in corso. */
  const oggi = new Date(adesso)
  oggi.setHours(0, 0, 0, 0)

  return PROSSIMI.map((m) => ({ ...m, published: true, dalCodice: true, _quando: new Date(m.startsAt) }))
    .filter((m) => !Number.isNaN(m._quando.getTime()) && m._quando >= oggi)
    .sort((a, b) => a._quando - b._quando)
}
