# YET, Young Entrepreneurs Together

Sito della community YET: giovani builder dai 16 ai 23 anni. Nata a Torino,
fa eventi in tutta Italia.

Sito statico in React, servito da GitHub Pages, con Firebase (Auth + Firestore)
per il login e per i contenuti. **Niente backend, niente Cloud Functions**: tutto
sta nel piano gratuito Spark di Firebase.

---

## Indice

1. [Le rotte](#le-rotte)
2. [Installazione](#installazione)
3. [Configurare Firebase e il file `.env`](#configurare-firebase-e-il-file-env)
4. [Impostare i 4 admin](#impostare-i-4-admin)
5. [I referenti di città](#i-referenti-di-città)
6. [Pubblicare le regole di sicurezza](#pubblicare-le-regole-di-sicurezza)
7. [Deploy su GitHub Pages](#deploy-su-github-pages)
8. [Il tema scuro, e la regola di contrasto che sorprende](#il-tema-scuro-e-la-regola-di-contrasto-che-sorprende)
9. [Le frasi, il Cantiere, i Volumi, le città](#le-frasi-il-cantiere-i-volumi-le-città)
10. [Gli incontri, e perche' non sono notizie](#gli-incontri-e-perche-non-sono-notizie)
11. [Le foto degli eventi](#le-foto-degli-eventi)
12. [Il movimento, e le due regole che non si toccano](#il-movimento-e-le-due-regole-che-non-si-toccano)
13. [Allegati alle notizie](#allegati-alle-notizie)
14. [Iscrizione con approvazione](#iscrizione-con-approvazione)
15. [Le domande di selezione, e il punteggio](#le-domande-di-selezione-e-il-punteggio)
16. [Privacy, cookie e cosa devi compilare](#privacy-cookie-e-cosa-devi-compilare)
17. [Dove stanno i dati, e come non perderli](#dove-stanno-i-dati-e-come-non-perderli)
18. [Le due lingue](#le-due-lingue)
19. [Struttura delle cartelle](#struttura-delle-cartelle)
20. [Scelte fatte al posto tuo](#scelte-fatte-al-posto-tuo)
21. [Problemi comuni](#problemi-comuni)

---

## Le rotte

| Rotta       | Pagina   | Cosa fa                                                                 | Serve il login? |
| ----------- | -------- | ----------------------------------------------------------------------- | --------------- |
| `/`         | Intro    | Video a schermo intero, poi passa alla home. Solo alla prima visita.     | no              |
| `/home`     | Home     | La frase che si barra, il Cantiere, i Volumi, le persone, le città, la tessera. | no       |
| `/vetrina`  | Vetrina  | Le persone di YET, a tessere con foto grande. (Si chiamava «Membri».)   | no              |
| `/cantiere` | Cantiere | Tutti i progetti di chi sta in YET, con una ricerca.                    | no              |
| `/citta/<nome>` | Città | Cosa ci abbiamo fatto, chi ci vive, cosa ci si costruisce.              | no              |
| `/eventi`   | Eventi   | Gli incontri in arrivo, i Volumi già fatti, poi le notizie.             | no              |
| `/eventi/<slug>` | Evento | Il resoconto di una serata gia' fatta, con le sue foto.            | no              |
| `/join`     | Join     | Cos'e' YET; dopo il login, il form del proprio profilo.                 | per il form     |
| `/contatti` | Contatti | Canali ufficiali e mail, presi da `src/config/socials.js`.              | no              |
| `/brand`    | Brand    | Il kit di marca: logo, colori, tipografia, cosa non fare.               | no              |
| `/sponsor`  | Sponsor  | Chi sostiene la community.                                              | no              |
| `/privacy`  | Privacy  | Informativa GDPR. Descrive quello che il codice fa davvero.             | no              |
| `/cookie`   | Cookie   | Cosa viene salvato sul dispositivo, e perche' non c'e' il banner.       | no              |
| `/admin`    | Admin    | Notizie, richieste di iscrizione, sponsor.                              | **solo admin**  |
| `/admin/richieste` | Richieste | Solo la coda di chi aspetta un sì o un no.                       | **solo admin**  |
| `/admin/candidature` | Candidature | Tutte le candidature mandate, con filtri, conteggi e CSV.    | **solo admin**  |
| `/admin/candidature/<uid>` | Candidatura | La scheda di una: esito, note, punteggio, risposte.    | **solo admin**  |
| `/vetrina/<nome>` | Profilo | La pagina di una persona, con il suo nome nell'indirizzo.        | no              |

`/membri` reindirizza a `/vetrina`: i link condivisi in giro prima della
rinomina continuano a funzionare. `/citta` da solo porta alla fascia delle città
sulla home.

Gli URL sono veri, senza cancelletto: `https://yetcommunity.it/vetrina`. Come
sia possibile su GitHub Pages è spiegato in [Deploy](#deploy-su-github-pages).

### L'indirizzo di un profilo

`yetcommunity.it/vetrina/federicofassio`, non l'identificativo interno. Un
indirizzo così si legge ad alta voce, si mette nella biografia di Instagram e
si riconosce in un risultato di ricerca; `k46VxF5qWedKa7mK1AJV8axHIzQ2` no.

Il nome nell'indirizzo si ricava dal nome del profilo togliendo accenti, spazi
e punteggiatura (`src/lib/slug.js`). **Non è un campo salvato nel database**, ed
è una scelta: Firestore non sa imporre l'unicità di un campo fra documenti
diversi, quindi tenerlo salvato richiederebbe una seconda collection di
prenotazione, scritture transazionali e una migrazione dei profili esistenti.
Ricavarlo dal nome non può andare fuori sincrono, perché nome e indirizzo sono
la stessa cosa per costruzione.

Tre conseguenze, tutte volute:

- **I vecchi link continuano a funzionare.** `/vetrina/<identificativo>` viene
  ancora risolto, quindi niente di quello che è già stato condiviso si rompe.
- **Se cambi il nome del profilo, cambia il tuo indirizzo.** Il vecchio smette
  di funzionare al primo deploy successivo. È il compromesso di non salvare lo
  slug; se un giorno diventa un problema, la soluzione è la collection di
  prenotazione di cui sopra.
- **Due persone con lo stesso nome** finirebbero sullo stesso indirizzo. Vince
  chi si è iscritto prima; l'altro resta raggiungibile con il proprio
  identificativo, e il build lo scrive nel log. La regola sta in
  `primoFraOmonimi()` ed è **una sola funzione usata sia dal browser sia dallo
  script di build**: se fossero due, lo stesso indirizzo potrebbe mostrare una
  persona nella pagina generata e un'altra un attimo dopo.

---

## Installazione

Serve **Node 20 o superiore** (`node --version` per controllare).

```bash
git clone <url-del-repo>
cd yet
npm install
npm run dev
```

Il sito parte su <http://localhost:5173>.

Gli altri comandi:

```bash
npm run build     # compila in dist/
npm run preview   # serve dist/ come in produzione, per un controllo finale
```

Senza il file `.env` (passo successivo) il sito **si apre lo stesso**: le pagine
mostrano un avviso al posto dei dati, invece di restare bianche. È voluto, così
si vede subito cosa manca.

---

## Configurare Firebase e il file `.env`

Passo per passo, per chi non ha mai aperto la console Firebase.

### 1. Creare il progetto

1. Vai su <https://console.firebase.google.com> e accedi con Google.
2. **Aggiungi progetto** → dai un nome (`yet-community` va benissimo) → Continua.
3. Google Analytics: puoi **disattivarlo**, qui non serve.
4. Aspetta la creazione e premi **Continua**.

### 2. Aggiungere l'app web e copiare la configurazione

1. Nella schermata iniziale del progetto, clicca l'icona **`</>`** ("Web").
2. Dai un nickname all'app (`sito`) e **non** spuntare "Firebase Hosting":
   pubblichiamo su GitHub Pages.
3. **Registra app**. Comparirà un blocco di codice con dentro `firebaseConfig`:

   ```js
   const firebaseConfig = {
     apiKey: "AIza….",
     authDomain: "yet-community.firebaseapp.com",
     projectId: "yet-community",
     storageBucket: "yet-community.firebasestorage.app",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abc123…"
   }
   ```

   Tieni questa pagina aperta: sono i sei valori che servono.
   Se l'hai chiusa: ingranaggio **Impostazioni progetto** → scheda **Generali**
   → in fondo, **Le tue app** → **Configurazione SDK** → **Configurazione**.

### 3. Attivare l'accesso con Google

1. Menu di sinistra → **Build** → **Authentication** → **Inizia**.
2. Scheda **Sign-in method** → **Google** → attiva l'interruttore.
3. Scegli un'email di assistenza per il progetto → **Salva**.

### 4. Creare il database

1. Menu di sinistra → **Build** → **Firestore Database** → **Crea database**.
2. Scegli la posizione (`eur3 (Europe)` per l'Italia). **Non si può cambiare
   dopo.**
3. Alla domanda sulle regole scegli **modalità di produzione**, non la modalità
   di test.

   La modalità di test lascia il database **scrivibile da chiunque per 30
   giorni**. È comoda solo se pubblichi le regole vere nei minuti successivi
   e se lo fai, non ti è servita a niente. Se invece qualcosa ti distrae, hai
   lasciato un database aperto su internet senza accorgertene.

   Con la modalità di produzione tutto è negato in partenza. La conseguenza è
   che il sito mostra `permission-denied` finché non pubblichi
   `firestore.rules`: un errore visibile e innocuo, invece di una finestra
   aperta e invisibile. Vai quindi subito al passo
   [Pubblicare le regole](#pubblicare-le-regole-di-sicurezza).

### 5. Scrivere il `.env`

```bash
cp .env.example .env
```

Apri `.env` e incolla i sei valori, uno per riga:

```
VITE_FIREBASE_API_KEY=AIza….
VITE_FIREBASE_AUTH_DOMAIN=yet-community.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yet-community
VITE_FIREBASE_STORAGE_BUCKET=yet-community.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123…
```

Poi **riavvia `npm run dev`**: le variabili d'ambiente non hanno hot reload, e
finché non riavvii continuerai a vedere l'avviso "Firebase non è configurato".

### 6. Autorizzare il dominio di produzione, non saltarlo

**Authentication** → **Settings** → **Authorized domains** → **Add domain** →
`<tuo-utente>.github.io`.

È la trappola classica: `localhost` è autorizzato in automatico, quindi il login
funziona benissimo in locale e fallisce **solo** una volta pubblicato, con
l'errore `auth/unauthorized-domain`. Fallo adesso che ci pensi.

> **Le chiavi qui sopra non sono segrete.** Finiscono comunque nel JavaScript
> che il browser scarica: Firebase è progettato così. A proteggere i dati sono
> le regole di sicurezza e la lista dei domini autorizzati, non la segretezza
> dell'`apiKey`. Teniamo `.env` fuori dal repo (è in `.gitignore`) solo per non
> legare il codice pubblico a uno specifico progetto Firebase.

---

## Impostare i 4 admin

Le email degli amministratori vanno scritte in **due posti**, e servono a due
cose diverse:

| File                    | A cosa serve                                              |
| ----------------------- | --------------------------------------------------------- |
| `src/config/admins.js`  | mostrare/nascondere il link "Admin" e la pagina `/admin`   |
| `firestore.rules`       | **impedire davvero** di scrivere le notizie                |

```js
// src/config/admins.js
export const ADMIN_EMAILS = [
  'nome.cognome@gmail.com',
  // … le altre tre
]
```

```
// firestore.rules
function adminEmails() {
  return [
    'nome.cognome@gmail.com',
    // … le stesse tre
  ];
}
```

> ### Modificare solo `admins.js` non protegge niente.
>
> Quel file decide cosa si vede, non cosa si può fare. Chiunque apra la console
> del browser può montare la pagina `/admin` lo stesso. A fermarlo c'è solo
> `firestore.rules`, perché quelle condizioni girano sui server di Google e non
> su un computer che l'utente controlla.
>
> Quindi: **cambiare la lista in `admins.js` senza ri-pubblicare le regole non
> cambia i permessi di nessuno.**

Usa le email **degli account Google con cui quelle persone fanno login**, non un
alias e non l'indirizzo aziendale se poi accedono con un altro. Vanno scritte in
minuscolo (il confronto normalizza comunque, ma tenerle pulite aiuta).

---

## I referenti di città

YET è partita da Torino, e i primi profili da un'altra città sono arrivati da
Roma. Un **referente di città** è chi organizza YET dove sta lui: compare nel
gruppo «Chi organizza» della vetrina con il distintivo **«Organizza Roma»**
invece del semplice «Organizza» dei quattro admin.

L'elenco è uno, in [`src/config/citta.js`](src/config/citta.js):

```js
export const REFERENTI = [
  // Daniele Colasanti, referente di Roma.
  { uid: 'NpHMVMQBDVMp99nL0rhQfdWqbCw2', citta: 'Roma' },
]
```

L'uid si legge dalla console Firebase (**Firestore Database → users**) oppure
dalla barra degli indirizzi aprendo il profilo con l'identificativo interno. La
città scritta qui è anche l'etichetta che si vede a schermo, quindi va scritta
come si vuole leggerla: `Roma`, non `roma`.

### Un referente NON è un admin, ed è il punto

> [!IMPORTANT]
> Questo file **non concede alcun permesso**. Chi è elencato qui resta
> `role: 'member'` nel database e non può scrivere niente più di prima: non
> approva iscrizioni, non pubblica notizie, non gestisce eventi né sponsor, e
> non vede `sponsorRiservato`, cioè quanto paga ogni sponsor.
>
> A differenza di `src/config/admins.js`, **non ha una copia dentro
> `firestore.rules` e non deve averla.** È un'etichetta.

Le altre due strade erano peggiori, e vale la pena sapere perché:

- **Un campo `referente` sul profilo.** Le regole lasciano scrivere a ciascuno
  il proprio documento, e `usersKeysOk()` usa `hasOnly()` proprio per impedire
  campi inventati. Aggiungere `referente` a quella lista vorrebbe dire che
  chiunque può nominarsi referente da solo, perché il documento lo scrive lui.
  Guardarlo con una regola si scontrerebbe poi con i salvataggi interi che manda
  la pagina Join: è lo stesso inciampo già pagato con `status`.
- **La allowlist degli admin.** Dà tutto insieme, comprese le cifre degli
  sponsor. Un referente di città non ha bisogno di niente di tutto questo.

Il prezzo di questa scelta è che aggiungere un referente richiede una modifica
al repo e una pubblicazione, non un clic nel pannello. Con due città è il
compromesso giusto; se un giorno diventano dieci, il posto dove spostarlo è una
collection `citta/{slug}` scrivibile ai soli admin, con la sua regola.

### I filtri per città nella vetrina

Sopra i due gruppi della vetrina c'è una riga di filtri: `TUTTI 32 · TORINO 7 ·
ROMA 3 · GENOVA 2 · MILANO 2`. Il filtro vale per **entrambi** i gruppi, così il
numero scritto sul filtro corrisponde alle tessere che si vedono, e scegliendo
Roma si vede il referente insieme ai membri romani.

La città sta nell'indirizzo: **`/vetrina?citta=roma`** è un link che si può
mandare in giro.

**Una città diventa un filtro solo se ha un referente oppure almeno 2 profili**
(`MINIMO_PER_FILTRO` in [`src/lib/citta.js`](src/lib/citta.js)). Non è
pignoleria: nel database ci sono 13 scritture distinte di `location` e otto
contengono una persona sola. Senza la soglia ci sarebbero tredici filtri, otto
dei quali per una tessera; e una sezione per città sarebbe costata oltre
duemila pixel di sole intestazioni su telefono. Chi resta fuori dalla soglia non
sparisce: si vede sotto `TUTTI`, che è la vista predefinita. La riga stessa
compare solo se ci sono almeno due città da distinguere.

`location` è **testo libero e facoltativo**, e infatti oggi un profilo su tre non
lo ha e uno contiene `londra` in minuscolo. Il raggruppamento normalizza (via
`normalizza()` in [`src/lib/slug.js`](src/lib/slug.js), la stessa funzione che
produce gli indirizzi dei profili), quindi `Roma`, `roma` e ` ROMA ` sono la
stessa città. L'etichetta è la forma più frequente fra quelle scritte dai
membri, con la maiuscola e l'accento preferiti a pari frequenza; quella nel
config vince su tutte.

Un `?citta=` che non corrisponde a nessun filtro ricade su `TUTTI` invece di
mostrare una griglia vuota, che sembrerebbe un guasto.

### Il nome che si legge sulla tessera

Il distintivo dice il nome **del profilo**, non quello scritto in
`config/citta.js`, dove sta soltanto nei commenti: due nomi per la stessa
persona possono divergere, uno no.

Conseguenza pratica: se nel profilo c'è scritto `Daniele`, la tessera dice
`Daniele` e l'indirizzo è `/vetrina/daniele`. Per avere `Daniele Colasanti` e
`/vetrina/danielecolasanti` **deve cambiarlo lui** dalla pagina Join: le regole
limitano gli admin a `status` e `updatedAt` sui profili altrui, quindi nemmeno un
admin può scrivere il nome di un altro.

---

## Pubblicare le regole di sicurezza

Le regole stanno in [`firestore.rules`](firestore.rules). Vanno **pubblicate**:
il file nel repo, da solo, non ha alcun effetto.

> ### L'ordine conta: PRIMA le regole, POI il sito.
>
> Regole e codice del sito devono conoscere gli stessi campi. Se sfasi i due
> rilasci ottieni un `permission-denied` che non parla di permessi:
>
> - **regole vecchie + sito nuovo** → il sito scrive `role` e `status`, che le
>   regole vecchie non ammettono in `hasOnly()`: **ogni salvataggio di ogni
>   utente viene rifiutato**;
> - **regole nuove + sito vecchio** (o semplicemente non ancora ricaricato dal
>   browser) → il sito non manda `status`, e le regole non possono leggerlo dal
>   documento perché non c'è.
>
> Pubblicare **prima le regole** è l'ordine sicuro: è strettamente non
> regressivo, nessun documento che funzionava smette di funzionare. L'inverso
> lascia aperta una finestra in cui il sito è rotto.

**Modo semplice, dalla console:**

1. Console Firebase → **Firestore Database** → scheda **Regole**.
2. Cancella tutto quello che c'è e incolla il contenuto di `firestore.rules`.
3. **Pubblica**.

**Modo da riga di comando:**

```bash
npm install -g firebase-tools
firebase login
firebase init firestore     # solo la prima volta; scegli il progetto esistente
firebase deploy --only firestore:rules
```

> ### Finché non le pubblichi, il sito non legge e non scrive niente.
>
> Con il database creato in **modalità di produzione** (come consigliato sopra)
> ogni operazione è negata in partenza: il feed resta vuoto, il login riesce ma
> il profilo non si salva, e la console mostra `permission-denied`. È il
> comportamento giusto, non un guasto.
>
> Se invece hai scelto la **modalità di test**, hai il problema opposto e
> peggiore: per 30 giorni **chiunque** può scrivere nel tuo database, e allo
> scadere tutto smette di funzionare da solo. In entrambi i casi la risposta è
> la stessa: pubblica le regole adesso, non "quando c'è tempo".

### Le collection, e cosa fanno le regole

| Collection  | Cosa contiene                                    | Chi legge | Chi scrive |
| ----------- | ------------------------------------------------ | --------- | ---------- |
| `users`     | i profili dei membri                             | chiunque, ma **solo gli approvati** | ognuno il proprio; gli admin anche quello degli altri |
| `candidature` | le risposte del modulo di selezione            | l'interessato e gli admin | l'interessato le risposte; gli admin solo `stato`, `note`, `daScrivere`, `contattatoIl` |
| `news`      | le notizie                                       | chiunque  | admin      |
| `meetups`   | gli incontri con data e luogo                    | chiunque  | admin      |
| `media`     | i file caricati, un documento per file           | chiunque  | admin      |
| `gallerie`  | le foto di una serata caricate dal pannello      | chiunque  | admin      |
| `ospiti`    | i nomi della striscia «Ci hanno ospitato»        | chiunque  | admin      |
| `sponsors`  | chi sostiene la community                        | chiunque  | admin      |
| `sponsorRiservato` | quanto ha dato ogni sponsor               | **solo** admin | admin |

Campi principali:

```
users/{uid}   displayName, location, bio, photoURL, socials{linkedin,instagram,other},
              role (admin|member), status (pending|approved|rejected),
              createdAt, updatedAt
news/{id}     title, body, attachments[], authorUid, authorName, createdAt, published
meetups/{id}  title, startsAt (Timestamp), place, body, url, published,
              authorUid, authorName, createdAt
candidature/{uid}
              dataNascita, whatsapp, occupazione, ruolo, fonte, stadioProgetto,
              progettoLink, nPitch, nEventi, eventiQuali, motivazione,
              consensoPrivacy, consensoWhatsapp, stato, createdAt, updatedAt
              + i tre campi che scrive solo chi valuta, e che la persona
                puo' comunque LEGGERE (il documento e' suo):
                note, daScrivere, contattatoIl
              NIENTE PUNTEGGIO: non e' salvato, vedi piu' sotto
media/{id}    dataUrl, contentType, name, width, height, bytes, authorUid, createdAt
gallerie/{id} foto[] (id dentro media), alt[] (una per foto), aggiornatoIl
              la chiave e' l'ID DELL'INCONTRO, non lo slug del resoconto:
              non tutte le serate hanno una pagina di racconto
ospiti/elenco nomi[], aggiornatoIl     un documento solo, l'ordine e' quello
sponsors/{id} nome, url, nota, logoMediaId, ordine
```

La validazione dei campi sta **nelle regole**, non solo nella UI: le lunghezze
massime, l'assenza di campi estranei, `createdAt` che non può essere riscritto.
Il limite della bio a 300 caratteri è imposto lì, non dal contatore della
pagina Join, che è un aiuto per chi scrive e non un controllo.

Tutto il resto: negato.

Una cosa da sapere: **`published: false` nasconde una notizia, non la rende
segreta.** La home filtra le bozze, ma la lettura della collection è pubblica e
chiunque può interrogarla senza quel filtro. Non scrivere in una bozza niente
che non possa diventare pubblico.

---

## Deploy su GitHub Pages

### 1. La base in `vite.config.js`

È `/`, perché il sito sta in cima a un dominio suo. La cambia solo la variabile
`VITE_BASE`, che oggi usa la versione di prova (`VITE_BASE=/prova/`, qui sotto).

Per questo gli indirizzi non si scrivono mai a mano con la barra davanti. Nei
componenti: `import.meta.env.BASE_URL` per i file di `public/`, `<Link>` per le
pagine, `indirizzoIntero()` di `src/lib/base.js` per un link da mandare a
qualcuno.

### 2. I sei secret

**Settings** → **Secrets and variables** → **Actions** → **New repository
secret**, uno alla volta, con gli stessi valori che hai in `.env`:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

(`VITE_FIREBASE_MEASUREMENT_ID` è opzionale.)

### 3. Attivare Pages

**Settings** → **Pages** → **Source**: scegli **GitHub Actions**.

Non "Deploy from a branch": con quella impostazione il workflow builda, carica
l'artefatto e poi il deploy viene rifiutato.

### 4. Il primo push

```bash
git add .
git commit -m "Primo commit del sito YET"
git branch -M main
git remote add origin https://github.com/<utente>/<repo>.git
git push -u origin main
```

L'action parte da sola (scheda **Actions**). Al termine il sito è su
`https://<utente>.github.io/<repo>/`.

Da lì in poi ogni push su `main` ripubblica. Puoi anche lanciarlo a mano da
**Actions** → **Deploy su GitHub Pages** → **Run workflow**: utile dopo aver
cambiato un secret, che da solo non fa ripartire niente.

### La versione di prova, su `/prova`

Il sito nuovo si costruisce in un branch (`claude/sito-yet-1n9u24`) e si guarda
su **yetcommunity.it/prova** prima di decidere se metterlo al posto di quello
vero. Lo pubblica lo stesso workflow: finito il sito vero, prende il branch, lo
costruisce con `VITE_BASE=/prova/` e lo copia in `dist/prova`. Se il branch è
rotto, `/prova` quel giorno non c'è e il resto si pubblica come sempre.

- **Per aggiornarla**: push sul branch, poi **Actions** → **Deploy su GitHub
  Pages** → **Run workflow** da `main`. Il push sul branch da solo non pubblica.
- **I dati sono quelli veri.** La prova legge e scrive lo stesso Firestore: chi
  si candida o modifica il profilo da `/prova` lo fa davvero.
- **Per metterla al posto del sito vero**: si unisce il branch in `main` e si
  cancellano i due passi «Prova» da `.github/workflows/deploy.yml`. Le scritte
  «prova» spariscono da sole: ci sono solo quando la base non è `/`.
- **Per toglierla e basta**: si cancellano i due passi e il branch resta lì.

### 5. Perché gli indirizzi veri funzionano (e cosa succede a un membro nuovo)

GitHub Pages serve file, non ha riscritture: un percorso che non corrisponde a
un file darebbe 404. La ricetta che si trova ovunque è far rimbalzare 404.html
verso index.html conservando il percorso. Funziona per le **persone** e non
risolve niente per i **motori di ricerca**: la prima risposta resta un 404, e a
quel punto Googlebot non indicizza.

Qui il problema è risolto a monte. Dopo il build, `scripts/prerender.mjs`:

1. scrive un file HTML vero per ogni sezione (`dist/eventi/index.html`, …), con
   il suo titolo, la sua descrizione e il suo canonico;
2. **scarica i profili approvati** con l'API REST di Firestore e scrive una
   pagina anche per ognuno di loro (`dist/vetrina/federicofassio/index.html`);
3. scrive un guscio vuoto per `/admin`, `/admin/richieste` e
   `/admin/candidature`, con `noindex` e fuori dalla sitemap;
4. scrive il Cantiere e una pagina per ogni città (`dist/citta/torino/…`), con
   gli stessi numeri che si leggono sulla pagina vera;
5. rigenera `sitemap.xml` con tutti gli altri indirizzi.

Il punto 2 usa la **chiave pubblica**, la stessa che sta nel bundle: quella
lettura ha esattamente i permessi di un visitatore qualunque e vede solo ciò che
le regole già rendono pubblico. Non c'è nessuna credenziale di servizio da
custodire. Se fallisce (rete assente, secret mancanti) il build **prosegue**:
le pagine dei membri sono un miglioramento, non una condizione di
funzionamento, e il log lo scrive.

Il punto 3 non c'entra con i motori di ricerca, ed è un inciampo già pagato:
dentro l'applicazione i link al pannello funzionavano comunque, perché quella
navigazione non esce mai dal browser. Ma **chi scrive `/admin/candidature`
nella barra, chi riceve quel link da un altro admin e chi semplicemente
ricarica la pagina mentre ci sta sopra** chiede quel percorso al server, e lì
un file con quel nome non c'era: 404. Non si vede in locale (il server di
sviluppo serve l'app per qualunque percorso) e non si vede nel build. Si vede
solo in produzione, e solo se si prova a mano. Per questo c'è
`serve-pages.mjs`, qui sotto.

Restano tre casi che un file non possono averlo: **chi viene approvato dopo
l'ultima pubblicazione**, **una città che prima non aveva scritto nessuno** e
**la scheda di una singola candidatura**. Per loro `public/404.html` contiene un
recupero, ristretto alle sole forme `/vetrina/<un-segmento>`,
`/citta/<un-segmento>` e `/admin/candidature/<un-segmento>`: rimbalza su
`…/?p=<nome>`, e `src/main.jsx` rimette l'indirizzo a posto prima che
l'applicazione parta, accettando solo quelle basi. Tutto il resto continua a ricevere un 404
onesto, perché una pagina buona a qualunque indirizzo inventato è un "soft
404" e a lungo andare danneggia l'indicizzazione di quelle vere.

In pratica: **un membro approvato è raggiungibile subito; dopo il primo deploy
successivo la sua pagina diventa anche indicizzabile.** Se vuoi accelerare,
lancia il workflow a mano.

### Provare in locale quello che farà Pages

```bash
npm run build
node scripts/serve-pages.mjs      # http://localhost:4173
```

`vite preview` **non** va bene per questa verifica: serve `index.html` per
qualunque percorso, quindi mostrerebbe tutto funzionante anche se il file non
esistesse. È esattamente il modo in cui il 404 sul pannello è passato
inosservato. `serve-pages.mjs` applica le due regole vere di Pages (cartella →
`index.html`, altrimenti `404.html` **con stato 404**).

---

## Il tema scuro, e la regola di contrasto che sorprende

Il sito e' scuro dal 31 agosto 2026. Non e' una palette nuova: e' la stessa
identita' rovesciata. **Il beige del marchio e' diventato il testo e il nero il
fondo**, e il coral e' rimasto l'accento.

Tutto il CSS usa variabili semantiche (`--bg`, `--ink`, `--surface`, `--line`,
`--muted`), quindi il ribaltamento e' stato un cambio di valori in
`src/styles/theme.css` e nient'altro. E' il motivo per cui vale la pena non
scrivere mai un colore a mano dentro un componente.

I contrasti sono **calcolati con la formula WCAG**, non scelti a occhio:

| Colore | Su `#14120F` | Uso |
| ------ | ------------ | --- |
| `#F2EFE9` testo | 16,3:1 | tutto il testo, AAA |
| `#B5ACA3` attenuato | 8,4:1 | note e didascalie |
| `#E2603C` coral chiaro | 5,3:1 | testo coral, link, riempimenti |
| `#D14A2C` coral del marchio | 4,2:1 | **solo** titoli grandi, icone, bordi |

> ### Sopra un riempimento coral il testo va SCURO, non bianco.
>
> E' controintuitivo e verificato: su `#E2603C` il nero caldo fa **5,32:1**, il
> bianco solo **3,52:1**. Sul tema chiaro era esattamente l'opposto. Da qui
> `--on-coral: #14120f`.

Il coral del marchio a 4,2:1 **non basta per il testo piccolo**. Per quello c'e'
`--coral-text`. Il nome `--coral-dark` e' rimasto come alias per i moduli che lo
usavano gia', ma sul tema scuro il coral "sicuro" e' piu' chiaro, non piu'
scuro: e' l'unico punto in cui un nome mente, ed e' scritto nel file.

Il logo nero sarebbe sparito sul fondo scuro, quindi ne esiste una versione
chiara (`public/logo-light.png`), ottenuta ricolorando **solo i pixel scuri** e
lasciando intatto il coral: e' lo stesso segno, non un logo diverso.

---

## Le frasi, il Cantiere, i Volumi, le città

YET vuol dire «ancora», e il sito ci gioca in due modi: una cosa che non avevi
**ancora** fatto e poi hai fatto si barra (l'apertura, la tessera); una cosa che
manca si dice con «Yet.» in fondo («Non c'è una data. Yet.»).

Quello che cambia sta in tre file di `src/config/`. Si apre il file, si
aggiunge una voce uguale alle altre, push.

### Le frasi dell'apertura: `src/config/frasi.js`

Quattro frasi vere di persone vere, e una vuota per chi legge. Fra `~` c'è
quello che la barra cancella: `~Non~ ho ~ancora~ vinto…` diventa «ho vinto…». In
alto nel file c'è scritto come si aggiunge una frase.

**Prima di mettere una persona nell'apertura le si chiede.** È la prima cosa che
si vede del sito, col suo nome sotto.

### Il Cantiere: `src/config/cantiere.js`

I progetti dei membri: come si chiama, cosa fa in una riga, un risultato se c'è,
un link se c'è, e gli **uid** di chi ci lavora. I nomi, le città e le facce
arrivano dal profilo: qui non si scrivono, così non restano vecchi.

- **Un progetto non compare da solo.** Lo aggiunge uno di voi, leggendo il
  profilo. È una scelta: quello che c'è scritto lo ha letto qualcuno.
- **Se chi ci lavora esce da YET**, il progetto sparisce da solo.
- Sulla home ci sono i primi cinque del file, su `/cantiere` tutti. L'ordine non
  è una classifica e non deve sembrarlo: niente voti, niente punteggi.
- `/cantiere#iceroute` porta a un progetto preciso: è un link che si può mandare.

### I Volumi: `src/config/volumi.js`

Ogni serata ha un numero, come una rivista, e **lo prende dal suo titolo**: un
incontro creato dal pannello come «YET Vol. 5: Pitch Night» è il Volume 5. Lo
stesso format in un'altra città è il 5.1.

Il file dice solo le eccezioni: le serate col numero che nel titolo non c'è (YET
x Wave) e quelle che nel pannello non sono mai state create (Pescara, Genova).

La prossima serata compare da sola quando il pannello ha un incontro con una
data futura. Fino a quel momento al suo posto c'è il numero che verrà, e «Non
c'è una data. Yet.».

### Le città: nessun file

Una città ha la sua pagina da quando qualcuno la scrive nel profilo, o da quando
ci si fa una serata. «Turin» e «Torino» sono la stessa, e chi scrive una regione
(«Calabria») ha la pagina della regione. Le regole stanno in `src/lib/citta.js`.

### La tessera

«Tocca a te», in fondo alla home: chi legge scrive cosa non ha ancora fatto e
scarica un'immagine per le storie. **Non passa da nessun server**: si disegna
nel browser (`src/lib/tessera.js`) e resta lì, nella chiave `yet_tessera` che la
pagina Cookie dichiara.

---

## Gli incontri, e perche' non sono notizie

`/eventi` mostra due cose diverse: in cima gli **incontri**, sotto le
**notizie**.

Un incontro ha una **data futura**, e questo cambia tutto: si ordina al
contrario (prima il piu' vicino, non il piu' recente), si divide fra "in arrivo"
e "gia' fatti", e quando la data passa deve scendere da solo senza che nessuno
lo sposti a mano. Una notizia invece invecchia e basta. Da qui una collection
separata.

Il pannello per crearli sta **in cima alla pagina Eventi**, non in `/admin`, e
si mostra da solo ai soli amministratori. E' li' perche' un incontro si scrive
guardando quelli che ci sono gia': dover cambiare pagina per vedere il risultato
e' il modo piu' sicuro di pubblicare due volte lo stesso.

Tre dettagli che vengono da come la cosa verra' usata davvero:

- Il confronto per decidere se un incontro e' passato e' sull'**inizio del
  giorno**, non sull'istante. Uno delle 18 non deve sparire dai prossimi alle
  18:01 mentre e' ancora in corso.
- Il link **«Iscriviti» compare solo sui prossimi**. Su un incontro gia' fatto
  sarebbe una porta che non porta da nessuna parte.
- La data si salva come **Timestamp**, non come stringa. Come testo non si
  potrebbe piu' ne' ordinare ne' confrontare, e lo si scoprirebbe fra sei mesi.

Se non ci sono incontri, il blocco **non renderizza niente**. Uno stato vuoto ha
senso quando si cerca qualcosa che manca, non in cima a una pagina che ha
comunque altro da mostrare.

### I Volumi leggono due fonti

L'elenco dei Volumi, sulla home, su `/eventi` e nelle pagine delle città, mette
insieme:

- i **resoconti** di `src/config/eventi.js`, che hanno una pagina loro;
- gli **incontri passati** su Firestore, anche quelli che un resoconto non ce
  l'hanno.

Il legame fra le due fonti e' `meetupId`: un incontro che ha gia' il suo
resoconto non esce due volte. Se in un resoconto quel campo resta `null`, la
serata puo' comparire doppia, una per fonte: e' il motivo per cui va compilato.

Una serata senza resoconto **non diventa un link**, perche' non c'e' una pagina
dove portare. La scheda si vede, con la sua foto se e' stata caricata dal
pannello, e se no dice «Niente foto. Yet.».

### La striscia «Ci hanno ospitato»

Sotto le schede, i nomi di chi ci ha ospitato scorrono in un giro continuo. I
nomi si scrivono da **/admin**, sezione «Chi ci ha ospitato»: si aggiungono, si
riordinano con le frecce, si tolgono. L'ordine dell'elenco e' l'ordine sulla
striscia.

Finche' nessuno salva niente, la striscia usa i nomi che stanno nel campo
`ospiti` dei resoconti, che e' quello che mostrava prima. Salvare un elenco
**vuoto** la fa sparire, ed e' l'unico modo per toglierla.

Il giro e' ottenuto ripetendo l'elenco quante volte serve a riempire la riga e
spostando il nastro della larghezza esatta di una copia: a fine corsa la copia
successiva si trova dov'era la prima, quindi il ritorno a zero non si vede. Con
«riduci animazioni» non parte proprio e i nomi vanno a capo.

---

## Le foto degli eventi

Una serata gia' fatta ha la sua pagina: `/eventi/<slug>`, con la copertina
grande, i fatti in fila, il racconto e la galleria. E' la pagina che si
condivide, ed e' la ragione per cui esiste tutto il resto di questa sezione: un
club che ha fatto due serate e non ne mostra una foto sembra un club che le ha
soltanto in programma.

### Aggiungere le foto di una serata

```bash
mkdir -p foto-originali/torino-connect-vol1
# copiaci dentro gli scatti
npm run foto
```

Poi una voce in `src/config/eventi.js` con lo **stesso slug**, e i testi
alternativi in `src/data/gallerie.json`. Fine.

Tre convenzioni, tutte nel nome dei file:

- il file che si chiama **`copertina`** diventa la foto grande in cima; se non
  c'e', viene preso il primo in ordine alfabetico;
- per decidere l'ordine della galleria si **numerano** i file: `01-`, `02-`;
- il **nome della cartella e' l'indirizzo**. `torino-connect-vol1` diventa
  `/eventi/torino-connect-vol1`, e una volta pubblicato non si cambia piu' o si
  rompono i link gia' condivisi.

### Cosa fa `npm run foto`

Genera due misure in WebP per ogni scatto, 800 e 1600 px di lato lungo, piu'
2400 per la sola copertina, e riscrive `src/data/gallerie.json`.

Due misure e non una perche' con `srcset` il telefono scarica la 800 e il
portatile la 1600: una misura sola vuol dire o spedire 1600 px a uno schermo da
390, cioe' quattro volte i pixel che servono, o mostrare una foto sgranata sul
desktop.

Fa anche due cose in silenzio che vale la pena sapere:

- **ruota** secondo l'orientamento EXIF, altrimenti le verticali scattate col
  telefono escono coricate;
- **butta via tutti i metadati**, e non e' estetica: le foto dei telefoni
  contengono le coordinate GPS, e pubblicarle significherebbe mettere online
  l'indirizzo esatto di un posto dove c'erano dei minorenni.

### Perche' le foto stanno nel repo e non su Firestore

Il sito ha gia' un modo di caricare immagini dal pannello: gli allegati alle
notizie, salvati dentro Firestore come data URL. Per una galleria non regge, e
sono numeri non opinioni:

| | nel repo, via GitHub Pages | dentro Firestore |
| --- | --- | --- |
| peso per foto | 50-200 kB | 900 kB |
| una pagina da 10 foto | ~500 kB (caricamento pigro) | 9 MB, tutti subito |
| letture del database | zero | una per foto, a ogni visita |
| tetto sul piano gratuito | nessuno in pratica | 1 GiB, cioe' ~1000 foto per sempre |

Un evento completo pesa circa 2,5 MB nel repo. Venti serate l'anno fanno 50 MB:
si sta larghi per anni.

Il prezzo e' che le foto le carica **chi ha accesso al repo**, non un admin
qualunque dal pannello. Per le gallerie e' un vantaggio: e' la selezione a
farle sembrare professionali, e dieci foto scelte battono quaranta scattate col
telefono.

Gli **originali non entrano nel repo** (`foto-originali/` e' in `.gitignore`).
Un JPEG da fotocamera pesa 4-8 MB e git non dimentica: resterebbero nella
storia per sempre anche cancellandoli dopo.

### Perche' il testo del resoconto sta in un file e non su Firestore

`src/config/eventi.js`, accanto alle foto. Su Firestore resta l'elenco degli
incontri, che serve ancora: e' da li' che escono i **prossimi**, che cambiano
spesso e che gli admin devono poter aggiornare senza toccare il codice.

Un resoconto e' un'altra cosa: e' archivio, non cambia piu', e tenerlo nel
bundle significa che la pagina si disegna **prima che Firebase risponda**, che
il prerender puo' scrivere il titolo dentro l'HTML (quindi l'anteprima su
WhatsApp funziona), e che si vede anche quando il browser blocca Firestore
(succede, vedi [Problemi comuni](#problemi-comuni)).

Il legame fra un incontro e il suo resoconto e' il campo **`meetupId`**, cioe'
l'identificativo del documento su Firestore. Per identificativo e non per
titolo, perche' un titolo qualcuno lo corregge: e' successo davvero, su
Firestore l'incontro di Torino si chiama ancora «YET - Contact Vol.1» con
*Contact* al posto di *Connect*. Quando c'e' un resoconto, **il titolo giusto lo
prende da li'**, non da Firestore.

**La regola, per non ritrovarsi due verita' sullo stesso evento:** quando un
incontro finisce e ha le foto, il resoconto diventa la versione buona e la
scheda su Firestore va accorciata a due righe. Il testo lungo con la scaletta
oraria («17:30 arrivo, 18:00 aperitivo») non serve piu' a nessuno una volta che
la serata e' passata, e infatti l'elenco lo nasconde da solo quando trova un
resoconto.

### Le foto dei minorenni

Il club va dai 16 ai 23 anni, quindi **alcuni sono minorenni**. Pubblicare foto
in cui si riconoscono richiede il consenso di chi esercita la responsabilita'
genitoriale. Serve una riga da spuntare all'iscrizione all'evento e un paragrafo
nella pagina Privacy. Va fatto **prima** che le foto siano online, non dopo.

---

## Il movimento, e le due regole che non si toccano

Le animazioni sono poche di proposito: sono il punto in cui un sito scivola nel
"sembra fatto da un generatore". Quelle che ci sono servono al contenuto.

### 1. Senza JavaScript il contenuto si vede

Uno stato nascosto lo applica **il JavaScript**, non e' mai il default del CSS.
Scrivere `opacity: 0` in un foglio di stile e toglierlo con gli script significa
che un errore di rete lascia la pagina con tutto il testo presente e invisibile.
Cosi' il caso peggiore e' che il contenuto compaia senza animazione.

### 2. Con «riduci animazioni» non si muove niente

Non meno: **niente**. `prefersReducedMotion()` in `src/lib/motion.js` fa uscire
subito ogni effetto, e ogni foglio di stile ha comunque la sua
`@media (prefers-reduced-motion: reduce)` come seconda rete. Le regole di
accessibilita' si scrivono due volte.

### Cosa si muove

- **La barra** passa sulla frase dell'apertura, e poi la frase cambia. Si ferma
  con un bottone, e si ferma da sola quando non si vede.
- **Una scheda diventa la sua pagina**: la foto cresce fino al profilo, il nome
  di una città fino al titolo, il numero di un Volume fino al racconto. Lo fa il
  browser con le View Transitions, e come si aggiunge a un altro posto è
  scritto in cima a `src/lib/passaggio.js`. Dove il browser non lo sa fare il
  link è un link.
- **La striscia** di chi ci ha ospitato.

Niente contatori che salgono, niente parallasse, niente blocchi che entrano
scorrendo: c'erano, e sono stati tolti.

### Una trappola trovata a caro prezzo

**Le animazioni CSS battono gli stili inline.** Un'animazione d'entrata che
finiva con `transform: scale(1)` e `animation-fill-mode: both` teneva quel
valore per sempre e annullava un altro effetto, senza nessun errore in console.
La soluzione e' `backwards` invece di `both`, che applica lo stato iniziale ma
non trattiene quello finale.

---

## Allegati alle notizie

Da `/admin`, sotto il corpo di ogni notizia, c'è il riquadro **Allegati**: si
incolla un indirizzo e si aggiunge. Massimo 8 per notizia.

- Gli indirizzi che finiscono in `.jpg`, `.png`, `.webp`, `.gif`, `.avif`,
  `.svg` diventano **immagini** e vengono mostrate dentro la notizia, in
  griglia, cliccabili per aprirle a dimensione piena.
- Tutto il resto diventa un **link**, elencato sotto al testo.
- Il tipo si può forzare con «Tratta come immagine / Tratta come link»: serve
  per le immagini servite da un CDN senza estensione nell'URL, e per le foto
  enormi che è meglio non caricare dentro la pagina.

### Sono ammessi solo `http` e `https`

Un URL finisce dentro un attributo `href` o `src`. Uno schema come
`javascript:` in un href è codice che parte al clic, è il classico XSS.
Vengono quindi rifiutati `javascript:`, `data:`, `file:` e gli indirizzi senza
schema.

Il controllo è fatto **due volte**, ed è voluto: quando si salva *e* quando si
mostra. La seconda è quella che conta davvero, perché è l'unica che protegge
anche i dati scritti prima che questa validazione esistesse, o inseriti a mano
dalla console Firebase. La logica sta tutta in `src/lib/attachments.js`, usata
sia dall'editor sia dalla pagina che li mostra, così le due non possono
divergere.

Nelle regole il controllo si ferma a «è una lista e non supera 8 elementi»:
le Security Rules non sanno iterare una lista, non esiste un «per ogni
elemento». Regge lo stesso perché su `news` scrive **solo un admin in
allowlist**: il rischio non è l'estraneo che inietta dati, è l'amministratore
che sbaglia.

### Caricare foto e file dal dispositivo

Nell'editor degli allegati c'è **«Carica una foto o un file»**: si sceglie dal
telefono o dal computer e finisce dentro la notizia. Immagini (JPEG, PNG, WebP,
AVIF) e PDF. Nessuna configurazione, nessun costo, nessuna carta.

#### Come funziona, e perché così

Firebase Storage, il posto naturale per i file, **non è disponibile sul piano
Spark**: dal 3 febbraio 2026 un progetto senza carta collegata non ha accesso a
nessun bucket. Quindi i file finiscono in Firestore.

Ma un documento Firestore non può superare **1 MiB**, e una foto da telefono ne
pesa dieci. Da qui le due scelte che reggono tutto:

1. **Le immagini vengono compresse nel browser** prima di partire
   (`src/lib/imageCompress.js`): ridimensionate a 2000px di lato lungo e
   riesportate in WebP, abbassando la qualità solo se serve.

   Misurato: una foto da **12 MP (2 MB) diventa 279 KB** mantenendo 2000×1500,
   in mezzo secondo.

2. **Ogni file sta in un documento suo**, nella collection `media`. Se stessero
   dentro la notizia, quel megabyte andrebbe diviso fra il testo e tutte le
   foto, una sola immagine grande non lascerebbe posto nemmeno al titolo.
   Separandoli, **ognuna ha il suo megabyte** e una notizia può averne quante
   ne servono. In più la home scarica l'elenco delle notizie senza tirarsi
   dietro le immagini: il testo compare subito, le foto un attimo dopo.

#### Cosa ci perdi, detto chiaro

Le immagini sono ricodificate **con perdita**: quello che si carica non è più
l'originale e non si recupera. Per le foto di un incontro va benissimo. Per
un'immagine che deve restare nitida a schermo intero, no, in quel caso conviene
ospitarla altrove e allegarne l'indirizzo, che continua a funzionare.

I **PDF non si comprimono**: passano solo se stanno sotto circa 650 KB. Sopra,
il messaggio lo dice con il numero in mano e suggerisce Drive.

#### Se un giorno colleghi una carta

Con il piano Blaze, Firebase Storage toglie ogni limite: PDF di qualsiasi peso,
immagini a piena risoluzione, CDN. Il codice per usarlo **non è nel repo**: era
stato scritto, ma non essendo più collegato a nulla sarebbe rimasto lì a
marcire senza che nessuno lo eseguisse mai. Si trova nella storia di git
(`git log --diff-filter=D -- src/lib/storage.js`) e comunque riscriverlo è
mezz'ora.

Attenzione, se lo fai: la soglia gratuita dei bucket `.firebasestorage.app` vale
**solo per `us-central1`, `us-east1`, `us-west1`**. In Europa si paga dal primo
byte, e la regione non si cambia dopo.

---

## Iscrizione con approvazione

Chi si iscrive **non compare subito** fra i membri: il profilo nasce in stato
`pending` e resta invisibile finché uno dei quattro amministratori non lo
approva da `/admin` → «Richieste di iscrizione».

### Cosa e' obbligatorio nel modulo

Nome, **citta'** e **presentazione**, piu' tutte le domande di selezione (data
di nascita, WhatsApp, le sei a scelta singola, il perche', i due consensi). La
citta' e la bio sono diventate obbligatorie il 25 ottobre 2026: senza, una
tessera in vetrina non dice niente a chi la apre, e i filtri per citta' non
hanno niente da filtrare.

Restano **facoltativi** i tre campi di «Cosa fai» (cosa stai costruendo, cosa
cerchi, cosa sai fare), il link al progetto, l'elenco degli eventi, la foto e i
contatti. Sono quelli che aggiungono, non quelli che reggono la tessera.

Il controllo e' nel modulo, non nelle regole: una citta' vuota non e' un
problema di sicurezza, e un profilo vecchio salvato quando il campo non era
obbligatorio resta valido. Chi lo riapre, pero', deve compilarlo per poter
salvare.

### Cosa lo rende una barriera vera e non una formalità

Sono tre righe in `firestore.rules`, e vale la pena conoscerle perché ognuna
chiude un modo diverso di aggirare l'approvazione:

| Regola | Cosa impedisce |
| ------ | -------------- |
| in creazione `status == 'pending'` | auto-approvarsi al primo salvataggio |
| in modifica `status == stored().status` | promuoversi da soli dopo, con una richiesta scritta a mano |
| l'admin può cambiare `affectedKeys().hasOnly(['status','updatedAt'])` | che un admin riscriva la bio di qualcun altro mentre approva |

E la lettura pubblica è concessa **solo** ai profili approvati: chi è in attesa
lo vedono lui stesso e gli amministratori. Una richiesta rifiutata non lascia
in giro il nome di chi l'aveva fatta.

> Conseguenza tecnica da non dimenticare: `listUsers()` **deve** filtrare su
> `where('status','==','approved')`. Firestore non filtra i risultati in base
> alle regole, pretende che la query sia costruita in modo che ogni risultato
> le soddisfi. Senza quel `where` la query viene rifiutata in blocco, non
> ridotta. Se un giorno vedi `permission-denied` sulla pagina Vetrina, guarda
> lì per primo.

Gli **admin nascono già approvati**. Non è una scorciatoia: se dovessero passare
dalla propria coda, al primo avvio non ci sarebbe nessuno ad approvare il primo
di loro.

### Le due mail dell'iscrizione

Quando qualcuno manda la candidatura partono due messaggi: **uno a
`info.yetcommunity@gmail.com`**, con nome e indirizzo e il link al pannello, e
**uno a chi si è iscritto**, che conferma che è arrivata. Quando poi un admin
preme **Conferma** nel pannello ne parte una **terza**, «sei dentro», alla
persona confermata.

**Per la terza lo script si tiene l'indirizzo.** Il giorno dell'iscrizione lo
salva nelle *proprietà dello script* (dentro l'account di YET, insieme a nome e
lingua), e non nel database: i profili li legge chiunque e l'informativa
promette che l'email lì non ci finisce. Al momento della conferma il sito gli
passa soltanto l'identificativo della persona e il token dell'admin; lo script
controlla che chi chiama sia **fra gli amministratori** (la lista sta in cima
allo script, la stessa di `firestore.rules`) e scrive all'indirizzo che si era
tenuto. Chi si è iscritto **prima** che le mail esistessero quell'indirizzo non
gliel'ha mai dato: in quel caso il profilo va comunque nel sito, e il pannello
dice di avvisare la persona a mano. Le risposte di
selezione non viaggiano per mail: restano nel database e si leggono dal
pannello, dietro l'accesso. Una casella di posta è il posto sbagliato per una
data di nascita e un numero di telefono.

**Perché serviva un pezzo in più.** Mandare una mail vuole del codice che giri
da qualche parte che non sia il browser di chi si iscrive: una chiave SMTP
messa nel sito la legge chiunque apra il codice, e diventa un modo per spedire
posta a nome vostro. Su Firebase quel codice sarebbero le Cloud Functions, che
il piano gratuito Spark non ha. Quindi il server è **Google Apps Script**:
gratis, senza carta di credito, e la mail parte dalla casella Gmail vera di
YET, quindi le risposte tornano dove devono e non finisce nello spam come
succede con un mittente inventato.

Il codice sta in [`scripts/posta.gs`](scripts/posta.gs), **non gira dentro il
sito** ed è nel repo solo per non perderlo e per poterne leggere la storia.

#### La regola che non si tocca

L'indirizzo dello script è pubblico: chiunque lo trovi nel bundle può
chiamarlo. Quello che lo rende innocuo è una regola sola:

> **Chi chiama non sceglie niente.**

Il sito manda soltanto un **token di accesso** e la lingua. I destinatari li
decide lo script — l'indirizzo di YET, più quello scritto *dentro* il token —
e il testo pure. Non accetta né un indirizzo, né un oggetto, né una riga di
messaggio. Il token non viene letto ma **verificato chiamando Google**: un
token si scrive a mano in dieci secondi, mentre la verifica dice se è stato
emesso davvero dal vostro progetto Firebase e se non è scaduto.

Il giorno in cui qualcuno aggiunge un parametro `testo` per comodità, quello
script diventa un megafono per spammer. Sta scritto anche lì dentro, in cima.

#### Pubblicarlo, una volta sola

1. Vai su [script.google.com](https://script.google.com) **con l'account
   `info.yetcommunity@gmail.com`**, non con il tuo: la mail parte da chi
   possiede lo script.
2. *Nuovo progetto*, chiamalo «Posta YET». Cancella il contenuto di `Codice.gs`
   e incolla tutto `scripts/posta.gs`.
3. In cima al file, al posto di `INCOLLA-QUI-VITE_FIREBASE_API_KEY`, metti il
   valore di `VITE_FIREBASE_API_KEY`. Non è un segreto (sta già nel bundle):
   serve a dire *quale progetto*, così un token emesso da un altro progetto
   Firebase viene rifiutato.
4. *Distribuisci* → *Nuova distribuzione* → tipo **App web**. Esegui come
   **me**, accesso **Chiunque**. «Chiunque» è obbligatorio, perché a chiamarla
   è il browser di chi si iscrive, e non è un buco: senza un token valido lo
   script non manda niente.
5. Google chiede l'autorizzazione a mandare posta a tuo nome: dagliela. La
   prima volta passa da «Avanzate → Vai a Posta YET», perché l'app non è
   verificata — è tua, va bene così.
6. Copia l'**indirizzo della web app** (finisce in `/exec`) e mettilo in due
   posti: `VITE_URL_POSTA` nel tuo `.env`, e un secret con lo stesso nome su
   GitHub (*Settings → Secrets and variables → Actions*).

**Quando cambi lo script** — e succede: la terza mail è arrivata dopo —
riincolla tutto il file **rimettendo la chiave Firebase in cima**, poi
*Distribuisci → Gestisci distribuzioni → matita → Versione: Nuova*. Se invece crei una distribuzione nuova l'indirizzo cambia, e
va aggiornato anche in `.env` e nel secret.

#### Controllare che funzioni, senza mandare niente

Appena pubblicato, prima ancora di toccare `.env`:

```bash
curl -s -X POST '<il tuo indirizzo /exec>' \
  -H 'Content-Type: text/plain' \
  -d '{"idToken":"inventato"}'
```

Deve rispondere `{"ok":false,"errore":"token non valido"}`. Se risponde così
sono vere tre cose insieme: l'indirizzo è vivo, l'accesso è su «Chiunque», e la
verifica del token funziona davvero. E non è partita nessuna mail, perché il
token non valeva niente.

Se invece torna una pagina HTML di login, l'accesso è rimasto su «Solo io»:
rifai la distribuzione. Se torna `errore interno`, apri *Esecuzioni* nella
barra di Apps Script: lì c'è il motivo per esteso, quasi sempre la chiave
Firebase lasciata com'era.

La prova vera è l'ultima e si fa in due minuti: metti `VITE_URL_POSTA` nel
`.env`, `npm run dev`, e iscriviti con un tuo secondo account Google. Devono
arrivare due mail, una a info e una a quell'account.

#### Cosa succede se non lo fai

Niente di rotto. Senza `VITE_URL_POSTA` il sito non manda nessuna mail e tutto
il resto funziona identico: le candidature arrivano nel pannello, che è il
posto dove vivono davvero. La mail è un avviso, non il dato.

#### I limiti, e cosa non aspettarsi

Un account Gmail normale manda **100 destinatari al giorno**. Qui ogni
iscrizione ne consuma due, quindi si sta larghi fino a una cinquantina di
iscrizioni in un giorno solo. Oltre, lo script smette e scrive l'errore nel
registro delle esecuzioni (*Esecuzioni*, nella barra di Apps Script): le
candidature continuano ad arrivare lo stesso.

Lo script si lascia chiamare **una volta ogni sei ore per persona**. Il sito lo
chiama solo alla prima candidatura, ma il sito non è l'unico che può chiamarlo:
senza quel freno, chi ha un account valido potrebbe riempire di posta la vostra
casella e la propria.

E se la mail non parte, **l'iscrizione non fallisce**: la candidatura è già
salvata quando la chiamata parte, e un errore della posta mostrato a schermo
sarebbe una persona convinta di non essersi iscritta, che riprova e riscrive
tutto. Si perde un avviso, non una candidatura.

#### L'informativa privacy

È già aggiornata: dice che le due mail partono, che a mandarle è Apps Script
con Gmail, e che le risposte di selezione non ci viaggiano dentro. Se un domani
cambi il modo di mandarle, quella pagina va cambiata insieme al codice.

### Il campo `role`

Serve alla sezione «Chi organizza» della pagina Vetrina. È scritto dal client ma
non deciso dal client: le regole pretendono che corrisponda esattamente
all'esito del confronto fra l'email del token e la allowlist, quindi chi non è
in lista e prova a salvarsi `role: 'admin'` si vede rifiutare l'intera
scrittura.

Esiste perché i documenti `users` **non contengono l'email**, l'informativa
privacy promette che non venga mai pubblicata, e senza un campo apposta la
pagina non avrebbe modo di distinguere gli organizzatori dagli altri.

Se aggiungi qualcuno alla allowlist mesi dopo la sua iscrizione, il suo `role`
viene riallineato da solo al primo accesso successivo (`reconcileUserRole` in
`src/lib/db.js`).

---

## Le domande di selezione, e il punteggio

Vengono dal form che Greta aveva scritto a parte, in
[gretadall/Diventa-uno-Yets](https://github.com/gretadall/Diventa-uno-Yets):
una applicazione Next.js con Supabase, su Vercel. Qui sono rimaste le
domande ed e' sparito tutto il resto, perche' il sito aveva gia' l'accesso
con Google, il suo database e la sua approvazione. Tenere in piedi due
applicazioni per fare la stessa cosa vuol dire avere due elenchi di persone
che prima o poi non combaciano.

**Il form e' uno solo.** Si accede con Google, si scrive la propria
presentazione (quella che poi si vede in vetrina) e si risponde alle domande
di selezione, tutto di seguito. Si manda una volta e basta.

**Le risposte finiscono in due posti diversi**, ed e' la cosa piu'
importante da sapere:

| Dove | Cosa | Chi lo legge |
|---|---|---|
| `users/{uid}` | nome, foto, citta', bio, link | chiunque, e' la vetrina |
| `candidature/{uid}` | data di nascita, WhatsApp, risposte, consensi | l'interessato e gli admin |

Due collection e non piu' campi nello stesso documento, perche' `users` lo
legge il mondo intero. Dentro le candidature ci sono una data di nascita e un
numero di telefono: l'unica cosa che puo' proteggerli e' una regola di
sicurezza, e le regole ragionano per documento.

### Il pannello delle candidature

Il bottone **«Apri le candidature»** è la prima cosa di `/admin`, prima di
tutto il resto: porta a `/admin/candidature`, e da lì alla scheda di ognuna.

**Si approva da lì, non dalla coda.** Nella scheda ci sono due tasti e due
soltanto:

- **Conferma Community Plus** mette il profilo **nel sito** (scrive
  `users/{uid}.status = 'approved'`, cioè quello che decide la vetrina), segna
  la candidatura come accettata e manda alla persona la mail «sei dentro»;
- **Escludi** lo toglie (`status = 'rejected'`).

Si può cambiare idea quando si vuole. Il profilo si scrive *prima* della
candidatura, di proposito: è la metà che si vede, e se la seconda scrittura
fallisce la persona è comunque dove deve stare.

**L'esito che il pannello mostra si legge dal profilo**, non dalla
candidatura. Così non può dire «confermato» di qualcuno che in vetrina non c'è.
Ed è il caso di chi è stato confermato **prima del 6 novembre 2026**: allora
Conferma scriveva solo la candidatura e lasciava il profilo in attesa, cioè
fuori dal sito. Quelle persone adesso compaiono come «non ancora deciso», che
è la verità, e un clic su Conferma le mette dentro.

Prima c'erano anche «Conferma Solo event» e le etichette Plus, Event e Da
valutare: sono sparite perché non servivano a decidere niente. Chi ha
`eventi` nello stato della candidatura resta un documento valido, solo che
nessun tasto lo scrive più.

**La coda delle richieste** (`/admin/richieste`) non sta più in cima a
`/admin`, dove andava scorsa tutta ogni volta, ma la pagina resta, con un link
sotto il bottone: serve ai profili che una candidatura non ce l'hanno, quelli
nati prima delle domande di selezione, che altrimenti non avrebbero un posto
da cui essere approvati.

**L'elenco** ha in cima sei numeri (totale, da scrivere, nel sito, esclusi,
under 16, quanti sono senza LinkedIn), poi i filtri — testo su nome, numero e
città, scritto o no, esito, fascia d'età, senza LinkedIn — e infine le schede.
I filtri si applicano mentre scrivi: il bottone «Filtra» è lì per chiudere la
tastiera sul telefono, non perché senza non filtri niente.

**«Le ho scritto» è UNA spunta**, sulla riga e nella scheda: «Da scrivere»
finché non è spuntata, «Scritto su WA» dopo. Scrive insieme il promemoria
(`daScrivere`) e la data dell'ultimo contatto (`contattatoIl`). Prima erano due
controlli, la spunta e un tasto «Segna come contattato», che scrivevano due
campi diversi e potevano dire cose opposte.

**«Scarica CSV»** tira giù i contatti di un esito alla volta: nome, WhatsApp,
città, Instagram, LinkedIn. **Dentro non ci sono né il punteggio né le note**:
un CSV si gira per WhatsApp senza pensarci.

**Il numero della home** è: profili approvati **+ 79**, le persone che sono nel
gruppo WhatsApp ma sul sito no. Il 79 è in `src/config/gruppo.js`, fissato il 19
novembre 2026 (145 nel gruppo, 66 profili). Ogni profilo approvato fa salire il
numero di uno. **Da riguardare a maggio 2027**: chi del gruppo si iscrive viene
contato due volte, quindi col tempo il numero cresce più del vero.

**Il gruppo WhatsApp** è anche una sezione chiusa in cima all'elenco, dove si
incollano i **numeri di telefono** del gruppo. Servono solo lì: chi del gruppo
si è già candidato prende il badge «Nel gruppo», e chi no finisce in un elenco
con il link per scrivergli. Stanno in `gruppo/numeri`, leggibile **solo dagli
admin**, e non compaiono su nessuna pagina pubblica: quelle persone sono
entrate in un gruppo, non si sono iscritte al sito.

**La scheda** (`/admin/candidature/<uid>`) ha un indirizzo suo, quindi si
manda a un altro admin. **Il punteggio lì non compare**, né sulle righe
dell'elenco: chi decide non lo usava, e le quattro cose che misura sono già
nelle risposte, dette con le parole della persona. Il calcolo resta in
`src/lib/punteggio.js` e si vede ancora nella coda delle richieste. Le **risposte** non si possono cambiare: sono quello
che la persona ha detto, e le regole non lasciano che un admin le riscriva.

**Le note le puo' leggere anche la persona di cui parlano.**
`candidature/{uid}` e' leggibile dall'interessato — e' il suo documento, e
sotto il GDPR deve esserlo — quindi le note che scrivi li' dentro non sono
private. Le regole gli impediscono di *cambiarle*, non di *vederle*. Sta
scritto anche sotto il campo, nella pagina, perche' nessuno legge il README
mentre prende appunti al telefono.

**Niente email, e non e' una dimenticanza.** I documenti `users` non la
contengono (l'informativa promette che non finisca in vetrina) e Firebase
Authentication non lascia leggere l'indirizzo di un altro da un sito senza
server. Si scrive su WhatsApp, che e' il canale che la persona ha autorizzato
mandando la candidatura.

**Quanto costa aprirla.** La pagina legge tutte le candidature e tutti i
profili, e i profili si portano dietro la foto come data URL: oggi e' sotto
il megabyte, e lo paga solo un admin, una volta per apertura. Il giorno in
cui fosse troppo, la strada non e' alleggerire questa lettura: e' smettere di
tenere le foto dentro i documenti.

### Il punteggio non e' nel database

Quattro criteri da un punto: ha presentato piu' di una volta, sta costruendo
il prodotto o ha gia' utenti, e' stato ad almeno un evento, vuole fare o sta
gia' facendo impresa. Da tre in su la scheda propone di accettare.

**Il punteggio non viene mai salvato.** Nel form originale lo calcolava il
server, apposta perche' il candidato non lo vedesse. Questo sito un server non
ce l'ha: e' statico su GitHub Pages e Firebase sta sul piano gratuito, quindi
niente Cloud Functions. Qualunque numero fosse scritto nel documento, chi si e'
candidato se lo leggerebbe dalla console del browser in dieci secondi.

Quindi il punteggio lo calcola il **pannello**, mentre tu guardi la scheda, e
muore quando chiudi la pagina. La proprieta' che contava resta in piedi senza
un server: non c'e' niente da leggere, perche' non c'e' niente di scritto.

Il prezzo e' che non si puo' ordinare per punteggio con una query: va
calcolato su quelle che hai gia' letto. Con i numeri di un club non si sente.

Se tocchi i criteri o la soglia, stanno tutti in
[`src/lib/punteggio.js`](src/lib/punteggio.js). **Non passare mai il risultato
di `calcolaPunteggio()` a una funzione che scrive su Firestore.**

### Chi ha meno di 16 anni

Non viene rifiutato: la candidatura arriva come le altre e la scheda mostra
l'eta'. Mentre compila, pero', gli compare un avviso che dice che prima di
farlo entrare dovete parlare con chi e' responsabile per lui. Il consenso di
un genitore non e' una casella da spuntare dentro un form.

### Il gruppo WhatsApp si vede solo da dentro

Il riquadro "entra nel gruppo" e la voce nel piede compaiono solo a chi ha il
profilo `approved`. Chi sta ancora aspettando una risposta non li vede, ed e'
voluto: in attesa non si e' dentro. Il filtro sta in un punto solo,
`useSocials()` in [`src/lib/socials.jsx`](src/lib/socials.jsx), e da li'
passano tutti e sei i punti che mostravano quel canale.

**Due cose che questo NON fa**, e vanno sapute:

1. **Il link gia' uscito resta valido.** Nasconderlo adesso non lo disattiva:
   chi se l'era salvato entra lo stesso. Per chiudere davvero va reimpostato
   da WhatsApp (Info gruppo, Invita tramite link, Reimposta link) e il nuovo
   va incollato in `src/config/socials.js`.
2. **Il link sta nel bundle JavaScript.** Non compare nelle pagine statiche
   generate, quindi i motori di ricerca non lo vedono, ma viene spedito a
   chiunque apra il sito: chi apre gli strumenti per sviluppatori lo trova.
   Il filtro ferma chi naviga, non chi cerca.

   Per renderlo davvero riservato il link andrebbe spostato su Firestore, in
   una collection leggibile solo da chi e' approvato, come gia' si fa per
   `sponsorRiservato`. Non e' stato fatto perche' richiede di popolare il
   documento a mano prima che il riquadro torni a funzionare, e nel frattempo
   sparirebbe anche ai membri.

### Admin e superadmin

Con questa parte sono cambiate le regole di sicurezza, e **vanno
ripubblicate a mano** (vedi [Pubblicare le regole](#pubblicare-le-regole-di-sicurezza)):
cambiare il file nel repo non ha nessun effetto sul database.

Cosa e' cambiato:

- **Un admin** adesso puo' sistemare il profilo di un membro, non solo
  approvarlo o rifiutarlo. Serviva: ci sono foto profilo che puntano a
  indirizzi scaduti e la persona che dovrebbe rimetterle a posto non torna sul
  sito da mesi. Non puo' pero' toccare il profilo di un altro admin, e non puo'
  cambiare il ruolo a nessuno.
- **Il superadmin** e' uno solo, ed e' l'email in `superadminEmails()` dentro
  `firestore.rules`. Puo' modificare chiunque, admin compresi.

Una cosa che sembra vera e non lo e': il campo `role` su un profilo e'
un'**etichetta**, non un permesso. Chi puo' fare cose da admin lo decide la
lista di email nelle regole. Scrivere `admin` nel documento di qualcuno non
gli da' nessun potere.

---

## Privacy, cookie e cosa devi compilare

Il sito ha due informative, raggiungibili dal footer di ogni pagina:
`/privacy` e `/cookie`. Non sono un modello copiato: descrivono quello che il
codice fa davvero, riga per riga.

### Perché non c'è il banner dei cookie

Le linee guida del Garante (2021) chiedono il consenso preventivo solo per i
cookie di **profilazione** e per i tracciamenti non necessari. Per quelli
**tecnici** basta l'informativa.

Qui non c'è niente della prima categoria: nessuna statistica, nessuna
pubblicità, nessun widget di terzi. E i caratteri tipografici sono
**impacchettati nel sito** (`@fontsource/inter`) invece di essere chiesti al CDN
di Google: aprire una pagina non comunica l'IP di nessuno a terzi. Da qui la
scelta di mettere l'informativa e non il banner.

> **Se aggiungi Google Analytics, un pixel, una mappa incorporata o un video di
> YouTube, questo ragionamento cade** e il banner con consenso preventivo
> diventa obbligatorio. Aggiornare anche `/privacy` e `/cookie`, non solo il
> codice.

### Il diritto di cancellazione è implementato, non solo promesso

Nella pagina Join, in fondo, chi ha un profilo trova "Cancella il mio profilo":
rimuove il documento Firestore **e** l'account Firebase, con conferma a due
passi. Lo permettono già le regole (`allow delete: if isOwner(uid)`).

Un dettaglio: Firebase rifiuta di cancellare un account con un accesso vecchio
di ore (`auth/requires-recent-login`). In quel caso il profilo pubblico viene
comunque rimosso, la parte che conta, e all'utente viene detto di rientrare e
ripetere l'operazione per togliere anche l'account.

---

## Dove stanno i dati, e come non perderli

### Il deploy non tocca i dati

Sono due posti separati, ed è la cosa più utile da sapere:

| Cosa | Dove sta | Cosa succede a ogni deploy |
| ---- | -------- | -------------------------- |
| Codice del sito | GitHub → GitHub Pages | viene sostituito |
| Profili e notizie | Firestore (Google) | **non viene toccato** |

Puoi ripubblicare il sito cento volte, tornare a un commit vecchio, sbagliare
un merge: i dati restano dove sono. Il codice non li contiene e non li
sovrascrive. L'unica cosa che agisce sui dati sono le **regole**, e anche
quelle possono al massimo bloccare l'accesso, non cancellare.

### Quello che invece può andare perso

Sul piano gratuito Spark **Firebase non fa backup**: niente copie programmate,
niente ripristino a un istante preciso (sono funzioni del piano Blaze). Quindi:

- un admin che elimina la notizia sbagliata → sparita;
- un membro che usa «Cancella il mio profilo» → sparito;
- una regola scritta male che lascia scrivere qualcuno che non doveva → nessun
  modo di tornare indietro.

Per questo c'è l'export.

### Quante visite regge il piano gratuito

Firestore gratis da' **50.000 letture al giorno**, e il conto riparte alle 9 di
mattina ora italiana (mezzanotte in California). Una lettura e' un documento:
chi apre la home e scorre fino alla mappa ne costa un centinaio abbondante,
quasi tutte per l'elenco dei membri, che serve a sapere chi vive dove.

| Cosa apre                     | Letture, con 90 profili |
| ----------------------------- | ----------------------- |
| la home fino in fondo         | circa 115               |
| la vetrina, o una citta'      | circa 100               |
| un profilo da un link         | 91                      |
| le pagine dopo, stessa visita | quasi niente            |

Sono **quattro o cinquecento visite al giorno**, e il numero scende quando i
membri salgono. Finita la quota Firestore risponde `429 Quota exceeded`: resta
in piedi quello che sta nel codice (la home, il Cantiere, i Volumi, i
resoconti), mentre la vetrina, i profili, le iscrizioni e il pannello possono
dare errore finche' il conto non riparte. Quante ne restano si vede nella
console di Firebase, in **Firestore Database > Usage**.

Due regole che vengono da qui:

- **Le prove automatiche non si fanno sul database vero.** Un giro di tutte le
  pagine in quattro formati costa migliaia di letture, e a finire la quota ci
  rimettono i visitatori veri. E' gia' successo.
- **Con la quota finita non si pubblica.** Il build legge i profili per farne
  una pagina ciascuno: se Firestore rifiuta, il sito esce senza.

### Fare un backup

```bash
npm run backup
```

Scrive un JSON in `backups/`, che è già in `.gitignore`, contiene dati
personali dei membri e non deve finire nel repo.

Lo script funziona in due modi e **dice sempre quale ha usato**, perché un
backup che si crede completo e non lo è sarebbe peggio di nessun backup:

- **parziale**, senza configurare niente: prende tutte le notizie (bozze
  comprese) e i profili approvati. Restano fuori le richieste in attesa e
  quelle rifiutate, perché le regole non le rendono leggibili pubblicamente.
- **completo**, con una chiave di servizio: prende tutto.

  ```bash
  npm install --save-dev firebase-admin
  # console Firebase → Impostazioni progetto → Account di servizio
  #                  → "Genera nuova chiave privata"
  export GOOGLE_APPLICATION_CREDENTIALS=/percorso/della/chiave.json
  npm run backup
  ```

> ⚠️ **La chiave di servizio scavalca ogni regola di sicurezza.** Vale più
> delle chiavi in `.env`, che sono pubbliche per progettazione. Non va nel
> repo (`.gitignore` la copre), non va in chat, non va su un Drive condiviso.

Quanto spesso? Non c'è un modo di automatizzarlo senza un server, quindi vale
la regola pratica: **prima di toccare le regole** e ogni tanto quando la
community cresce.

### Ripristinare

```bash
npm run restore -- backups/yet-2026-08-09T06-37-23.json            # prova
npm run restore -- backups/yet-2026-08-09T06-37-23.json --scrivi   # applica
```

Senza `--scrivi` non scrive niente: elenca soltanto cosa verrebbe ricreato e
cosa sovrascritto. È voluto, è lo strumento che si usa quando qualcosa è già
andato storto, cioè nel momento in cui si sbaglia più facilmente.

Il ripristino **non cancella** i documenti creati dopo il backup: chi ha
continuato a usare il sito mentre sistemavi le cose non deve perdere il
proprio lavoro. Se qualcosa va tolto, si toglie a mano.

Serve la chiave di servizio anche qui: riscrivere il documento di un altro
utente è vietato dalle regole a chiunque, amministratori compresi.

> Onestà sul collaudo: il percorso di **scrittura** del ripristino non è mai
> stato eseguito contro un progetto vero, perché richiede una chiave di
> servizio che non è mai esistita su questa macchina. Sono verificati il
> caricamento del backup, il confronto con il server e tutti i controlli che
> impediscono di scrivere per sbaglio. Fai la prova senza `--scrivi` e leggi
> il riepilogo prima di fidarti.

---

## Le due lingue

Il sito si legge in italiano o in inglese. Il selettore `IT / EN` sta nella
barra in alto sul desktop e in fondo al pannello del panino su telefono, e la
scelta resta salvata (`yet_lang` in `localStorage`).

**Dove sta il testo.** Tutte le frasi del sito stanno in due file:

```
src/i18n/it.js     il catalogo ITALIANO, la lingua di riferimento
src/i18n/en.js     il catalogo INGLESE
```

Nei componenti non c'è testo scritto a mano:

```jsx
const { t } = useI18n()
<h1>{t('vetrina.titolo')}</h1>
<p>{t('home.caricate', { n: 12 })}</p>     // segnaposti {nome}
```

**La regola, una sola:** una chiave nasce in `it.js` e poi si traduce in
`en.js`. I due file devono avere le STESSE chiavi, e lo verifica uno script:

```bash
node scripts/i18n-check.mjs
```

Segnala una chiave presente in una lingua e non nell'altra, una stringa vuota e
un tipo diverso fra i due cataloghi, ed esce con codice 1 se trova qualcosa.
Vale la pena lanciarlo prima di ogni commit che tocca il testo: l'errore tipico
non è una frase tradotta male, è una chiave aggiunta in italiano e dimenticata
in inglese. Se capita, `t()` ripiega sulla frase italiana invece di mostrare il
nome della chiave: a schermo si legge una riga italiana in mezzo all'inglese,
che è brutto ma non è un buco.

**Quello che NON sta nei cataloghi.**

- Le due informative, `src/pages/Privacy.jsx` e `src/pages/Cookie.jsx`. Hanno
  due componenti interi per lingua (`PrivacyIt` / `PrivacyEn`) invece di una
  lista di chiavi: sono paragrafi con dentro `<strong>`, link e tabelle, e
  spezzarli in chiavi vorrebbe dire trenta frammenti per pagina ricomposti in
  un ordine che l'inglese non rispetta. **Se tocchi una versione, tocca anche
  l'altra**: la versione inglese porta in cima la nota che, in caso di
  discordanza, fa fede l'italiano.
- Gli indirizzi, gli id dei canali social e i path delle icone, che stanno in
  `src/config/socials.js` e non sono testo. Il nome che si legge a schermo
  ("Gruppo WhatsApp" / "WhatsApp group") sì, ed è nei cataloghi sotto
  `socials.<id>`: le due metà le ricuce `src/lib/socials.jsx`.
- I messaggi di `console.warn` e `console.error`, che parlano a chi sviluppa.

**Le date e i numeri** si formattano nella lingua scelta: `formatDate(valore,
lang)` e `formatMeetupDate(valore, lang)` in `src/lib/db.js` prendono la lingua
come secondo argomento (`it-IT` oppure `en-GB`, non `en-US`: "12 September" e
le 18:30, che è come le legge chi sta in Italia).

**Gli errori che nascono in `src/lib/`** non hanno un `t()` sotto mano, perché
sono moduli e non componenti. Allegano quindi all'eccezione la chiave della
frase da mostrare, e chi renderizza la traduce:

```js
const e = new Error('[YET] file illeggibile')   // per la console
e.chiaveI18n = 'errori.fileIlleggibile'
throw e
```

```jsx
setError(messaggioErrore(t, err, 'allegati.erroreCaricamento'))
```

**Con quale lingua si apre.** Quella scelta l'ultima volta; se non c'è, quella
del browser; se non è né italiano né inglese, italiano. Per partire SEMPRE in
italiano, togli il blocco `navigator.languages` da `lingueIniziale()` in
`src/lib/i18n.jsx`.

**Per aggiungere una terza lingua** servono: un file in `src/i18n/`, una riga in
`CATALOGHI` e una in `LINGUE` dentro `src/lib/i18n.jsx`, una voce in
`tagLingua()` in `db.js`, e una terza versione delle due informative. Il
selettore si allarga da solo.

---

## Struttura delle cartelle

```
yet/
├── public/                    asset serviti così come sono
│   ├── logo.png               486x291, trasparente
│   ├── hero.mp4               1280x720, 5,1 s, l'animazione della intro
│   ├── hero-poster.jpg        960x720, fallback della intro
│   ├── hands.png              162x291, le due lancette, elemento decorativo
│   ├── icon-32/180/512.png    favicon
│   └── eventi/<slug>/         le foto degli eventi, gia' ridotte in WebP:
│                              le genera `npm run foto`, si committano
│
├── src/
│   ├── main.jsx               entry: BrowserRouter + AuthProvider
│   ├── App.jsx                tutte le rotte, in un posto solo
│   │
│   ├── config/
│   │   ├── admins.js          allowlist admin (SOLO per la UI)
│   │   ├── citta.js           uid -> citta dei referenti (NON da' permessi)
│   │   ├── frasi.js           le frasi dell'apertura
│   │   ├── cantiere.js        i progetti, e gli uid di chi ci lavora
│   │   ├── volumi.js          i numeri delle serate, dove non si ricavano
│   │   ├── eventi.js          i resoconti delle serate: testo e meetupId
│   │   ├── socials.js         canali, mail e testi della community
│   │   └── legal.js           titolare del trattamento e data delle informative
│   │
│   ├── data/
│   │   └── gallerie.json      GENERATO da `npm run foto`: quali foto, che
│   │                          misure, che rapporto. Va committato.
│   │
│   ├── i18n/
│   │   ├── it.js              catalogo italiano: la lingua di riferimento
│   │   └── en.js              catalogo inglese, stesse chiavi
│   │
│   ├── lib/
│   │   ├── firebase.js        init difensiva; espone isFirebaseConfigured
│   │   ├── auth.jsx           AuthProvider + useAuth()
│   │   ├── i18n.jsx           I18nProvider + useI18n(): t(), lang, setLang
│   │   ├── socials.jsx        i canali, con le etichette tradotte
│   │   ├── members.jsx        quel che sanno in comune vetrina e profilo
│   │   ├── slug.js            nome -> indirizzo, e la normalizzazione
│   │   │                      condivisa (la usa anche prerender.mjs)
│   │   ├── citta.js           raggruppamento per citta e filtri della vetrina
│   │   ├── letture.js         membri e profili letti una volta sola, e quando
│   │   │                      servono (li chiedono in tanti)
│   │   ├── volumi.js          i Volumi, dalle due fonti
│   │   ├── tessera.js         disegna l'immagine della tessera
│   │   ├── passaggio.js       da una scheda alla sua pagina, animato
│   │   ├── base.js            dove sta il sito: / oppure /prova/
│   │   ├── share.js           copia negli appunti e foglio di condivisione
│   │   └── db.js              tutte le query Firestore, in un posto solo
│   │
│   ├── components/            Navbar, Layout, Footer, Avatar, Skeleton,
│   │                          LangSwitch, EmptyState, ErrorState, Galleria,
│   │                          HandsDivider, RequireAdmin, ScrollToTop
│   │
│   ├── pages/                 Intro, Home, Cantiere, Citta, Membri, Profilo,
│   │                          Eventi, Evento, Join, Contatti, Brand, Sponsor,
│   │                          Admin, Privacy, Cookie
│   │
│   └── styles/
│       ├── theme.css          TUTTI i token: colori, scala tipografica,
│       │                      spazi, raggi, ombre, ritaglio del video.
│       │                      Si tocca solo qui.
│       └── global.css         reset, tipografia di base, .container, focus
│
├── foto-originali/            gli scatti come escono dalla fotocamera.
│                              NON entra nel repo (tranne LEGGIMI.txt).
│
├── scripts/
│   ├── foto.mjs               originali -> WebP + manifesto  (npm run foto)
│   ├── backup.mjs             export di Firestore in JSON  (npm run backup)
│   ├── restore.mjs            ripristino, dry-run di default (npm run restore)
│   └── i18n-check.mjs         controlla che i due cataloghi combacino
│
├── firestore.rules            la protezione VERA. Va pubblicata.
├── .env.example               le chiavi da riempire
└── .github/workflows/deploy.yml
```

Due regole che tengono in piedi il resto:

- **Nessun componente importa `firebase/firestore`.** Tutte le query passano da
  `src/lib/db.js`. Cambiare modello dati significa toccare un file.
- **Nessun colore scritto a mano fuori da `theme.css`.** Tutto il CSS usa le
  variabili. Cambiare la palette significa cambiare tre righe.
- **Nessuna frase scritta a mano dentro un componente.** Il testo sta nei due
  cataloghi in `src/i18n/`, tranne le due informative (vedi
  [Le due lingue](#le-due-lingue)). Cambiare una parola significa toccare un
  file per lingua, e `node scripts/i18n-check.mjs` dice se ne hai dimenticata
  una.

---

## Scelte fatte al posto tuo

Dove la richiesta lasciava spazio, ho scelto la strada più semplice. Eccole
tutte, con il perché e come cambiarle.

### 1. `BrowserRouter` più una pagina HTML per ogni rotta

Gli indirizzi sono veri: `yetcommunity.it/vetrina`, non `…/#/vetrina`.

Non è gratis, perché GitHub Pages serve file statici e non sa riscrivere
`/vetrina` su `index.html`: con il solo `BrowserRouter`, ricaricare la pagina su
una rotta profonda darebbe 404. La soluzione è che
[`scripts/prerender.mjs`](scripts/prerender.mjs) **genera un file HTML per ogni
rotta e per ogni membro** durante il build, più un `404.html` che recupera i
casi rimasti fuori. I dettagli stanno in
[Perché gli indirizzi veri funzionano](#5-perché-gli-indirizzi-veri-funzionano-e-cosa-succede-a-un-membro-nuovo).

Il prezzo è che un profilo approvato **dopo** l'ultima pubblicazione non ha
ancora la sua pagina: arriva dal recupero di `404.html`, che funziona ma non
porta il titolo giusto nella scheda del browser finché non si ri-pubblica.

### 2. Il video è ritagliato in CSS, non ri-codificato

`hero.mp4` è 1280x720, ma l'animazione vive in un riquadro più piccolo, con
attorno una cornice **bianca** che non è il beige del sito. Andava tolta.

Non ho ri-codificato il file (`ffmpeg` non è disponibile su questa macchina):
il video resta l'originale e il ritaglio lo fa il CSS, mostrando solo la parte
buona. Il vantaggio è che non c'è perdita di qualità e non serve rifare il file
se un giorno cambia l'inquadratura, si cambiano cinque numeri.

I numeri **sono misurati sul file vero**, non stimati: il video è stato
disegnato su una canvas a sette istanti diversi, cercando per ognuno dove il
bianco lascia il posto al beige. Il risultato:

```
bordo sinistro x = 280    bordo destro  x = 999   ->  720 px
bordo superiore y = 10    bordo inferiore y = 711 ->  702 px
```

Una cosa che si vede solo misurando: i bordi laterali sono identici per tutti i
5 secondi, ma **fino a circa 1 s il pannello beige è alto 702 px e dopo si
allarga a 720**. Il ritaglio giusto è l'intersezione, cioè i 702 px del primo
secondo, tagliare di meno farebbe comparire la cornice bianca nei primi
fotogrammi.

Le variabili tengono 4 px di margine interno per lato, contro la frangia di un
pixel che comparirebbe quando il browser scala il video. Stanno in
`src/styles/theme.css`, sezione 8:

```css
--hero-crop-w: 712;   --hero-crop-h: 692;
--hero-crop-x: 284;   --hero-crop-y: 14;
```

Se arriva un video rigirato: cambia questi quattro numeri e basta, nessun
componente va toccato.

C'è anche `--hero-color-fix: brightness(1.04)`, che riallinea il beige del video
(misurato: `rgb(228,223,218)`) a quello del sito (`#ECEAE4`). Senza, durante la
dissolvenza finale si vede il gradino fra i due beige. Se un domani il video
viene riesportato con il colore giusto, portalo a `1`.

### 3. `hero-poster.jpg` è generato, non è il primo fotogramma vero

Sempre per via di `ffmpeg`. È un'immagine 960x720 con il fondo beige e il logo
al centro. Serve come poster del video e come schermata per chi ha attivato
"riduci le animazioni".

Per sostituirlo con un fotogramma vero: esporta il frame che preferisci,
**ritagliato** alla regione utile (`x 284, y 14, 712x692`), e salvalo come
`public/hero-poster.jpg`.

### 4. `hands.png` è ritagliato dal logo

Contiene **entrambe** le lancette come stanno nel marchio: la freccia coral e la
barra nera diagonale. Non l'ho ricolorato tutto in coral per non allontanarlo
dal logo. Lo usano `HandsDivider` (i divisori fra le sezioni) ed `EmptyState`.

### 5. Il font è impacchettato, non chiesto a Google

Schibsted Grotesk arriva da `@fontsource-variable/schibsted-grotesk`, importata
in `src/main.jsx`, e viene servita dallo stesso dominio del sito. Non è una
scelta di prestazioni: chiedere il font al CDN di Google significa che il
browser di ogni visitatore consegna il proprio indirizzo IP a un server di
Google prima ancora che la pagina sia disegnata, e senza poter dire di no. È il
trasferimento che rende necessario il banner di consenso, toglierlo lo rende
superfluo.

**Prima era Inter**, ed è cambiata per due ragioni. La prima è che Inter non ha
niente che non va, ed è esattamente il problema: è il carattere più usato del
web, quindi non dice niente di noi. La seconda è misurabile, ed è il motivo per
cui non è un compromesso: il font è **variabile**, quindi è un file solo da
**48 kB con tutti i pesi da 400 a 900**, al posto di cinque file Inter da 120 kB
in tutto. Meno byte e più pesi disponibili.

È importato solo l'asse `wght`, senza il corsivo: il sito non ne usa nemmeno
uno e sarebbero altri 52 kB. Il sottoinsieme lo sceglie il browser dalla
`unicode-range`, quindi a chi legge italiano non arriva il cirillico.

Conseguenza pratica se tocchi il CSS: **non c'è più una lista chiusa di pesi**.
Qualsiasi valore fra 400 e 900 è vero e non sintetizzato. I cinque token in
`theme.css` restano come vocabolario condiviso, così nessuno inventa un 630 che
poi usa da solo.

### 6. CSS Modules invece di CSS globale

Ogni componente ha il suo `.module.css` accanto. I nomi delle classi vengono
resi unici in fase di build, quindi due `.card` in due pagine diverse non si
pestano i piedi. Restano globali solo `theme.css` (le variabili) e `global.css`
(reset e utility).

### 7. L'intro si vede una volta sola

Alla prima visita l'intro parte da sola; poi un flag in `localStorage`
(`yet_intro_seen`) fa saltare direttamente alla home.

Per rivederla, dalla console del browser:

```js
localStorage.removeItem('yet_intro_seen'); location.reload()
```

Il flag viene scritto **quando l'intro parte**, non quando finisce: altrimenti
chi ricarica a metà video se la rivedrebbe da capo ogni volta.

L'intro ha tre vie d'uscita, perché il video può non partire per motivi che non
dipendono da noi: il bottone **Skip**, la fine del video, e, se l'autoplay
viene bloccato dal browser o il file non carica, il poster con il bottone
**Entra**. Con "riduci le animazioni" attivo il video non parte proprio.

### 8. Le email admin sono segnaposto

`admin1@yetcommunity.it` … `admin4@yetcommunity.it`, sia in `admins.js` sia in
`firestore.rules`. Vanno sostituite, in entrambi i file.

### 9. Raggi e ombre: una regola ribaltata di proposito

`theme.css` **vietava** ombre, gradienti e raggi, e li vietava per iscritto:
«non esistono nemmeno come variabili, proprio per togliere la tentazione».

Il divieto aveva senso finché il sito era di solo testo. Senza immagini, i bordi
netti e lo spazio bianco bastano e tengono tutto più nitido. Con le fotografie
degli eventi come contenuto principale quelle regole si rivoltano: un filetto da
1px attorno a uno scatto lo fa sembrare un segnaposto invece che una stampa.

C'era anche una contraddizione già in corso, che il divieto non impediva:
`--radius` valeva `0`, ma **sei moduli scrivevano `border-radius: 999px` a mano**
sui bottoni. Spigolo vivo sulle schede e pillola sui bottoni sono due epoche
diverse nella stessa schermata.

Ora c'è una scala (`--radius-xs` … `--radius-pill`) e la pillola è un gradino di
quella scala, **da usare solo sulle etichette e sui contatori, mai sui bottoni**.
`--radius` è passato da `0` a `10px`, e quel valore è stato scelto misurando
sull'elemento più piccolo che lo consuma, l'avatar da 48px: sopra i 12px inizia
a sembrare un ovale schiacciato.

Le ombre (`--shadow-1/2/3`) lavorano **insieme** alla superficie che si
schiarisce, non al posto suo: su fondo scuro un'ombra nera sotto una scheda non
si vedrebbe. Hanno spread negativo, cioè si stringono rispetto all'elemento
invece di allargarsi.

Per tornare indietro: `--radius: 0` e le tre ombre a `none` in `theme.css`, e il
resto del sito si adegua da solo.

### 10. Altre scelte minori

- **`CONTACT_EMAIL` è `info.yetcommunity@gmail.com`** e i link social sono segnaposto
  credibili: sono tutti in `src/config/socials.js`, una riga per canale.
- **I testi della community** (descrizione, fascia d'età, città) stanno anch'essi
  in `socials.js`, in `COMMUNITY`, perché li usano sia la Home sia la Join e non
  devono poter divergere.
- **Il feed viene riordinato anche lato client.** Una notizia appena creata ha
  `createdAt` nullo per un istante - `serverTimestamp()` si risolve solo dopo il
  giro sul server, e finirebbe in fondo alla lista invece che in cima.
- **La conferma di eliminazione non usa `window.confirm`**: il bottone diventa
  "Sicuro? Sì / No". Un dialogo di sistema si può bloccare a livello di browser,
  e stona con il resto.

---

## Problemi comuni

### Pagina bianca dopo il deploy

La `base` non corrisponde a dove sta il sito. Apri la console del browser: se vedi
404 su `/assets/index-….js`, è quello. Controlla `VITE_BASE` in
`.github/workflows/deploy.yml` e ripubblica.

### Il login funziona in locale ma non in produzione

`auth/unauthorized-domain`. Manca il dominio in **Authentication → Settings →
Authorized domains**: aggiungi `<tuo-utente>.github.io`. `localhost` è
autorizzato in automatico, ed è il motivo per cui in locale non te ne accorgi.

### "permission-denied" quando salvo il profilo

Nel 99% dei casi le regole pubblicate sul database sono più vecchie di
`firestore.rules`. Per accertarlo in trenta secondi invece di dedurlo: console
Firebase → Firestore Database → **Regole**, e guarda il testo pubblicato.

- Se dentro `usersKeysOk()` **non compare `'role'`**, sono vecchie: incolla il
  file aggiornato e premi Pubblica.
- Se le regole sono aggiornate ma l'errore resta, apri il documento
  `users/{uid}` di chi non riesce a salvare: se **non ha il campo `status`** è
  un profilo nato prima dell'approvazione. Si sana da solo al primo accesso
  successivo (`reconcileUserRole`), a patto che le regole pubblicate contengano
  `storedStatus()`.

Il sintomo secondario che distingue i due casi senza aprire niente: con le
regole vecchie **nemmeno un iscritto nuovo** riesce a creare il profilo, e la
pagina Join continua a mostrare «Crea il mio profilo». Con le regole nuove i
nuovi funzionano e falliscono solo i preesistenti.

### "permission-denied" quando salvo una notizia

Tre possibilità, in ordine di probabilità:

1. La tua email non è nella allowlist **dentro `firestore.rules`** (averla messa
   solo in `admins.js` non basta: quella nasconde il bottone, non dà i permessi).
2. Le regole non sono state pubblicate dopo la modifica.
3. Stai usando un account Google diverso da quello che hai messo in lista.
   Controlla in alto a destra con quale sei entrato.

### Le notizie non compaiono sulla home

- Sono salvate come **bozza**: apri `/admin` e usa "Pubblica".
- Oppure le regole non sono pubblicate e la lettura viene rifiutata: guarda la
  console, l'errore lo dice.
- Non dovrebbe più essere un problema di **indici**: la query della home usa
  solo `where('published','==',true)` e ordina lato client, apposta per non
  dipendere da un indice composto che va creato a mano. Se rivedi
  `failed-precondition`, qualcuno ha rimesso un `orderBy` o un secondo `where`
  in `listenNews`: il messaggio in console contiene un link che crea l'indice
  con un clic.

### Mi sono iscritto ma non compaio fra i membri

È il comportamento previsto: la richiesta è in attesa di approvazione. Un
amministratore la trova in `/admin` → «Richieste di iscrizione». Nel frattempo
la pagina Join mostra un riquadro che lo dice.

### "Firebase non è configurato"

Manca `.env`, oppure una delle sei chiavi è vuota, oppure non hai riavviato
`npm run dev` dopo averlo scritto. Le variabili d'ambiente non hanno hot reload.

### Il profilo non si salva

Se l'errore parla di `createdAt`: stai provando a modificare un documento
creato prima di un cambio di regole. È il vincolo che impedisce a chiunque di
riscrivere la propria data di iscrizione per finire in cima all'elenco.

### Una fila di errori CORS verso `firestore.googleapis.com`

Sintomo in console, ripetuto ogni due secondi:

```
Bloccata richiesta multiorigine: … da https://firestore.googleapis.com/…/Listen/channel…
Motivo: richiesta CORS non riuscita. Codice di stato: (null)
@firebase/firestore: WebChannelConnection RPC 'Listen' stream … transport errored
```

**Non è il sito, ed è il «codice di stato (null)» che lo dice.** Una CORS
configurata male risponde e non manda l'header; qui non arriva alcuna
risposta, quindi la richiesta è stata fermata **prima di partire**, dentro il
browser. Verifica in un minuto:

```bash
curl -s -i -X OPTIONS "https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel" -H "Origin: https://yetcommunity.it" -H "Access-Control-Request-Method: POST" | grep -i access-control
```

Se risponde `access-control-allow-origin: https://yetcommunity.it`, il server
sta facendo la cosa giusta e la causa è locale:

1. **La protezione antitracciamento del browser.** In Firefox in modalità
   rigorosa blocca i domini di Google e partiziona lo spazio di
   archiviazione. Si disattiva per il solo sito con lo scudo nella barra
   degli indirizzi. Il messaggio `OpaqueResponseBlocking` nella stessa
   console è un meccanismo di Firefox, quindi è un buon indizio.
2. **Un'estensione**: uBlock Origin, Privacy Badger, NoScript. Prova in una
   finestra anonima con le estensioni disattivate.
3. **La rete**, se sei su una wifi aziendale o scolastica che filtra.

> [!NOTE]
> È la **stessa causa** dell'errore di accesso `Unable to process request due
> to missing initial state … signInWithRedirect in a storage-partitioned
> browser environment`. Quel messaggio nomina esplicitamente la
> partizione dello spazio di archiviazione, che è cosa fa la protezione
> antitracciamento rigorosa. Se vedi uno dei due, cerca l'altro.

Il sito, dalla sua parte, **non finge più che vada tutto bene**: quando
Firestore non risponde, la vetrina mostra un errore con «Riprova» invece di
«Ancora nessun profilo». Vedi `esigiRisposta` in
[`src/lib/db.js`](src/lib/db.js): `getDocs` non rifiuta quando non raggiunge
il server, risolve con la cache locale, e su una prima visita la cache è
vuota. Il risultato era una risposta valida e vuota, che la pagina leggeva
come «non c'è nessuno».

---

Testi dell'interfaccia in italiano, codice e identificatori in inglese.
