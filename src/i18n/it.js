/**
 * Catalogo ITALIANO.
 *
 * E' la lingua di riferimento: una chiave nasce qui e poi si traduce in en.js.
 * Se manca in en.js, `t()` ricade su questa invece di mostrare il nome della
 * chiave (vedi lib/i18n.jsx), quindi una traduzione dimenticata degrada in
 * "una frase italiana in mezzo all'inglese" e non in un difetto visibile.
 *
 * REGOLE DI QUESTO FILE
 * - le chiavi seguono la struttura delle pagine: `join.form.bio.etichetta`;
 * - niente HTML dentro le stringhe. Se un paragrafo ha una parola in grassetto
 *   o un <code>, si spezza in piu' chiavi e il componente le ricompone: una
 *   stringa che contiene markup obbliga a dangerouslySetInnerHTML, e da quel
 *   momento ogni traduzione e' un posto in cui puo' entrare uno script;
 * - i segnaposto sono {nome} e vanno passati a t() come secondo argomento.
 *
 * Le due lingue devono avere le STESSE chiavi: lo verifica
 * `node scripts/i18n-check.mjs`.
 */

export default {
  lingua: {
    etichetta: 'Lingua',
    scegli: 'Scegli la lingua',
    it: 'Italiano',
    en: 'Inglese',
  },

  /* --- navigazione ------------------------------------------------------ */
  nav: {
    home: 'Home',
    vetrina: 'Vetrina',
    eventi: 'Eventi',
    join: 'Join',
    contatti: 'Contatti',
    brand: 'Brand',
    sponsor: 'Partner',
    admin: 'Admin',
    principale: 'Navigazione principale',
    vaiAllaHome: 'YET, vai alla home',
    apriMenu: 'Apri il menu',
    chiudiMenu: 'Chiudi il menu',
    accedi: 'Accedi',
    attendi: 'Attendi…',
    menuUtente: 'Menu utente, {nome}',
    ilTuoProfilo: 'Il tuo profilo',
    esci: 'Esci',
    vaiAlContenuto: 'Vai al contenuto',
    entra: 'Entra in YET',
    pannello: 'Pannello',
    accediGoogle: 'Accedi con Google',
  },

  /* --- la versione di prova ----------------------------------------------
     Si vedono solo su yetcommunity.it/prova (vedi lib/base.js): un segno
     accanto al logo, una riga in fondo, un avviso dove i dati sono veri. */
  versione: {
    etichetta: 'prova',
    riga: 'Questa è la versione di prova del sito.',
    vero: 'Quello vero è yetcommunity.it',
    dati: 'Sei sulla versione di prova del sito, ma i dati sono veri: quello che mandi da qui ci arriva davvero.',
  },

  /* --- fondo pagina ----------------------------------------------------- */
  footer: {
    doveTrovarci: 'Dove trovarci',
    ilSito: 'Il sito',
    canaliSocial: 'Canali social',
    pagineDelSito: 'Pagine del sito',
    informative: 'Informative',
    privacy: 'Privacy',
    cookie: 'Cookie',
    brandIdentity: 'Brand identity',
    nuovaScheda: ' (si apre in una nuova scheda)',
    canali: 'Canali',
    email: 'Email',
    descrizione:
      'Il club dei giovani che costruiscono qualcosa. Dai 16 ai 23 anni, eventi in tutta Italia.',
    copyright: '© {anno} YET · Young Entrepreneurs Together',
    nati: 'Nati a Torino, eventi in tutta Italia',
  },

  /* --- avviso sui cookie ------------------------------------------------ */
  cookieBanner: {
    etichetta: 'Avviso sui cookie',
    testo:
      'Usiamo solo i cookie tecnici che servono al sito, come l’accesso. Niente pubblicità, niente profilazione.',
    ok: 'Va bene',
    informativa: 'Informativa',
  },

  /* --- il club, in parole ----------------------------------------------- */
  community: {
    tagline: 'Build ambition.',
    fasciaEta: '16 ai 23',
    /* La città sta qui e non in config/socials.js perché in inglese cambia
       nome: Torino è "Turin". Un esonimo è una traduzione, non un dato. */
    citta: 'Torino',
    raggio: 'tutta Italia',
    reach: 'Eventi in tutta Italia',
    descrizioneBreve:
      'Il club dei giovani che costruiscono qualcosa. Anche se non hai ancora niente fra le mani: conta l’attitudine, non il progetto già avviato.',
    descrizione:
      'YET, Young Entrepreneurs Together è il club dei giovani che costruiscono qualcosa: un prodotto, un’associazione, un progetto, un’idea ancora confusa. E se non hai ancora niente fra le mani va bene lo stesso: quello che cerchiamo è l’attitudine, non il progetto già avviato. Facciamo eventi in tutta Italia. Nessuna quota di iscrizione: solo qualche domanda, per conoscerti.',
  },

  /* --- i canali --------------------------------------------------------- */
  socials: {
    linkedin: { label: 'LinkedIn', handle: 'YET Club' },
    instagram: { label: 'Instagram', handle: '@yet.community' },
    tiktok: { label: 'TikTok', handle: '@yet.community' },
    /* `{email}` e non l'indirizzo scritto: l'indirizzo vero sta in
       config/socials.js, qui ci passa attraverso. Vedi lib/socials.jsx. */
    email: { label: 'Scrivici', handle: '{email}' },
  },

  /* --- apertura --------------------------------------------------------- */
  hero: {
    entra: 'Entra in YET',
    eventi: 'Guarda gli eventi',
    meta: 'Dai {eta} anni',
  },

  /* --- home ------------------------------------------------------------- */
  home: {
    titolo: 'Il club dei giovani che costruiscono qualcosa.',
    lead:
      'Dai 16 ai 23 anni, da tutta Italia. Porta quello che stai costruendo, o anche solo la voglia di farlo: conta l’attitudine, non il progetto già avviato.',
    altri: 'e altre {n} persone',
    didascalia: '{titolo} · {citta}, {data} · foto di {chi}',
    didascaliaSenzaFotografo: '{titolo} · {citta}, {data}',
    numeriTitolo: 'YET in numeri',
    numeroPersone: 'persone nella community',
    numeroPersona: 'persona nella community',
    numeroCitta: 'città, la prossima può essere la tua',
    quotaValore: '0 €',
    numeroQuota: 'di quota: solo qualche domanda',
    numeroCittaBreve: 'città, per ora',
    numeroQuotaBreve: 'di quota',
    serateTesto: 'Ogni serata ha la sua pagina, con le foto.',
    fotoInArrivo: 'le foto arrivano',
    prossimoAnnuncio: 'Il prossimo incontro lo annunciamo qui e su Instagram.',
    prossimoOrganizza: 'Vuoi organizzarne uno nella tua città?',
    scrivici: 'Scrivici.',
    seguiInstagram: 'Seguici su Instagram',
    prossimoEtichetta: 'Prossimo incontro',
    iscriviti: 'Iscriviti',
    dettagli: 'Dettagli',
    personeTesto: 'Studenti, autodidatti, fondatori alle prime armi.',
    personeScorri: 'Scorri per vederne altre',
    comeTitolo: 'Come si entra',
    passo1Titolo: 'Accedi con Google',
    passo1Testo: 'Niente password nuove: serve solo un account Google.',
    passo2Titolo: 'Presentati',
    passo2Testo:
      'Una foto con te dentro, due righe su di te e qualche domanda su dove sei arrivato. Tre minuti.',
    passo3Titolo: 'Ti scriviamo noi',
    passo3Testo: 'Su WhatsApp o per email. Quando ti confermiamo, compari in vetrina.',
    leggi: 'Leggi la notizia',
    contatorePersona: 'persona sta costruendo con noi',
    contatorePersone: 'persone stanno costruendo con noi',
    notizie: 'Notizie',
    unaNotizia: 'notizia',
    tanteNotizie: 'notizie',
    caricamento: 'Caricamento delle notizie in corso.',
    caricate: '{n} notizie caricate.',
    nessunaAncora: 'Non ci sono ancora notizie.',
    erroreTitolo: 'Non riusciamo a caricare le notizie',
    vuotoTitolo: 'Ancora nessuna notizia',
    vuotoTesto:
      'Qui finiranno gli incontri, i progetti e le cose che succedono nella community. Nel frattempo puoi già presentarti.',
    nonCollegateTitolo: 'Le notizie non sono collegate',
    nonCollegateTesto1:
      'Manca la configurazione di Firebase, quindi il feed non può caricarsi. Non è un errore del sito: è il passo che manca alla prima installazione.',
    nonCollegateTesto2a: 'Copia',
    nonCollegateTesto2b: 'in',
    nonCollegateTesto2c: ', riempi le sei chiavi dalla console Firebase e riavvia',
    nonCollegateTesto2d: '. I dettagli sono nel README.',
  },

  /* --- l'apertura della home --------------------------------------------
     La frase grande sta in config/frasi.js: qui c'e' quello che le sta
     intorno. */
  apertura: {
    chiSiamo: 'YET è il club dei giovani che costruiscono qualcosa.',
    lead: 'Dai 16 ai 23 anni, da tutta Italia. Conta l’attitudine, non il progetto già avviato.',
    cantiere: 'Guarda il Cantiere',
    laTua: 'La prossima è la tua',
    ferma: 'Ferma le frasi',
    riparti: 'Fai ripartire le frasi',
    prossima: 'Prossima frase',
    elenco: 'Cose che qualcuno di noi non aveva ancora fatto, e poi ha fatto:',
    fatta: 'Fatto.',
  },

  /* --- il Cantiere -------------------------------------------------------
     I progetti stanno in config/cantiere.js. */
  cantiere: {
    titolo: 'Il Cantiere',
    lead: 'Cosa si costruisce qui dentro.',
    tutti: 'Tutti i {n} progetti',
    paginaLead:
      '{n} progetti di chi sta in YET. C’è chi ha già vinto qualcosa e chi ha appena cominciato: qui stanno nella stessa fila.',
    fatto: 'Risultato:',
    chi: 'Ci lavora:',
    sito: 'Apri il sito',
    tuo: 'Il tuo',
    tuoManca: 'Il tuo progetto non è qui.',
    tuoTesto: 'Scrivilo nel tuo profilo: qui lo mettiamo noi.',
    tuoAzione: 'Scrivilo nel profilo',
    descrizione: 'I progetti dei giovani di YET: cosa fanno, a che punto sono, chi ci lavora.',
  },

  /* --- i numeri in lettere -----------------------------------------------
     Fino a dodici, dentro una frase, un numero si scrive. Da tredici in su si
     torna alle cifre (vedi lib/numeri.js). */
  numeri: {
    n2: 'due',
    n3: 'tre',
    n4: 'quattro',
    n5: 'cinque',
    n6: 'sei',
    n7: 'sette',
    n8: 'otto',
    n9: 'nove',
    n10: 'dieci',
    n11: 'undici',
    n12: 'dodici',
  },

  /* --- i Volumi ----------------------------------------------------------
     Il numero degli incontri. Le voci stanno in config/volumi.js. */
  volumi: {
    titolo: 'I Volumi',
    volume: 'Vol. {n}',
    conto: '{n} serate in {mesi} mesi, in {citta} città.',
    contoUna: 'Una serata, per ora.',
    regola: 'Il numero intero è un format nuovo, il decimale è lo stesso in un’altra città.',
    tutti: 'Tutti gli eventi',
    ilProssimo: 'Il prossimo',
    senzaData: 'Non c’è una data.',
    annuncio: 'Lo annunciamo qui e su Instagram',
    organizzalo: 'Vuoi organizzarlo tu, nella tua città?',
    scrivici: 'Scrivici',
    segui: 'Seguici su Instagram',
    senzaFoto: 'Niente foto.',
    iscriviti: 'Iscriviti',
    dettagli: 'Dettagli',
    unaFoto: '{n} foto',
    tanteFoto: '{n} foto',
  },

  /* --- le citta' ---------------------------------------------------------
     La fascia scura della home e le pagine /citta/<nome>. */
  citta: {
    fasciaTitolo: '{persone} persone, da {n} città.',
    fasciaSenza: 'Da tutta Italia.',
    fasciaTesto: 'Scegli la tua: chi ci vive, cosa ci abbiamo fatto, cosa ci si costruisce.',
    fasciaLegenda: 'In chiaro, dove ci siamo già visti.',
    apri: 'apri la sua pagina',
    nonCe: 'La tua non c’è?',
    nonCeAzione: 'Portacela tu',
    /* "a Torino", "ad Asti", "in Calabria": la preposizione cambia, quindi
       sta in chiavi sue. Nelle frasi qui sotto {dove} e' una di queste tre, e
       {Dove} la stessa con la maiuscola, per quando apre la frase. */
    a: 'a {citta}',
    ad: 'ad {citta}',
    inRegione: 'in {citta}',
    titoloPagina: 'YET {dove}',
    descrizione: 'Chi c’è di YET {dove}, cosa ci abbiamo fatto e cosa ci si costruisce.',
    nessunVolume: '{Dove} non ci siamo mai visti.',
    volumi: 'Cosa ci abbiamo fatto',
    persone: 'Chi ci vive',
    soloNelGruppo: '{n} persone sono nel gruppo e non hanno ancora un profilo sul sito.',
    cantiere: 'Cosa ci si costruisce',
    portaTitolo: 'Porta un Volume {dove}',
    portaServe: 'Cosa serve: un posto, una data, dieci persone.',
    portaDiamo:
      'Cosa ci mettiamo noi: la pagina della serata, le grafiche, e ti mettiamo in contatto con chi è in zona.',
    portaAzione: 'Scrivici',
    altre: 'Le altre città',
    tutte: 'Tutte le città',
    mancaTitolo: 'Di questa città non c’è nessuno.',
    mancaTesto: 'Se ci vivi tu, sei il primo. Se no, è il posto giusto per una serata.',
    erroreTitolo: 'Non riesco a caricare la città',
    caricamento: 'Caricamento della città in corso.',
  },

  /* --- "Tocca a te" e la tessera ------------------------------------------ */
  tessera: {
    titolo: 'Tocca a te',
    lead: 'Cosa non hai ancora fatto? Scrivilo, e la tessera si riempie.',
    inizio: 'La tua frase comincia con',
    ho: 'Non ho ancora',
    sono: 'Non sono ancora',
    abbiamo: 'Non abbiamo ancora',
    /* Le stesse tre, intere: fra ~ le parole che la barra cancella. Senza
       quelle la frase deve restare giusta. */
    fraseHo: '~Non~ ho ~ancora~ {resto}',
    fraseSono: '~Non~ sono ~ancora~ {resto}',
    fraseAbbiamo: '~Non~ abbiamo ~ancora~ {resto}',
    resto: 'E continua con',
    esempioHo: 'lanciato la mia app',
    esempioSono: 'salito su un palco',
    esempioAbbiamo: 'trovato il primo cliente',
    fatta: 'L’ho fatta',
    nome: 'Come ti chiami',
    citta: 'Dove vivi',
    formato: 'Formato dell’immagine',
    storie: 'Storie',
    feed: 'Feed',
    scarica: 'Scarica',
    condividi: 'Condividi',
    errore: 'Non riesco a preparare l’immagine. Prova con un altro browser.',
    anteprima: 'La tua tessera',
    numero: 'TESSERA N. {n}',
    senzaNumero: 'TESSERA',
    fuori: 'NON SONO DENTRO. YET.',
    dentro: 'DENTRO DAL {data}',
    fattoIl: 'FATTO IL {data}',
    nomeVuoto: 'Il tuo nome',
    cittaVuota: 'La tua città',
    passiTitolo: 'Per averla davvero',
    passi: 'Accedi con Google, ti presenti in tre minuti, ti scriviamo noi. Nessuna quota.',
    resta: 'Quello che scrivi resta sul tuo dispositivo: a noi non arriva.',
  },

  /* --- stati comuni ----------------------------------------------------- */
  stati: {
    riprova: 'Riprova',
    nuovaScheda: ' (si apre in una nuova scheda)',
    dimensionePiena: ' (apri a dimensione piena in una nuova scheda)',
    leggiTutto: 'Leggi tutto',
    mostraMeno: 'Mostra meno',
    inEvidenza: 'In evidenza',
    inPubblicazione: 'in pubblicazione',
    caricamento: 'Caricamento…',
    lancette: 'immagine, lancette',
    membro: 'Membro',
  },

  /* --- intro ------------------------------------------------------------ */
  intro: {
    audioAccendi: 'Audio',
    audioSpegni: 'Muto',
    skip: 'Skip',
    entra: 'Entra',
    guarda: 'Guarda l’intro',
    animazione: 'Animazione del logo YET',
    logo: 'Il logo YET',
  },

  /* --- errori del server ------------------------------------------------
     I codici di Firestore, tradotti in cose che si capiscono. Sono qui e non
     dentro le pagine perché lo stesso codice capita leggendo le notizie, gli
     eventi e gli sponsor, e tre versioni della stessa frase divergono al
     primo ritocco. */
  errori: {
    autoreMancante: 'Devi essere connesso per caricare un file.',
    regoleVecchie:
      'Il server ha rifiutato la lettura: le regole Firestore non sono ancora state pubblicate, oppure quelle pubblicate sono più vecchie del sito.',
    indiceMancante:
      'Firestore chiede un indice per questa ricerca. Nella console del browser c’è un link che lo crea con un clic.',
    serverGiu: 'Non riusciamo a raggiungere il server. Di solito è la connessione: riprova fra un momento.',
    /* Distinto da serverGiu: quello e' “il server non risponde”, questo e'
       “la richiesta non e' nemmeno partita”, che nella pratica vuol dire un
       blocco dentro il browser. Vedi esigiRisposta in lib/db.js. */
    reteFirestore:
      'Non riusciamo a raggiungere il database. Può essere la connessione, oppure un blocco del browser: un’estensione che ferma i domini di Google, o la protezione antitracciamento in modalità rigorosa.',
    generico: 'Qualcosa è andato storto. Il dettaglio è nella console del browser.',

    /* Errori che nascono dentro lib/: quel codice non ha un t() sotto mano,
       quindi allega alla propria eccezione la CHIAVE della frase da mostrare
       (vedi messaggioErrore in lib/i18n.jsx) e chi renderizza la traduce. */
    immagineIlleggibile: 'Non riesco a leggere questa immagine. Il file potrebbe essere danneggiato.',
    immagineTroppoPesante:
      'Non riesco a portare questa immagine sotto {peso} senza rovinarla. Provane una meno complessa, oppure caricala altrove e allega qui il suo indirizzo.',
    fileTroppoPesante:
      'Questo file pesa {peso} e senza Firebase Storage il massimo è circa {massimo}. Caricalo su Drive e allega qui il suo indirizzo.',
    fileTroppoGrande: 'Il file è troppo grande per essere salvato dentro la notizia.',
    fileIlleggibile: 'Non riesco a leggere il file.',
    avatarNonComprimibile: 'Non riesco a comprimere abbastanza questa foto. Provane un’altra.',
    fotoTroppoGrande: 'La foto profilo è troppo grande. Caricane una più piccola.',
    rientraPerCancellare:
      'Il tuo profilo è stato cancellato. Per rimuovere anche l’account di accesso rientra con Google e ripeti l’operazione entro pochi minuti: per sicurezza Firebase non cancella un account con un accesso vecchio.',
  },

  /* --- incontri ---------------------------------------------------------- */
  /* Il feed della pagina Eventi.
     Si chiamava `eventi.*` e diceva "eventi caricati", "nessun evento": ma
     sono NOTIZIE, e gli eventi veri sono gli `incontri` qui sotto, quelli con
     una data e un posto. La confusione era nel nome delle chiavi prima ancora
     che nei testi, ed e' il motivo per cui vale la pena rinominarle invece di
     cambiare solo le stringhe. */
  notizie: {
    mostraAltre: 'Mostra altre {n} notizie',
    mostraUnAltra: 'Mostra l’ultima notizia',
    titolo: 'Notizie',
    liveCaricamento: 'Caricamento delle notizie in corso.',
    liveCaricati: '{n} notizie caricate.',
    liveVuoto: 'Non c’è ancora nessuna notizia.',
    spentoTitolo: 'Le notizie non sono collegate',
    spentoTesto:
      'Manca la configurazione di Firebase. Non è un errore del sito: è il passo che manca alla prima installazione, ed è spiegato nel README.',
    erroreTitolo: 'Non riusciamo a caricare le notizie',
    vuotoTitolo: 'Ancora nessuna notizia',
    vuotoTesto:
      'Qui finiranno gli annunci e le cose che succedono nella community. Nel frattempo puoi già presentarti.',
    unaNotizia: 'notizia',
    tanteNotizie: 'notizie',
  },

  sponsorRiservato: {
    titolo: 'Dati riservati',
    spiegazione:
      'Visibile solo a voi organizzatori. Il livello NON compare sul sito e non è leggibile da nessun altro: sta in una collection separata che le regole aprono solo agli admin.',
    livello: 'Livello',
    nessuno: 'non impostato',
    nota: 'Nota interna',
    notaAiuto: 'Accordi, contatti, scadenze. Resta fra voi.',
    salva: 'Salva',
    salvato: 'Salvato.',
  },

  incontri: {
    prossimi: 'Prossimi incontri',
    titolo: 'Incontri',
    giaFatti: 'Già fatti',
    iscriviti: 'Iscriviti',
    dataDaDefinire: 'data da definire',
  },

  /* --- la fila di persone sulla home -------------------------------------- */
  persone: {
    occhiello: 'Chi c\u2019\u00e8',
    titolo: 'Le persone di YET',
    testo:
      'Studenti, autodidatti, fondatori alle prime armi. Scorri per conoscerne qualcuno, o apri la vetrina per vederli tutti.',
    tutti: 'Vedi tutti i {n} profili',
    tuttiFila: 'profili in vetrina',
    apriVetrina: 'Apri la vetrina',
    precedente: 'Scorri indietro',
    successiva: 'Scorri avanti',
    regione: 'Alcune persone di YET',
  },

  /* --- blocchi della home che mostrano cosa e' gia' successo --------------- */
  prova: {
    numeroIncontri: 'incontri gi\u00e0 fatti',
    numeroIncontro: 'incontro gi\u00e0 fatto',
    numeroCitta: 'citt\u00e0 da cui arrivano gli YET',
    numeroCittaUna: 'citt\u00e0, la prima di molte',
    serateOcchiello: 'Gi\u00e0 successo',
    serateTitolo: 'Dove ci siamo visti',
    serateTesto:
      'Non \u00e8 un programma: \u00e8 quello che abbiamo gi\u00e0 fatto. Ogni serata ha la sua pagina.',
    serateTutte: 'Tutti gli incontri',
    ospiti: 'Ci hanno ospitato e sono saliti a parlare',
  },

  /* --- galleria di una serata --------------------------------------------- */
  galleria: {
    titolo: 'Le foto della serata',
    unaFoto: '{n} foto',
    tanteFoto: '{n} foto',
    /* Il nome accessibile del riquadro. Parte dalla didascalia quando c'e',
       perche' chi naviga a voce cerca il contenuto, non la posizione. */
    apri: 'Apri la foto {n} di {tot}',
    apriConAlt: '{alt}. Foto {n} di {tot}',
    senzaDidascalia: 'Foto {n} della serata',
    posizione: '{n} di {tot}',
    precedente: 'Foto precedente',
    successiva: 'Foto successiva',
    chiudi: 'Chiudi l\u2019ingrandimento',
    /* Accanto al numero delle foto: "tocca" sul telefono, "clicca" dove
       c'e' un puntatore. Se ne vede sempre una sola. */
    toccaPerIngrandire: 'tocca per ingrandire',
    cliccaPerIngrandire: 'clicca per ingrandire',
    /* Sotto il mosaico, quando le foto sono piu' di quelle che ci stanno. */
    guardaTutte: 'Guarda tutte le {n} foto',
  },

  /* --- resoconto di una serata -------------------------------------------- */
  evento: {
    tuttiGliIncontri: 'Tutti gli incontri',
    presenti: 'Presenti',
    dove: 'Dove',
    ospiti: 'Sono intervenuti',
    senzaFoto: 'Le foto di questa serata non ci sono.',
    caricoFoto: 'Sto caricando le foto della serata…',
    erroreFoto: 'Non riesco a caricare le foto della serata. Di solito è la connessione, o un blocco nel browser.',
    riprova: 'Riprova',
    /* Il credito al fotografo. {chi} arriva da config/eventi.js, dove sta
       scritto come vuole essere citato lui. */
    fotoDi: 'Foto di {chi}',
    /* L'etichetta della riga col nome del fotografo, nella scheda accanto
       al racconto. */
    fotoDiEtichetta: 'Foto di',
    altri: 'Gli altri Volumi',
    mancanteTitolo: 'Questa serata non c\u2019\u00e8.',
    mancanteTesto:
      'L\u2019indirizzo non corrisponde a nessuna serata. Pu\u00f2 essere un link vecchio, o un refuso.',
    guarda: 'Guarda la serata',
  },

  /* --- cancellazione del profilo ----------------------------------------- */
  cancella: {
    titolo: 'Cancellare il profilo',
    testo:
      'Rimuove il tuo profilo dall’elenco dei membri e il tuo account di accesso. È definitivo: nome, bio, foto e link spariscono e non si recuperano.',
    bottone: 'Cancella il mio profilo',
    gruppo: 'Conferma la cancellazione',
    domanda: 'Sicuro? Non si torna indietro.',
    inCorso: 'Cancellazione…',
    conferma: 'Sì, cancella tutto',
    annulla: 'No, torna indietro',
    errore: 'Non è stato possibile completare la cancellazione.',
  },

  /* --- cancello dell'area riservata -------------------------------------- */
  gate: {
    controllo: 'Sto controllando i permessi…',
    riservataTitolo: 'Area riservata',
    riservataTesto:
      'Da qui si seguono le candidature e si scrivono notizie e incontri. Accedi con il tuo account Google da admin per continuare.',
    accediGoogle: 'Accedi con Google',
    nonAdminTitolo: 'Non hai i permessi',
    nonAdminTesto:
      'Sei entrato come {email}, che non è fra gli amministratori della community. Se pensi che sia un errore, scrivi a chi gestisce il sito.',
    nonAdminDove1: 'La lista si trova in',
    nonAdminDove2: 'e, soprattutto, in',
    tornaHome: 'Torna alla home',
  },

  /* --- i social di un profilo -------------------------------------------- */
  social: {
    linkedin: 'LinkedIn',
    instagram: 'Instagram',
    sito: 'Sito',
    /* Il testo visibile ("LinkedIn") deve essere CONTENUTO in questa
       etichetta: lo chiede la WCAG 2.5.3, e chi comanda a voce dice "clicca
       LinkedIn". Cambiando l'ordine delle parole va tenuto dentro. */
    aria: '{social} di {nome} (si apre in una nuova scheda)',
  },

  /* --- vetrina ----------------------------------------------------------- */
  /* ---------------------------------------------------------------------
     LE DOMANDE DI SELEZIONE

     Vengono dal form che Greta aveva scritto a parte. Le etichette stanno
     qui e non in config/candidatura.js perche' il sito e' bilingue e c'e'
     uno script che controlla che i due cataloghi combacino: scritte li',
     quel controllo non le vedrebbe e l'inglese resterebbe indietro.
     --------------------------------------------------------------------- */
  candidatura: {
    punteggio: '{punti} criteri su {su}',
    eta: '{anni} anni',
    nessuna: 'Non ha ancora risposto alle domande di selezione.',
    titolo: 'Due parole su dove sei',
    lead: 'Serve a capire a che punto sei. Chi è all’inizio ci interessa quanto chi ha già utenti.',
    /* L'etichetta accanto al titolo: chi scrive un numero di telefono deve
       sapere dove finisce PRIMA di scriverlo. */
    privato: 'Lo leggiamo solo noi',

    dataNascita: 'Data di nascita',
    dataNascitaHint: 'Il club va dai 16 ai 23 anni.',
    dataNascitaErrore: 'Controlla la data: così non torna.',

    whatsapp: 'Numero WhatsApp',
    whatsappHint: 'È lì che ci si organizza fra un incontro e l’altro.',
    whatsappErrore:
      'Il numero non sembra giusto: controlla le cifre (per esempio 333 1234567) e, se non è italiano, mettici il prefisso.',

    occupazione: 'Cosa fai adesso',
    occupazioneScuola: 'Scuola',
    occupazioneUniversita: 'Università',
    occupazioneLavoro: 'Lavoro',
    occupazioneAltro: 'Altro',

    ruolo: 'Come ti collochi',
    ruoloAspiranteFounder: 'Voglio diventare founder',
    ruoloFounder: 'Sono già founder',
    ruoloStartup: 'Lavoro in una startup',
    ruoloCurioso: 'Sono qui per curiosità',

    stadioProgetto: 'A che punto è quello che stai costruendo',
    stadioNessuno: 'Niente, per ora',
    stadioIdea: 'Ho un’idea',
    stadioProdotto: 'Sto costruendo il prodotto',
    stadioUtenti: 'Ho già utenti o clienti',

    progettoLink: 'Link al progetto',
    progettoLinkHint: 'Anche una pagina sola va bene.',
    progettoLinkNessuno: 'Non c’è ancora niente da vedere',

    nPitch: 'Quante volte l’hai presentato a un pubblico',
    nPitchMai: 'Mai',
    nPitchUno: 'Una volta',
    nPitchPiu: 'Più di una',

    nEventi: 'A quanti eventi del settore sei stato',
    nEventiZero: 'Nessuno',
    nEventiUno: 'Uno',
    nEventiPiu: 'Due o più',

    eventiQuali: 'Quali',
    eventiQualiHint: 'Anche solo i nomi, come te li ricordi.',

    motivazione: 'Perché vuoi entrare',
    motivazioneHint: 'Due righe bastano · {rimasti} caratteri rimasti',

    fonte: 'Come ci hai conosciuti',
    fonteInstagram: 'Instagram',
    fonteWhatsapp: 'WhatsApp',
    fonteEvento: 'A un evento',
    fontePassaparola: 'Passaparola',
    fonteAltro: 'Altro',

    consensi: 'Prima di mandare',
    consensoPrivacy:
      'Ho letto come trattate i miei dati e sono d’accordo.',
    consensoWhatsapp:
      'Potete scrivermi su WhatsApp per parlare della candidatura.',
    consensoMancante: 'Servono tutti e due per mandare la candidatura.',

    minorenne:
      'Hai meno di 16 anni. Puoi mandarla lo stesso, ma prima di farti entrare dobbiamo parlare con chi è responsabile per te: ti scriviamo noi.',
    fuoriFascia:
      'Il club va dai 16 ai 23 anni e tu sei fuori da quella fascia. Mandala lo stesso se ti va: la leggiamo comunque.',

    invia: 'Manda la candidatura',
    inviata: 'Candidatura mandata',
    inviataTesto:
      'L’abbiamo ricevuta. Ti scriviamo noi, su WhatsApp o per email. Finché non ti rispondiamo il tuo profilo non lo vede nessuno.',
    anteprima: 'Così ti vedranno in vetrina',
    modifica: 'Cambia una risposta',
    intantoEventi: 'Intanto guarda gli eventi',

    /* Il dettaglio del punteggio, nel pannello. Lo legge solo chi organizza. */
    criterio: {
      pitch: 'Ha pitchato più di 1 volta',
      prodotto: 'Sta costruendo il prodotto o ha già utenti/clienti',
      eventi: 'Ha partecipato ad almeno 1 evento startup',
      ambizione: 'Vuole diventare founder, è già founder o lavora in una startup',
    },

    proposta: {
      accettato: 'Da accettare',
      valutare: 'Da valutare',
      eventi: 'Solo eventi',
    },

    stato: {
      nuovo: 'Nuovo',
      contattato: 'Contattato',
      accettato: 'Community Plus',
      eventi: 'Solo event',
      escluso: 'Escluso',
      minorenne: 'U16, da sentire',
    },
  },

  /* ---------------------------------------------------------------------
     SISTEMARE IL PROFILO DI UN MEMBRO
     --------------------------------------------------------------------- */
  membriAdmin: {
    mostraAltri: 'Mostrane altri {n}',
    conteggio: '{visti} di {totale}',
    titolo: 'I profili',
    intro:
      'Qui si sistema il profilo di un membro: la foto che non si carica, un nome scritto male, una bio rimasta vuota. Non si possono toccare i profili degli altri admin, e lo stato (approvato o in attesa) si cambia dalla coda delle richieste.',
    cerca: 'Cerca una persona',
    nessuno: 'Nessuno con questo nome.',
    senzaCitta: 'città non indicata',
    senzaFoto: 'senza foto',
    modifica: 'Modifica',
    modificaAria: 'Modifica il profilo di {nome}',
    chiudi: 'Chiudi',
    cambiaFoto: 'Cambia la foto',
    incollaFoto: 'oppure copia l’immagine e incollala qui con Ctrl+V',
    preparo: 'Preparo…',
    formatoFoto: 'La foto dev’essere un’immagine JPEG, PNG, WebP o AVIF.',
    nome: 'Nome',
    citta: 'Città',
    bio: 'Bio',
    sito: 'Sito',
    salva: 'Salva il profilo',
    salvo: 'Salvo…',
    salvato: 'Salvato',
    annulla: 'Annulla',
    erroreLettura: 'Non riesco a leggere i profili.',
    erroreSalvataggio:
      'Non riesco a salvare. Se dice che mancano i permessi, le regole sul database sono ancora quelle vecchie e vanno ripubblicate.',
  },

  /* ---------------------------------------------------------------------
     LA PAGINA CON LE SOLE RICHIESTE
     --------------------------------------------------------------------- */
  richiestePagina: {
    titolo: 'Chi ha chiesto di entrare',
    intro:
      'Le richieste in attesa, con le risposte di selezione e il punteggio. Finché non approvi qualcuno, il suo profilo non lo vede nessuno.',
    nota:
      'Una mail a info arriva, quando qualcuno si candida: la manda uno script su Google Apps Script, perché una chiave di posta messa nel sito la leggerebbe chiunque apra il codice. Dentro però c’è solo il nome e l’indirizzo: le risposte si leggono qui, dietro l’accesso.',
    spento: 'Firebase non è configurato, quindi non c’è niente da leggere.',
    soloRichieste: 'Apri solo le richieste',
    senzaCandidatura: 'Profili in attesa senza candidatura',
  },

  /* ---------------------------------------------------------------------
     LE CANDIDATURE GIA' MANDATE, NEL PANNELLO

     Due pagine: l'elenco con i filtri (candidaturePagina) e la scheda di una
     sola candidatura (schedaCandidatura).
     --------------------------------------------------------------------- */
  candidaturePagina: {
    titolo: 'Candidature YET',
    intro:
      'Tutte le candidature mandate, non solo quelle in attesa: a chi hai già scritto, chi ti manca e come è finita. La coda delle richieste si svuota, questo elenco resta.',
    nienteEmail:
      'Qui non ci sono le email, e non è una dimenticanza: i profili non la contengono perché l’informativa promette che non finisca in vetrina, e senza un server non si può leggere quella di un altro. Si scrive su WhatsApp, che è il canale che la persona ha autorizzato mandando la candidatura.',
    spento: 'Firebase non è configurato, quindi non c’è niente da leggere.',

    erroreTitolo: 'Le candidature non si caricano',
    errorePermessi:
      'Il database ha rifiutato la lettura. La tua email è fra gli admin in firestore.rules?',
    erroreGenerico: 'Qualcosa non ha risposto. Riprova fra un momento.',

    vuotoTitolo: 'Ancora nessuna candidatura',
    vuotoTesto: 'Quando qualcuno risponde alle domande di selezione, compare qui.',

    numeriAria: 'I numeri delle candidature',
    conteggi: {
      totale: 'Totale',
      daScrivere: 'Da scrivere',
      nelSito: 'Nel sito',
      esclusi: 'Esclusi',
      u16: 'U16',
      senzaLinkedin: 'Senza LinkedIn',
    },

    cerca: 'Cerca nome, telefono, città',
    scrittoFiltro: {
      aria: 'Filtra per scritto o no',
      tutti: 'Scritto e non',
      daScrivere: 'Da scrivere',
      scritto: 'Scritto su WA',
    },
    esito: {
      aria: 'Filtra per esito',
      tutti: 'Tutti gli esiti',
      nonDeciso: 'Non ancora deciso',
      accettato: 'Nel sito',
      escluso: 'Esclusi',
    },
    fascia: {
      aria: 'Filtra per fascia d’età',
      tutte: 'Tutte le fasce',
      u16: 'Sotto i 16',
      dentro: 'Dai 16 ai 23',
      over: 'Sopra i 23',
      ignota: 'Età non chiara',
    },
    soloSenzaLinkedin: 'Senza LinkedIn',
    filtra: 'Filtra',
    azzera: 'Azzera',

    esporta: 'Esporta contatti CSV per esito finale:',
    scarica: 'Scarica CSV',
    csv: {
      nome: 'Nome',
      whatsapp: 'WhatsApp',
      citta: 'Città',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
    },

    risultati: '{n} risultati',
    unRisultato: '1 risultato',
    nessunRisultato: 'Nessuna candidatura con questi filtri.',

    senzaNome: 'Senza nome',
    daScrivere: 'Da scrivere',
    scritto: 'Scritto su WA',
    senzaLinkedin: 'Senza LinkedIn',
    badge: {
      accettato: 'Nel sito',
      escluso: 'Escluso',
    },
    whatsapp: 'WhatsApp',
    apri: 'Apri la scheda',

    scritturaRifiutata: 'Il database ha rifiutato la modifica.',
    operazioneFallita: 'Non è andata. Riprova.',
  },

  gruppo: {
    titolo: 'Il gruppo WhatsApp',
    riassunto: '{numeri} numeri caricati · {mancanti} senza candidatura',
    spiega:
      'I numeri servono solo qui, a riconoscere chi del gruppo si è già candidato e chi no: non compaiono da nessuna parte sul sito.',
    incolla: 'Incolla i numeri (si aggiungono a quelli già caricati)',
    trovati: '{n} numeri riconosciuti nel testo incollato.',
    salva: 'Salva',
    salvato: 'Salvato.',
    regole: 'Il database ha rifiutato: vanno ripubblicate le regole Firestore.',
    mancantiTitolo: 'Nel gruppo ma senza candidatura ({n})',
    badge: 'Nel gruppo',
  },

  schedaCandidatura: {
    tutte: 'Tutte le candidature',
    nonTrovata: 'Questa candidatura non c’è.',
    navigazione: 'Le candidature',

    fascia: {
      u16: 'sotto i {min}',
      dentro: 'fascia {min}-{max}',
      over: 'sopra i {max}',
    },
    candidataIl: 'candidatura del {data}',

    decisione: 'Decisione',
    nelSito: 'Nel sito:',
    si: 'sì',
    noEscluso: 'no, escluso',
    nonDeciso: 'non ancora deciso',
    ultimoContatto: 'Ultimo contatto:',
    mai: '—',
    conferma: {
      accettato: 'Conferma Community Plus',
      escluso: 'Escludi',
    },
    salvo: 'Salvo…',
    cosaFannoITasti:
      'Conferma mette il profilo nel sito e manda la mail di conferma. Escludi lo toglie. Puoi cambiare idea quando vuoi.',
    mail: {
      'in-corso': 'Mando la mail di conferma…',
      mandata: 'Mail di conferma mandata.',
      sconosciuto:
        'Il profilo è nel sito, ma la mail non è partita: questa persona si è iscritta prima che le mail esistessero, e lo script il suo indirizzo non l’ha mai visto. Avvisala tu su WhatsApp.',
      spenta:
        'Il profilo è nel sito. Le mail su questo sito non sono attive, quindi l’avviso va mandato a mano.',
      errore:
        'Il profilo è nel sito, ma la mail di conferma non è partita. Avvisa tu questa persona, e se succede di nuovo guarda in Esecuzioni su Apps Script.',
    },

    note: 'Note',
    notePlaceholder: 'Appunti dopo la chiamata, impressioni…',
    noteAvviso:
      'Queste note stanno dentro la candidatura, e la candidatura la può aprire anche la persona di cui parla. Scrivici quello che le diresti in faccia.',
    salvaNote: 'Salva note',
    salvate: 'Salvate.',



    /* LE STESSE DOMANDE, VISTE DA CHI LEGGE E NON DA CHI RISPONDE.
       Nel form sono rivolte alla persona ("Cosa fai adesso"); qui si sta
       leggendo la sua scheda, quindi parlano di lei ("Cosa fa oggi"). Sono
       chiavi a parte e non una riscrittura di candidatura.*, perche' quelle
       le usa il form e li' il "tu" e' giusto. */
    domanda: {
      dataNascita: 'Data di nascita',
      citta: 'Città',
      occupazione: 'Cosa fa oggi',
      ruolo: 'Si vede come',
      stadioProgetto: 'Progetto',
      progettoLink: 'Link/nome progetto',
      nPitch: 'Ha pitchato',
      nEventi: 'Eventi startup',
      eventiQuali: 'Quali eventi',
      fonte: 'Come ci ha conosciuto',
      motivazione: 'Cosa cerca in YET',
      chiE: 'Chi è',
    },
    risposte: 'Risposte',
    consensi: 'Consensi — Privacy {privacy} · WhatsApp {whatsapp} · il {data}',

    scritturaRifiutata: 'Il database ha rifiutato la modifica.',
    operazioneFallita: 'Non è andata. Riprova.',
  },

  /* ---------------------------------------------------------------------
     LE FOTO DELLE SERATE, CARICATE DAL PANNELLO
     --------------------------------------------------------------------- */
  galleriaAdmin: {
    titolo: 'Le foto delle serate',
    intro:
      'Dopo che un incontro è passato, qui ci carichi le foto. La prima della fila fa da copertina: è quella che si vede sulla tessera dell’incontro e in «Dove ci siamo visti».',
    peso:
      'Queste foto stanno nel database, non fra i file del sito: chi apre la pagina della serata le scarica tutte, ogni volta. Dieci foto fanno circa un megabyte e mezzo. Per le serate già pubblicate con le foto nei file conviene lasciarle dove sono.',
    gestisci: 'Le foto',
    chiudi: 'Chiudi',
    quante: '{n} foto',
    aggiungi: 'Aggiungi foto',
    carico: 'Carico…',
    incolla: 'oppure copia un’immagine e incollala qui con Ctrl+V',
    ancoraNiente: 'Nessuna foto per questa serata.',
    copertina: 'Copertina',
    descrizione: 'Cosa si vede nella foto',
    suAria: 'Sposta prima',
    giuAria: 'Sposta dopo',
    togliAria: 'Togli questa foto',
    salva: 'Salva le foto',
    salvo: 'Salvo…',
    annulla: 'Annulla',
    formato: 'La foto dev’essere un’immagine JPEG, PNG, WebP o AVIF.',
    troppe: 'Più di {max} foto per una sola serata sono troppe: la pagina diventa pesante.',
    nessunaSerata: 'Non c’è ancora nessun incontro passato.',
    erroreLettura: 'Non riesco a leggere gli incontri.',
    erroreSalvataggio:
      'Non riesco a salvare. Se dice che mancano i permessi, le regole sul database vanno ripubblicate.',
  },

  /* ---------------------------------------------------------------------
     CHI CI HA OSPITATO, MODIFICABILE DAL PANNELLO
     --------------------------------------------------------------------- */
  ospitiAdmin: {
    titolo: 'Chi ci ha ospitato',
    intro:
      'La striscia che scorre sotto «Dove ci siamo visti», sulla home. Il primo della fila è quello che si vede per primo quando il nastro parte.',
    nome: 'Nome',
    aggiungi: 'Aggiungi un nome',
    salva: 'Salva l’elenco',
    salvo: 'Salvo…',
    fatto: 'Salvato',
    nessuno: 'L’elenco è vuoto: la striscia non si vede.',
    perToglierla: 'Per far sparire la striscia dalla home, togli tutti i nomi e salva.',
    suAria: 'Sposta prima',
    giuAria: 'Sposta dopo',
    togliAria: 'Togli questo nome',
    erroreLettura:
      'Non riesco a leggere l’elenco salvato: qui sotto ci sono i nomi che il sito mostra adesso. Se dice che mancano i permessi, le regole sul database vanno ripubblicate.',
    erroreSalvataggio:
      'Non riesco a salvare. Se dice che mancano i permessi, le regole sul database vanno ripubblicate.',
  },

  /* --- la mappa della vetrina ------------------------------------------- */
  mappa: {
    titolo: 'Da dove veniamo',
    personaUna: '{n} persona',
    personeTante: '{n} persone',
    ancoraNessuno: 'ancora nessuno, per ora',
    cittaUna: '{n} città,',
    cittaTante: '{n} città,',
    regioni: '{n} regioni su {totale}',
    /* Non "dall'estero": fra chi la mappa non sa mettere c'e' anche chi ha
       scritto il nome della citta' in un modo che il dizionario non conosce,
       e dire estero sarebbe inventare. */
    fuori: '(+{n} fuori mappa)',
    postoAria: '{citta}, {persone}. Mostra i profili',
    postoAriaScelto: '{citta}, {persone}. Torna a tutti i profili',
    legendaPosto: 'Qui c’è qualcuno di YET',
    legendaRegione: 'Regione con membri',
    legendaVuota: 'Ancora nessuno',
    toccaPerFiltrare: 'tocca per filtrare',
    /* Nella home: il puntino porta alla vetrina di quella citta'. */
    toccaPerVedere: 'tocca per vedere chi c’è',
    suggerimento: 'Tocca un puntino per filtrare',
  },

  vetrina: {
    eyebrow: 'La community',
    titolo: 'Vetrina',
    lead:
      'Chi costruisce qualcosa dentro YET: studenti, autodidatti, fondatori alle prime armi, da Torino e dal resto d’Italia.',
    leadSecond: 'Apri un profilo per leggere la presentazione completa e trovare i contatti.',
    contatoreUno: 'persona nella community',
    contatoreTanti: 'persone nella community',
    nomeRipiego: 'Membro YET',
    tuoProfilo: 'Il tuo profilo',
    /* In inglese anche qui: e' come si presentano loro, e nessuno dice
       "cofondatrice" parlando del proprio club. */
    cofondatore: 'Co-Founder',
    organizza: 'Organizza',
    /* Il distintivo di chi e' referente di una citta'. La citta' arriva da
       config/citta.js, dove e' scritta come si vuole leggerla. */
    organizzaCitta: 'Organizza {citta}',
    bioVuota: 'Bio in arrivo - {nome} non si è ancora presentato.',
    leggiProfilo: 'Leggi il profilo',
    liveCaricamento: 'Caricamento dei profili in corso.',
    liveErrore: 'Caricamento dei profili non riuscito.',
    liveCaricatoUno: '{n} profilo caricato.',
    liveCaricatiTanti: '{n} profili caricati.',
    /* Annunciati quando c'e' un filtro attivo: chi non vede lo schermo deve
       sapere che le tessere sono diminuite perche' l'ha chiesto lui. */
    liveCittaUno: '{n} profilo a {citta}.',
    liveCittaTanti: '{n} profili a {citta}.',
    filtroTitolo: 'Filtra per città',
    filtroTutti: 'Tutti',
    filtroAriaUno: '{citta} {n} profilo',
    filtroAriaTanti: '{citta} {n} profili',
    spentoTitolo: 'Elenco non disponibile',
    spentoTesto:
      'Questa copia del sito non ha le chiavi di Firebase configurate, quindi i profili non possono essere caricati. Il resto del sito funziona normalmente.',
    erroreTitolo: 'Non riusciamo a caricare i profili',
    errorePermessi:
      'La lettura dell’elenco è stata rifiutata dal server. Riprova, e se il problema resta scrivici.',
    erroreGenerico:
      'Qualcosa è andato storto nel leggere l’elenco dei membri. Può essere la connessione.',
    erroreRete:
      'Non riusciamo a raggiungere il database dei profili. Può essere la connessione, oppure un blocco del browser: un’estensione che ferma i domini di Google, o la protezione antitracciamento in modalità rigorosa. Se ne hai una attiva, disattivala per questo sito e riprova.',
    vuotoTitolo: 'Ancora nessun profilo',
    vuotoTesto:
      'Nessuno si è ancora presentato. Puoi essere il primo: iscriviti, accedi e scrivi due righe su cosa stai costruendo.',
    chiOrganizza: 'Chi organizza',
    chiOrganizzaNota:
      'Tengono in piedi la community, pubblicano le notizie e organizzano gli incontri nelle città.',
    iMembri: 'I membri',
    laCommunity: 'La community',
    profiloUno: 'profilo',
    profiliTanti: 'profili',
    numeroPersona: 'persona',
    numeroPersone: 'persone',
    numeroCitta: 'città',
    numeroRegioni: 'regioni su {totale}',
    numeroRegione: 'regione su {totale}',
    numeriTitolo: 'La vetrina in numeri',
    altreCitta: 'Altre {n} città',
    mostraAltri: 'Mostra altri profili',
    mostrati: '{n} di {tot}',
  },

  /* --- pagina di un profilo ---------------------------------------------- */
  profilo: {
    condividi: 'Condividi',
    condivisioneTesto: 'Guarda il profilo di {nome} su YET.',
    condivisione: {
      copiato: 'Indirizzo copiato negli appunti.',
      fallito: 'Non sono riuscito a copiare. Puoi copiare l’indirizzo dalla barra del browser.',
    },
    caricamento: 'Sto caricando il profilo.',
    nonTrovatoTitolo: 'Questo profilo non c’è',
    nonTrovatoTesto:
      'Può essere stato cancellato, oppure il link è incompleto. L’elenco di chi c’è adesso è nella vetrina.',
    tornaVetrina: 'Torna alla vetrina',
    vetrina: 'Vetrina',
    spentoTitolo: 'Profilo non disponibile',
    spentoTesto:
      'Manca la configurazione di Firebase, quindi i profili non possono essere letti. Non è un errore del sito: è il passo che manca alla prima installazione, ed è spiegato nel README.',
    erroreTitolo: 'Non riesco a leggere questo profilo',
    erroreTesto: 'Riprova fra poco.',
    attesaTitolo: 'Questo profilo non è ancora pubblico.',
    attesaTesto:
      'Lo vedi perché è il tuo, o perché organizzi la community. Comparirà nella vetrina appena approvato.',
    nelClubDal: 'Nel club dal {data}',
    modifica: 'Modifica il profilo',
    chiSono: 'Chi sono',
    presentazioneVuota: '{nome} non ha ancora scritto la sua presentazione.',
    doveTrovarmi: 'Dove trovarmi',
    project: 'Cosa sto costruendo',
    looking: 'Cosa cerco',
    skills: 'Cosa so fare',
  },

  /* --- titolo della scheda del browser ----------------------------------
     Si vede nella linguetta e nella cronologia, quindi è testo come gli
     altri. Il puntino centrale è quello del marchio, non un trattino. */
  titoli: {
    eventi: 'Eventi · YET',
    contatti: 'Contatti · YET',
    brand: 'Brand · YET',
    sponsor: 'Partner · YET',
    privacy: 'Privacy · YET',
    cookie: 'Cookie · YET',
    notFound: 'Pagina non trovata · YET',
  },

  /* --- eventi ------------------------------------------------------------ */
  eventi: {
    titolo: 'Cosa succede',
    lead:
      'Incontri, annunci e cose che stiamo costruendo. Facciamo eventi in tutta Italia: se vuoi organizzarne uno dove stai tu, scrivici.',
    unIncontro: '{n} incontro',
    tantiIncontri: '{n} incontri',
    organizzaTitolo: 'Un incontro YET nella tua città?',
    organizzaTesto:
      'Se vivi a Palermo o a Udine puoi trovare gente della tua stessa città e contribuire a fare eventi proprio dove sei tu.',
    organizzaAzione: 'Scrivici',
    alPannello: 'Aggiungi o modifica gli incontri dal pannello',
  },

  /* --- contatti ---------------------------------------------------------- */
  contatti: {
    titolo: 'Parliamone.',
    lead:
      'Che sia un’idea da costruire, una domanda o solo curiosità: qui trovi tutti i modi per raggiungerci. Rispondiamo appena possibile.',
    mailTitolo: 'Scrivici una mail',
    scrivi: 'Scrivi una mail',
    copia: 'Copia',
    copiaAria: 'Copia l’indirizzo {email}',
    copiato: 'Indirizzo copiato negli appunti.',
    copiaFallita:
      'Non è stato possibile copiare automaticamente: l’indirizzo è selezionato, usa Ctrl+C (⌘+C su Mac).',
    mailMancante:
      'L’indirizzo non è configurato. Nel frattempo scrivici su uno dei canali qui sotto.',
    doveCiTrovi: 'Dove ci trovi',
    nessunCanaleTesto:
      'Stiamo sistemando i nostri profili. Nel frattempo la mail qui sopra funziona benissimo.',
    doveSiamo: 'Dove siamo',
    partenza: 'Nati a {citta}, presenti in tutta Italia.',
    raggio:
      'Facciamo eventi in tutta Italia: se vivi a Palermo o a Udine, puoi trovare gente della tua stessa città e contribuire a fare eventi proprio dove sei tu.',
    caffe: 'E, ovvio: se sei di passaggio a {citta}, scrivici e ci prendiamo un caffè.',
  },

  /* --- brand identity ---------------------------------------------------- */
  brand: {
    eyebrow: 'Brand identity',
    titolo: 'Il marchio',
    lead:
      'Se devi mettere {nome} su una locandina, una slide o un post, i file e le regole sono qui. Serve a evitare la fine che fanno tutti i loghi delle associazioni: sette versioni diverse in giro, nessuna giusta.',
    logoTitolo: 'Il logo',
    logoChiaroAlt: 'Il logo YET nella versione chiara',
    logoScuroAlt: 'Il logo YET nella versione scura',
    logoChiaro: 'Versione chiara, per fondi scuri',
    logoScuro: 'Versione scura, per fondi chiari',
    scarica: 'Scarica PNG',
    logoNota:
      'Il marchio è un’immagine, non una scritta: non va mai ricomposto scrivendo «YET» con un carattere qualsiasi. La lettera finale è fatta di due segni, e quelli sono il simbolo.',
    lancetteTitolo: 'Le lancette',
    lancetteAlt: 'Le due lancette del marchio YET: una freccia coral e una barra diagonale',
    lancetteNota1:
      'La lettera finale del marchio è fatta di due segni che sembrano le lancette di un orologio. Presi da soli diventano un elemento grafico riutilizzabile: divisori fra le sezioni, decorazione, icona.',
    lancetteNota2: 'Si possono ruotare e scalare. Non si deformano e non si ricolorano.',
    coloriTitolo: 'I colori',
    coloriNota:
      'Tre, e bastano. I rapporti di contrasto qui sotto sono calcolati con la formula WCAG, non stimati a occhio: servono a sapere quando un colore si può usare per il testo e quando no.',
    copiaColore: 'Copia il codice colore {hex}',
    copiato: 'Copiato',
    copiatoLive: '{hex} copiato negli appunti.',
    copiaErroreLive: 'Non riesco a copiare. Selezionalo a mano.',
    copiaErrore: 'Il browser non mi lascia copiare. Selezionalo a mano, è {hex} e simili.',
    colori: {
      coral: {
        nome: 'Coral',
        ruolo: 'L’accento. La freccia del marchio, i dettagli, un solo elemento per schermata.',
        nota: 'Su fondo scuro fa 4,2:1. Va bene per titoli e icone, non per il testo piccolo.',
      },
      beige: {
        nome: 'Beige',
        ruolo: 'Il fondo delle stampe e il testo sul sito scuro. È il colore che si vede di più.',
        nota: 'Sul nero caldo fa 16,3:1, il massimo della scala.',
      },
      nero: {
        nome: 'Nero caldo',
        ruolo: 'Il testo sulle stampe, il fondo del sito. Non è il nero puro, tira al marrone.',
        nota: 'Il nero assoluto (#000) accanto al beige sembra un buco: non usarlo.',
      },
    },
    carattereTitolo: 'Il carattere',
    carattereNota1:
      'Un solo carattere per tutto. Titoli in Extrabold (800), testo in Regular (400), etichette e bottoni in Semibold (600). È gratuito e si scarica da',
    regoleTitolo: 'Sì e no',
    si: 'Sì',
    no: 'No',
    regole: {
      spazio: {
        si: 'Lascia respirare il marchio: almeno l’altezza della “Y” di spazio vuoto tutto intorno.',
        no: 'Non stringerlo fra altri elementi.',
      },
      versione: {
        si: 'Usa la versione chiara sui fondi scuri e quella scura sui fondi chiari.',
        no: 'Non mettere quella scura su una foto scura: la parte nera sparisce e resta una freccia sospesa.',
      },
      scala: {
        si: 'Scalalo tenendo le proporzioni.',
        no: 'Non allargarlo, non stringerlo, non inclinarlo.',
      },
      mono: {
        si: 'Se ti serve monocromatico, usa il beige o il nero pieni.',
        no: 'Non ricolorarlo di altri colori, e non mettere la freccia di un colore diverso dal coral.',
      },
    },
  },

  /* --- sponsor ----------------------------------------------------------- */
  sponsor: {
    eyebrow: 'Partner',
    titolo: 'Chi cammina con noi',
    lead:
      '{nome} non ha quote di iscrizione: chi entra non paga niente. Quello che serve per organizzare un evento (una sala, il pranzo, il materiale) arriva da chi decide di darci una mano, e molto di quello che facciamo nasce insieme ad altre realtà.',
    chiCe: 'Chi c’è',
    /* I due gruppi della pagina. Sono anche le due scelte del pannello. */
    gruppi: {
      sponsor: 'Sponsor',
      partner: 'Partnership',
    },
    liveCaricamento: 'Caricamento dei partner in corso.',
    liveCaricati: '{n} partner caricati.',
    erroreTitolo: 'Non riusciamo a caricare i partner',
    errorePermessi:
      'Il server ha rifiutato la lettura: le regole Firestore pubblicate sono più vecchie del sito.',
    vuotoTitolo: 'Nessun partner, per ora',
    vuotoTesto: 'Stiamo partendo adesso. Se volete essere i primi, il posto è libero e si vede.',
    apreSito: '{nome}, apre il sito in una nuova scheda',
    cosaOffriamo: 'Cosa offriamo',
    offerta: {
      visibilita: {
        titolo: 'Visibilità dove conta',
        testo:
          'Il logo su questa pagina, sui materiali degli eventi e nei post che li raccontano. Non un banner in fondo a una pagina che nessuno apre.',
      },
      accesso: {
        titolo: 'Accesso diretto',
        testo:
          'Ragazzi fra i 16 e i 23 anni che stanno già costruendo qualcosa. Se cercate stagisti, collaboratori o semplicemente gente sveglia, sono qui.',
      },
      evento: {
        titolo: 'Un evento vostro',
        testo:
          'Potete ospitare un incontro, portare una sfida vera da risolvere, o raccontare come avete costruito la vostra azienda. Funziona meglio di qualsiasi logo.',
      },
    },
    parliamone: 'Parliamone',
    parliamoneTesto:
      'Non abbiamo un listino e non vi manderemo una presentazione da venti slide. Scriveteci cosa fate e cosa vi interessa, e vi diciamo se ha senso.',
    scriviciA: 'Scrivici a {email}',
    altriCanali: 'Gli altri canali',
  },

  /* --- join: la pagina d'ingresso e il proprio profilo -------------------- */
  join: {
    titolo: 'Entra in YET',
    lead: 'Tre minuti, nessuna quota. Le domande servono a conoscerti, non a darti un voto.',
    liveControllo: 'Sto controllando se hai già effettuato l’accesso.',
    configTitolo: 'Firebase non è configurato.',
    configTesto1: 'Le variabili',
    configTesto2:
      'non sono state impostate, quindi accesso e salvataggio non possono funzionare. Il resto del sito si naviga normalmente.',
    continuaGoogle: 'Continua con Google',
    aperturaGoogle: 'Sto aprendo la finestra di Google…',
    inAppTitolo: 'Sei dentro Instagram o TikTok?',
    inAppTesto: 'Da lì Google non fa entrare. Apri la pagina in Safari o Chrome dal menu «…» dell’app.',
    ctaNota: 'Serve solo un account Google. Niente password nuove, niente newsletter.',

    /* I quattro passi: accanto al modulo sul computer, sotto il bottone di
       Google sul telefono. Il numero lo mette la pagina, qui solo le parole. */
    passi: {
      google: 'Accedi con Google',
      googleTesto: 'Un tocco, niente password nuove.',
      googleFatto: 'Fatto.',
      profilo: 'Il tuo profilo',
      profiloTesto: 'Quello che vedono tutti in vetrina.',
      domande: 'Due parole su dove sei',
      domandeTesto: 'Lo leggiamo solo noi.',
      risposta: 'Ti scriviamo noi',
      rispostaTesto:
        'Su WhatsApp o per email. Finché non rispondiamo il profilo non lo vede nessuno.',
      fatto: '(fatto)',
    },

    /* La barra che resta in alto sul telefono mentre si compila il modulo. */
    avanzamento: '{n} di {totale}',

    /* Gli errori dell'accesso con Google. Le voci `auth/...` arrivano da
       Firebase; `inApp` è un codice nostro, lo mette lib/auth.jsx quando
       riconosce il browser interno di un'app. */
    accesso: {
      popupChiuso: 'Hai chiuso la finestra di Google prima di finire. Puoi riprovare quando vuoi.',
      popupBloccato:
        'Il browser ha bloccato la finestra di Google. Consenti i popup per questo sito e riprova, oppure apri il sito in Safari o Chrome.',
      inApp:
        'Stai navigando dentro un’altra app (Instagram, LinkedIn o simili), e Google non permette l’accesso da qui. Apri il sito in Safari o in Chrome e riprova.',
      rete: 'Connessione assente o instabile. Controlla la rete e riprova.',
      dominio: 'Questo indirizzo non è fra i domini autorizzati del progetto Firebase.',
      nonAttivo: 'Il login con Google non è ancora attivo su questo progetto Firebase.',
      troppiTentativi: 'Troppi tentativi ravvicinati. Aspetta qualche minuto e riprova.',
      nonConfigurato:
        'Firebase non è configurato, quindi l’accesso non è disponibile: copia .env.example in .env e riavvia il server.',
      generico: 'Accesso non riuscito. Riprova fra un momento.',
    },

    /* Gli errori del salvataggio. `permessi` è lungo di proposito: "le regole
       non permettono questa operazione" è vero e inutile, mentre la causa
       vera è quasi sempre una sola e dirla fa risparmiare mezz'ora. */
    salvataggio: {
      permessi:
        'Firestore ha rifiutato il salvataggio. Quasi sempre vuol dire che le regole pubblicate sul database sono più vecchie di quelle del progetto: apri la console Firebase → Firestore Database → Regole e incolla il contenuto aggiornato di firestore.rules, poi premi Pubblica.',
      lento:
        'Firestore non ha risposto in tempo. Probabilmente è la connessione: riprova fra un momento.',
      sessione: 'La sessione è scaduta. Esci e rientra con Google, poi riprova.',
      generico: 'Qualcosa è andato storto durante il salvataggio.',
    },

    /* Il modulo: il profilo pubblico, le domande, l'invio. */
    form: {
      titolo: 'Il tuo profilo',
      lead: 'Lo vedono tutti in vetrina. Due righe fatte bene valgono più di un curriculum.',
      /* Per chi un profilo ce l'ha gia' e torna qui a cambiarlo. */
      titoloModifica: 'Modifica il profilo',
      leadModifica: 'Cambia quello che vuoi e salva. Le risposte alle domande restano fra noi.',
      rispostaObbligatoria: 'Serve una risposta.',
      linkOppureNessuno: 'Scrivi il link, oppure spunta «Non ce l’ho».',
      nonCeLHo: 'Non ce l’ho',
      nome: 'Nome e cognome',
      nomeHint: 'Anche solo il nome va bene.',
      nomeErrore: 'Serve un nome: è quello con cui compari in vetrina.',
      luogo: 'Città',
      luogoHint: 'La città, non l’indirizzo.',
      luogoErrore: 'Serve la città: è quella che fa comparire la tua scheda nei filtri della vetrina.',
      bio: 'Presentati',
      /* Le due meta' della riga sotto la presentazione: "142 caratteri su
         2500 · in vetrina si leggono le prime due righe". Separate perche' la
         prima cambia colore quando ci si avvicina al limite. */
      bioConteggio: '{n} caratteri su {max}',
      bioHint: 'in vetrina si leggono le prime due righe',
      bioObbligatoria: 'Scrivi due righe su di te: una scheda vuota non dice niente a chi la apre.',
      bioErrore: 'La presentazione supera {max} caratteri: togline {troppi}.',
      foto: 'Foto del profilo, con te dentro',
      fotoHint: 'Deve esserci la tua faccia: la usiamo in vetrina e per riconoscerti agli eventi.',
      fotoMancanteProfilo:
        'Per continuare a usare il sito aggiungi una foto al tuo profilo, una in cui ci sei tu: la usiamo in vetrina e per riconoscerti agli eventi. Caricala qui sotto e salva.',
      fotoObbligatoria:
        'Serve una foto in cui ci sei tu e ti si riconosce: caricala dal telefono o incolla un link.',
      fotoNomeTu: 'Tu',
      caricaFoto: 'Carica una foto',
      cambiaFoto: 'Cambia foto',
      preparoFoto: 'Preparo la foto…',
      togli: 'Togli',
      fotoLink: 'Oppure incolla il link di una foto già online',
      fotoErrore: 'Il link della foto deve iniziare con http:// o https://.',
      fotoIncompleto: 'Ci vuole un indirizzo completo, che inizi con http:// o https://.',
      fotoControllo: 'Sto controllando il link…',
      fotoNonCarica:
        'Non riesco a caricare quell’immagine. Controlla il link, oppure carica la foto dal telefono.',
      fotoNonUsabile: 'Non riesco a usare questa immagine.',
      project: 'Cosa stai costruendo',
      projectHint: 'Anche se è appena cominciata, o se è ancora confusa.',
      looking: 'Cosa cerchi',
      lookingHint: 'Una mano, un socio, due opinioni sincere.',
      skills: 'Cosa sai fare',
      skillsHint: '«Monto video», «so fare un sito».',
      doveTrovarti: 'Dove trovarti',
      doveTrovartiHint: 'Se su uno di questi non ci sei, spunta «Non ce l’ho»: va bene lo stesso.',
      altro: 'Altro link',
      linkedinPlaceholder: 'linkedin.com/in/nomecognome',
      instagramPlaceholder: '@nomeutente',
      altroPlaceholder: 'Sito, GitHub, TikTok…',
      mandaNota: 'Finché non ti rispondiamo il profilo non lo vede nessuno.',
      salvaTitolo: 'Prima di salvare',
      salva: 'Salva le modifiche',
      inCorso: 'Salvataggio…',
      vediComeTiVedono: 'Vedi come ti vedono',
      vediComeTiVedranno: 'Vedi come ti vedranno',
      statoMancaUno: 'Manca una cosa: l’abbiamo segnata qui sopra. Non è ancora partito niente.',
      statoMancano: 'Mancano {n} cose: le abbiamo segnate qui sopra. Non è ancora partito niente.',
      statoSalvando: 'Sto salvando…',
      statoSalvato: 'Profilo salvato. Ora compari in vetrina.',
      /* La conferma cambia con lo stato della richiesta: "ora compari in
         vetrina" detto a chi e' ancora in attesa e' una frase FALSA, e produce
         esattamente il "ho salvato e non cambia niente" di chi poi va a
         cercarsi nella vetrina e non si trova. */
      statoSalvatoInAttesa:
        'Profilo salvato. Comparirà in vetrina appena ti rispondiamo: fino a lì lo vedi solo tu.',
      statoSalvatoRifiutato:
        'Profilo salvato. Al momento il tuo profilo non è pubblicato in vetrina: le modifiche restano salvate.',
      statoErrore: 'Salvataggio non riuscito. {dettaglio}',
      approvatoTitolo: 'Sei in vetrina',
      approvatoTesto:
        'Il tuo profilo lo vede chiunque apra la vetrina: quello che cambi qui si vede appena salvi.',
      attesaTitolo: 'Candidatura mandata: ti scriviamo noi',
      attesaTesto:
        'Finché non ti rispondiamo il profilo non lo vede nessuno. Intanto puoi cambiarlo quando vuoi: le modifiche restano.',
      rifiutataTitolo: 'Candidatura non approvata',
      rifiutataTesto:
        'Al momento il tuo profilo non è pubblicato in vetrina. Se pensi che sia un errore, o vuoi capire perché, scrivici: la decisione non è definitiva e si può rivedere.',
    },
  },

  /* ---------------------------------------------------------------------
     IL GUSCIO DEL PANNELLO: la barra con le sezioni.
     --------------------------------------------------------------------- */
  pannello: {
    nome: 'Pannello',
    sezioni: 'Sezioni del pannello',
    vaiAlSito: 'Vai al sito',
    voci: {
      candidature: 'Candidature',
      notizie: 'Notizie',
      eventi: 'Eventi e foto',
      ospiti: 'Ospiti',
      partner: 'Partner',
      membri: 'Membri',
    },
    eventiLead: 'Gli incontri in arrivo, e le foto di quelli già fatti.',
    spento: 'Firebase non è configurato: da qui non si legge e non si scrive niente.',
  },

  /* --- area riservata: la redazione --------------------------------------
     La vedono solo gli organizzatori, ma è tradotta come il resto: uno
     organizzatore che legge il sito in inglese non deve trovarsi un pannello
     in un'altra lingua a metà del lavoro. */
  admin: {
    lead:
      'Da qui si scrivono le notizie che compaiono sulla home. Le bozze restano visibili solo in questa pagina.',
    spento1: 'Firebase non è configurato: mancano le variabili',
    spento2: '. Copia',
    spento3: 'in',
    spento4:
      'e riavvia il server di sviluppo. Finché manca la configurazione questa pagina non può leggere né scrivere niente.',

    /* Gli errori di scrittura. `permessi` dice anche COSA FARE: è l'errore che
       farà chiunque configuri il progetto la prima volta. */
    errori: {
      permessi:
        'Firestore ha rifiutato la scrittura. Con ogni probabilità la tua email non è nella allowlist di firestore.rules: aggiungerla in src/config/admins.js non basta, quel file decide solo cosa si vede, le regole decidono cosa si può scrivere. Ricordati di ripubblicare le regole dopo la modifica.',
      sessione: 'La sessione è scaduta. Esci e accedi di nuovo, poi riprova.',
      rete: 'Firestore non risponde. Controlla la connessione e riprova.',
      sparita: 'La notizia non esiste più: forse è stata eliminata da un altro admin.',
      generico: 'Errore inatteso durante l’operazione.',
      utenteAssente: 'Utente non disponibile: ricarica la pagina e accedi di nuovo.',
    },

    scriviNotizia: 'Scrivi una notizia',
    modificaNotizia: 'Modifica notizia',
    chiudiEditor: 'Chiudi l’editor',
    leadUna: '{n} notizia',
    leadTante: '{n} notizie',
    leadDove: '. Quelle pubblicate si vedono in home e nella pagina Eventi.',
    pubblicataSi: 'Si vede sul sito. Spegnila e torna una bozza, visibile solo a voi.',
    salvata: 'Salvata.',
    eliminata: 'Notizia eliminata.',
    nonSalvate:
      'Ci sono modifiche non salvate: salva o annulla prima di aprire un’altra notizia.',
    nuovaNotizia: 'Nuova notizia',
    titoloCampo: 'Titolo',
    titoloObbligatorio: 'Il titolo è obbligatorio.',
    corpo: 'Testo',
    corpoObbligatorio: 'Il corpo della notizia è obbligatorio.',
    corpoTroppoLungo: 'Il corpo supera i {max} caratteri: accorcialo di {troppi}.',
    corpoHint: 'Gli a-capo vengono rispettati. Niente HTML: il testo viene mostrato così com’è.',
    allegati: 'Foto e link',
    pubblicata: 'Pubblicata',
    pubblicataHint: 'Se la lasci spenta la notizia resta una bozza, visibile solo qui.',
    salvaNotizia: 'Salva notizia',
    salvataggio: 'Salvataggio…',
    pubblicataOk: 'Notizia pubblicata: è già visibile sul sito.',
    bozzaOk: 'Bozza salvata. Non si vede sul sito finché non accendi «Pubblicata».',

    tutteLeNotizie: 'Tutte le notizie',
    diCuiBozze: ', di cui {n} in bozza',
    caricamentoLive: 'Caricamento delle notizie…',
    erroreLista: 'Non riesco a leggere le notizie',
    vuotoTitolo: 'Nessuna notizia, per ora',
    vuotoTesto:
      'Scrivi la prima con «Scrivi una notizia»: comparirà in questo elenco e, se pubblicata, sulla home.',
    senzaTitolo: '(senza titolo)',
    bozza: 'Bozza',
    autoreSconosciuto: 'autore sconosciuto',
    inPubblicazione: 'in pubblicazione…',
    salva: 'Salva',
    annulla: 'Annulla',
    modifica: 'Modifica',
    confermaEliminazione: 'Confermi l’eliminazione di “{titolo}”?',
    sicuro: 'Sicuro?',
    elimino: 'Elimino…',
    siElimina: 'Sì, elimina',
    no: 'No',
    elimina: 'Elimina',
  },

  /* --- richieste di iscrizione (dentro /admin) ---------------------------- */
  richieste: {
    titolo: 'Richieste di iscrizione',
    nessunaInAttesa: 'nessuna in attesa',
    inAttesa: '{n} in attesa',
    intro:
      'Chi si iscrive non compare fra i membri finché non lo approvate da qui. Il rifiuto non cancella niente ed è reversibile: la persona continua a vedere il proprio profilo, ma non lo vede nessun altro.',
    erroreTitolo: 'Non riesco a leggere le richieste',
    errorePermessi:
      'Il server ha rifiutato la lettura. Controlla che la tua email sia nella allowlist dentro firestore.rules e che le regole siano state pubblicate.',
    erroreGenerico: 'Qualcosa è andato storto. Può essere la connessione.',
    vuotoTitolo: 'Nessuna richiesta in attesa',
    vuotoTesto:
      'Quando qualcuno si iscriverà comparirà qui, e riceverà accesso solo dopo che uno di voi l’avrà approvato.',
    senzaNome: 'Senza nome',
    richiestaDel: 'Richiesta del {data}',
    senzaPresentazione: 'Non ha scritto una presentazione.',
    approva: 'Approva',
    approvo: 'Approvo…',
    rifiuta: 'Rifiuta',
    rifiuto: 'Rifiuto…',
    scritturaRifiutata:
      'Rifiutato dal server: la tua email non è nella allowlist dentro firestore.rules, oppure le regole non sono state ripubblicate dopo l’ultima modifica.',
    operazioneFallita: 'Operazione non riuscita.',
  },

  /* --- gestione degli incontri (in cima alla pagina Eventi) --------------- */
  incontriAdmin: {
    titolo: 'Organizza un incontro',
    chiudi: 'Chiudi',
    nuovo: 'Nuovo incontro',
    intro:
      'Un incontro non è una notizia: ha una data e un posto, compare in cima finché non è passato, e poi scende da solo fra quelli già fatti. Lo vedete solo voi organizzatori.',
    /* La nota sugli incontri scritti in config/prossimi.js. */
    dalCodiceTitolo: 'Sul sito ci sono anche questi incontri, scritti nel codice:',
    dalCodiceTesto:
      'Da qui non si modificano. Per cambiarne uno (il posto quando è confermato, il link per iscriversi) create qui un incontro nello stesso giorno, con la città nel titolo o nel posto: sul sito comparirà il vostro al posto di quello.',
    titoloCampo: 'Titolo',
    titoloPlaceholder: 'Primo incontro di settembre',
    quando: 'Quando',
    dove: 'Dove',
    dovePlaceholder: 'Toolbox Coworking, via Agostino da Montefeltro 2, Torino',
    link: 'Link per iscriversi',
    facoltativo: '(facoltativo)',
    diCosa: 'Di cosa si parla',
    diCosaPlaceholder:
      'Ognuno porta il proprio progetto e mostra cosa è cambiato dall’ultima volta.',
    pubblicaSubito: 'Pubblicato subito',
    salva: 'Salva incontro',
    salvataggio: 'Salvataggio…',
    pubblicatoOk: 'Incontro pubblicato: è già visibile qui sotto.',
    bozzaOk: 'Bozza salvata. Non si vede sul sito finché non la pubblichi.',
    errorePermessi:
      'Il server ha rifiutato la scrittura. Controlla che la tua email sia nella allowlist dentro firestore.rules e che le regole siano state ripubblicate.',
    erroreGenerico: 'Non sono riuscito a salvare.',
    bozza: 'Bozza',
    giaFatto: 'Già fatto',
    nascondi: 'Nascondi',
    pubblica: 'Pubblica',
    elimina: 'Elimina',
    sicuro: 'Sicuro?',
    si: 'Sì',
    no: 'No',
  },

  /* --- gestione sponsor (dentro /admin) ----------------------------------- */
  sponsorAdmin: {
    titolo: 'Sponsor e partnership',
    intro:
      'Compaiono nella pagina Partner, in due gruppi: Sponsor e Partnership. Dentro ogni gruppo l’ordine lo decide l’importo: chi ha dato di più sta in cima, a parità va in ordine alfabetico. Per una partnership senza importo si lascia vuoto. L’importo lo vedete solo voi admin, sul sito non compare.',
    tipo: 'Tipo',
    tipi: {
      sponsor: 'Sponsor',
      partner: 'Partnership',
    },
    nome: 'Nome',
    sito: 'Sito',
    facoltativo: '(facoltativo)',
    nota: 'Nota',
    notaSpiegazione: '(una riga sotto il logo)',
    notaPlaceholder: 'Sede del primo incontro',
    importo: 'Importo',
    /* Detto qui, perche' e' l'unico posto dove qualcuno si chiede dove
       finisce la cifra che sta scrivendo. */
    importoAiuto: 'In euro. Chi ha dato di più sta davanti. Resta privato: sul sito si vede solo l’ordine.',
    importoVoce: '{n} euro',
    senzaImporto: 'importo non indicato',
    modifica: 'Modifica',
    modificaAria: 'Modifica {nome}',
    salvaModifiche: 'Salva le modifiche',
    annullaModifica: 'Annulla',
    togli: 'Togli',
    incollaLogo: 'oppure copia l’immagine e incollala qui con Ctrl+V',
    caricaLogo: 'Carica il logo',
    preparoLogo: 'Preparo il logo…',
    salvo: 'Salvo…',
    aggiungi: 'Aggiungi',
    vuoto: 'Nessuno sponsor e nessuna partnership, per ora.',
    eliminaAria: 'Elimina {nome}',
    elimina: 'Elimina',
    sicuroSi: 'Sicuro? Sì',
    no: 'No',
    erroreLettura: 'Non riesco a leggere gli sponsor.',
    formatoLogo: 'Il logo dev’essere un’immagine JPEG, PNG, WebP o AVIF.',
    erroreLogo: 'Caricamento del logo non riuscito.',
    nomeObbligatorio: 'Il nome è obbligatorio.',
    errorePermessi:
      'Rifiutato dal server: le regole pubblicate non conoscono ancora la collection “sponsors”. Ripubblica firestore.rules.',
    erroreSalvataggio: 'Salvataggio non riuscito.',
    erroreEliminazione: 'Eliminazione non riuscita.',
  },

  /* --- allegati di una notizia (dentro /admin) ---------------------------- */
  allegati: {
    hint:
      'Carica un file dal tuo dispositivo, oppure incolla l’indirizzo di qualcosa che è già online. Le immagini vengono mostrate dentro la notizia, tutto il resto come elenco di link sotto al testo.',
    fileCaricato: 'file caricato sul sito',
    trattaComeLink: 'Tratta come link',
    trattaComeImmagine: 'Tratta come immagine',
    togliAria: 'Togli l’allegato {nome}',
    togli: 'Togli',
    indirizzo: 'Indirizzo',
    comeSiChiama: 'Come si chiama',
    facoltativo: '(facoltativo)',
    nomePlaceholder: 'Volantino dell’incontro',
    aggiungi: 'Aggiungi',
    caricaFile: 'Carica una foto o un file',
    comprimo: 'Comprimo l’immagine…',
    leggo: 'Leggo il file…',
    salvo: 'Salvo…',
    uploadHint:
      'Le foto vengono rimpicciolite e compresse qui nel browser, fino a {peso} ciascuna. Puoi caricarne quante ne vuoi: ognuna viene salvata a parte.',
    pieno: 'Hai raggiunto il massimo di {max} allegati. Togline uno per aggiungerne altri.',
    urlNonValido:
      'Serve un indirizzo che inizi per http:// o https://. Altri tipi di link non vengono accettati.',
    urlVuoto: 'Incolla un indirizzo.',
    doppione: 'Questo allegato c’è già.',
    troppi: 'Massimo {max} allegati per notizia.',
    tipoNonAmmesso:
      'Tipo di file non ammesso ({tipo}). Puoi caricare immagini JPEG, PNG, WebP, AVIF oppure un PDF.',
    tipoSconosciuto: 'sconosciuto',
    erroreCaricamento: 'Caricamento non riuscito.',
  },

  /* --- pagina non trovata (la rotta *) ------------------------------------ */
  notFound: {
    codice: 'Errore 404',
    titolo: 'Questa pagina non esiste.',
    lead:
      'Forse il link era vecchio, o c’è un errore di battitura nell’indirizzo. Il resto del sito funziona: da qui torni a casa.',
    haiChiesto: 'Hai chiesto',
    scrivici: 'Scrivici',
    paginePrincipali: 'Pagine principali',
    oppure: 'Oppure vai diretto a',
  },
}
