import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

/* Schibsted Grotesk, servita dal nostro dominio invece che dal CDN di Google.

   PERCHE' NON PIU' INTER. Inter non ha niente che non va, ed e' il motivo del
   problema: e' il carattere piu' usato del web, quindi non dice niente di noi.
   Schibsted Grotesk ha piu' carattere alle dimensioni grandi, dove vive il
   titolo dell'apertura, e resta neutra nel corpo del testo.

   E' un font VARIABILE, e la differenza e' misurabile: un file da 48 kB con
   tutti i pesi da 400 a 900 al posto di cinque file Inter da 120 kB in tutto.
   Meno byte e piu' pesi disponibili, non un compromesso fra i due.

   Solo `wght`, senza il corsivo: il sito non ne usa nemmeno uno, e sarebbero
   altri 52 kB. Il sottoinsieme lo sceglie il browser dalla unicode-range. */
import '@fontsource-variable/schibsted-grotesk/wght.css'

/* DM Mono, per i dati: numeri dei Volumi, date, firme, la tessera. Solo il
   sottoinsieme latino e due pesi, 14 kB l'uno, serviti da qui come l'altro. */
import '@fontsource/dm-mono/latin-400.css'
import '@fontsource/dm-mono/latin-500.css'

/* GLI STILI COMUNI PRIMA DEI COMPONENTI, ed e' l'ordine a contare. Il CSS
   finisce nella pagina nell'ordine in cui i file vengono importati: theme.css
   e global.css stavano dopo App.jsx, quindi dopo i moduli di tutti i
   componenti, e a parita' di selettore vincevano loro. Cosi' invece un
   componente puo' sempre correggere una regola comune, che e' quello che ci
   si aspetta. ui.css sono i pezzi condivisi (bottoni, etichette, campi):
   vedi il commento in cima al file. */
import './styles/theme.css'
import './styles/global.css'
import './styles/ui.css'

import App from './App.jsx'
import { AuthProvider } from './lib/auth.jsx'
import { BASE, conBase } from './lib/base.js'
import { I18nProvider } from './lib/i18n.jsx'

// BrowserRouter, quindi indirizzi veri: /eventi e non /#/eventi.
//
// Su GitHub Pages di solito non si puo', perche' un percorso che non
// corrisponde a un file da 404. La ricetta diffusa e' far redirigere 404.html
// verso index.html conservando il percorso: funziona per le persone e non
// risolve niente per i motori di ricerca, perche' la prima risposta resta un
// 404 e a quel punto Googlebot non indicizza.
//
// Qui il problema e' risolto a monte: scripts/prerender.mjs genera un file
// HTML VERO per ogni rotta dopo il build, quindi dist/eventi/index.html
// esiste davvero e GitHub Pages lo serve con 200. Ogni pagina ha il suo
// titolo, la sua descrizione e il suo canonico, cioe' e' una pagina distinta
// anche per un motore di ricerca. Lo stesso vale per le pagine dei membri:
// il build ne genera una per ogni profilo approvato.

/**
 * Rimette a posto l'indirizzo dopo un recupero fatto da 404.html.
 *
 * QUANDO SUCCEDE. Il build genera una pagina per ogni membro approvato in quel
 * momento. Chi viene approvato DOPO non ha ancora il suo file: il suo
 * indirizzo esiste per l'applicazione ma non per GitHub Pages, che risponde
 * con 404.html. Quella pagina riconosce il caso e rimbalza qui portandosi
 * dietro il nome in `?p=`; da questa parte lo rimettiamo nell'indirizzo.
 *
 * PERCHE' UN PARAMETRO E NON sessionStorage, che e' la ricetta piu' diffusa:
 * su questo stesso sito un utente ha gia' incontrato un errore di Firebase
 * causato dallo storage partizionato del browser. Uno storage che lancia o che
 * viene isolato fra un dominio e l'altro qui romperebbe il recupero in
 * silenzio; un parametro nell'indirizzo viaggia sempre.
 *
 * `replaceState` e non `pushState`: il passaggio da /vetrina/?p=nome a
 * /vetrina/nome non e' una navigazione che l'utente ha fatto, e finire nella
 * cronologia significherebbe che il tasto "indietro" lo riporta a un indirizzo
 * di servizio invece che alla pagina da cui era arrivato.
 *
 * Gira PRIMA di createRoot: BrowserRouter legge l'indirizzo quando parte, e se
 * lo correggessimo dopo mostrerebbe la vetrina per un istante prima di
 * saltare al profilo.
 */
function ripristinaIndirizzo() {
  const parametri = new URLSearchParams(window.location.search)
  const nome = parametri.get('p')
  if (!nome) return

  /* Si accetta solo la forma che 404.html puo' aver prodotto: un segmento
     solo, senza barre. Senza questo controllo un indirizzo costruito a mano
     con ?p=//altrosito.example diventerebbe un salto fuori dal sito. */
  if (!/^[^/\\]+$/.test(nome)) return

  /* Da dove siamo stati recuperati. Si legge dal percorso e si confronta con
     un elenco chiuso, invece di fidarsi: ?p= lo puo' aggiungere chiunque a
     qualunque indirizzo, e senza questo controllo basterebbe appenderlo alla
     home per farle cambiare indirizzo sotto i piedi.

     Le tre voci sono le sole pagine che esistono come file e che hanno sotto
     di se' un segmento variabile: la vetrina, con il nome di un membro; le
     citta', col nome di una; l'elenco delle candidature, con l'identificativo
     di una. */
  const BASI = ['/vetrina/', '/citta/', '/admin/candidature/'].map(conBase)
  const base = BASI.find((b) => window.location.pathname === b)
  if (!base) return

  window.history.replaceState(null, '', `${base}${nome}`)
}

ripristinaIndirizzo()

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider>
      {/* useTransitions={false}: la pagina nuova si disegna nel momento in cui
          si cambia indirizzo. Serve ai passaggi animati (lib/passaggio.js), e
          qui non toglie niente: nessuna pagina si carica a pezzi. */}
      <BrowserRouter basename={BASE} useTransitions={false}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </I18nProvider>
  </React.StrictMode>,
)
