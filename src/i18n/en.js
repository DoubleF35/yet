/**
 * ENGLISH catalogue.
 *
 * Italian (it.js) is the reference language: a key is born there and then
 * translated here. If a key is missing here, `t()` falls back to the Italian
 * string instead of printing the key name (see lib/i18n.jsx), so a forgotten
 * translation degrades into "an Italian sentence inside the English page"
 * rather than a visible defect.
 *
 * Same rules as it.js: no HTML inside the strings, placeholders are {name},
 * and both catalogues must carry the SAME keys. Checked by
 * `node scripts/i18n-check.mjs`.
 *
 * A note on tone. The Italian copy of this site talks to a sixteen-year-old
 * without talking down to them: short sentences, concrete words, no startup
 * jargon. The English keeps that, which is why it is not a literal
 * translation everywhere: "conta l'attitudine, non il progetto già avviato"
 * becomes "what counts is the attitude, not a project that is already
 * running", because the literal "started project" says nothing in English.
 */

export default {
  lingua: {
    etichetta: 'Language',
    scegli: 'Choose the language',
    it: 'Italian',
    en: 'English',
  },

  /* --- navigation ------------------------------------------------------- */
  nav: {
    home: 'Home',
    vetrina: 'Members',
    eventi: 'Events',
    join: 'Join',
    contatti: 'Contact',
    brand: 'Brand',
    sponsor: 'Partners',
    admin: 'Admin',
    principale: 'Main navigation',
    vaiAllaHome: 'YET, go to the home page',
    apriMenu: 'Open the menu',
    chiudiMenu: 'Close the menu',
    accedi: 'Sign in',
    attendi: 'Wait…',
    menuUtente: 'User menu, {nome}',
    ilTuoProfilo: 'Your profile',
    esci: 'Sign out',
    vaiAlContenuto: 'Skip to content',
    entra: 'Join YET',
    pannello: 'Admin panel',
    accediGoogle: 'Sign in with Google',
  },

  /* --- footer ----------------------------------------------------------- */
  versione: {
    etichetta: 'preview',
    riga: 'This is the preview version of the site.',
    vero: 'The real one is yetcommunity.it',
    dati: 'You are on the preview version of the site, but the data is real: whatever you send from here reaches us.',
  },

  footer: {
    doveTrovarci: 'Where to find us',
    ilSito: 'The site',
    canaliSocial: 'Social channels',
    pagineDelSito: 'Site pages',
    informative: 'Legal',
    privacy: 'Privacy',
    cookie: 'Cookies',
    brandIdentity: 'Brand identity',
    nuovaScheda: ' (opens in a new tab)',
    canali: 'Channels',
    email: 'Email',
    descrizione: 'The club for young people who build things. Ages 16 to 23, events all over Italy.',
    copyright: '© {anno} YET · Young Entrepreneurs Together',
    nati: 'Born in Turin, events all over Italy',
  },

  /* --- cookie notice ---------------------------------------------------- */
  cookieBanner: {
    etichetta: 'Cookie notice',
    testo:
      'We only use the technical cookies the site needs, such as signing in. No ads, no profiling.',
    ok: 'Got it',
    informativa: 'Cookie policy',
  },

  /* --- the club, in words ----------------------------------------------- */
  community: {
    tagline: 'Build ambition.',
    fasciaEta: '16 to 23',
    citta: 'Turin',
    raggio: 'all of Italy',
    reach: 'Events all over Italy',
    descrizioneBreve:
      'The club for young people building something. Even if you have nothing in your hands yet: what counts is the attitude, not a project that is already running.',
    descrizione:
      'YET, Young Entrepreneurs Together, is a club for young people who are building something: a product, an association, a project, an idea that is still a mess. And if you have nothing in your hands yet, that is fine too: what we are looking for is the attitude, not a running project. We run events all over Italy. No membership fee: just a few questions, so we get to know you.',
  },

  /* --- channels --------------------------------------------------------- */
  socials: {
    linkedin: { label: 'LinkedIn', handle: 'YET Club' },
    instagram: { label: 'Instagram', handle: '@yet.community' },
    tiktok: { label: 'TikTok', handle: '@yet.community' },
    email: { label: 'Write to us', handle: '{email}' },
  },

  /* --- opening ---------------------------------------------------------- */
  hero: {
    entra: 'Join YET',
    eventi: 'See the events',
    meta: 'Ages {eta}',
  },

  /* --- home ------------------------------------------------------------- */
  home: {
    titolo: 'The club for young people who build things.',
    lead:
      'Ages 16 to 23, from all over Italy. Bring what you are building, or just the urge to build something: attitude matters, not a project that is already up and running.',
    altri: 'and {n} more people',
    didascalia: '{titolo} · {citta}, {data} · photo by {chi}',
    didascaliaSenzaFotografo: '{titolo} · {citta}, {data}',
    numeriTitolo: 'YET in numbers',
    numeroPersone: 'people in the community',
    numeroPersona: 'person in the community',
    numeroCitta: 'cities, the next one could be yours',
    quotaValore: '€0',
    numeroQuota: 'membership fee: just a few questions',
    numeroCittaBreve: 'cities so far',
    numeroQuotaBreve: 'membership fee',
    serateTesto: 'Every evening has its own page, with the photos.',
    fotoInArrivo: 'photos coming soon',
    prossimoAnnuncio: 'We announce the next meetup here and on Instagram.',
    prossimoOrganizza: 'Want to organise one in your city?',
    scrivici: 'Write to us.',
    seguiInstagram: 'Follow us on Instagram',
    prossimoEtichetta: 'Next meetup',
    iscriviti: 'Sign up',
    dettagli: 'Details',
    personeTesto: 'Students, self-taught builders, first-time founders.',
    personeScorri: 'Swipe to see more',
    comeTitolo: 'How to join',
    passo1Titolo: 'Sign in with Google',
    passo1Testo: 'No new passwords: all you need is a Google account.',
    passo2Titolo: 'Introduce yourself',
    passo2Testo:
      'A photo with you in it, a couple of lines about you and a few questions about where you are. Three minutes.',
    passo3Titolo: 'We get in touch',
    passo3Testo: 'On WhatsApp or by email. Once we confirm you, you show up in the members page.',
    leggi: 'Read the news',
    contatorePersona: 'person is building with us',
    contatorePersone: 'people are building with us',
    notizie: 'News',
    unaNotizia: 'story',
    tanteNotizie: 'stories',
    caricamento: 'Loading the news.',
    caricate: '{n} stories loaded.',
    nessunaAncora: 'There is no news yet.',
    erroreTitolo: 'We cannot load the news',
    vuotoTitolo: 'No news yet',
    vuotoTesto:
      'Meetups, projects and everything that happens in the community will end up here. In the meantime you can already introduce yourself.',
    nonCollegateTitolo: 'The news feed is not connected',
    nonCollegateTesto1:
      'The Firebase configuration is missing, so the feed cannot load. This is not a fault of the site: it is the step left over from the first install.',
    nonCollegateTesto2a: 'Copy',
    nonCollegateTesto2b: 'to',
    nonCollegateTesto2c: ', fill in the six keys from the Firebase console and restart',
    nonCollegateTesto2d: '. The details are in the README.',
  },

  apertura: {
    chiSiamo: 'YET is the club for young people who build things.',
    lead: 'Ages 16 to 23, from all over Italy. Attitude matters, not a project that is already up and running.',
    cantiere: 'See what we’re building',
    laTua: 'The next one is yours',
    ferma: 'Pause the sentences',
    riparti: 'Resume the sentences',
    prossima: 'Next sentence',
    elenco: 'Things some of us had not done yet, and then did:',
    fatta: 'Done.',
  },
  cantiere: {
    titolo: 'The Workshop',
    lead: 'What gets built in here.',
    tutti: 'All {n} projects',
    paginaLead:
      '{n} projects by people in YET. Some have already won something, some have only just started: in here they stand in the same line.',
    fatto: 'Milestone:',
    chi: 'Built by:',
    sito: 'Open the website',
    tuo: 'Yours',
    tuoManca: 'Your project isn’t here.',
    tuoTesto: 'Write it in your profile: we’ll put it here.',
    tuoAzione: 'Add it to your profile',
    descrizione: 'The projects of the young people in YET: what they do, how far they got, who builds them.',
  },
  numeri: {
    n2: 'two',
    n3: 'three',
    n4: 'four',
    n5: 'five',
    n6: 'six',
    n7: 'seven',
    n8: 'eight',
    n9: 'nine',
    n10: 'ten',
    n11: 'eleven',
    n12: 'twelve',
  },
  volumi: {
    titolo: 'The Volumes',
    volume: 'Vol. {n}',
    conto: '{n} nights in {mesi} months, in {citta} cities.',
    contoUna: 'One night so far.',
    regola: 'A whole number is a new format, a decimal is the same one in another city.',
    tutti: 'All events',
    ilProssimo: 'The next one',
    senzaData: 'There’s no date.',
    annuncio: 'We announce it here and on Instagram',
    organizzalo: 'Want to run it yourself, in your town?',
    scrivici: 'Write to us',
    segui: 'Follow us on Instagram',
    senzaFoto: 'No photos.',
    iscriviti: 'Sign up',
    dettagli: 'Details',
    unaFoto: '{n} photo',
    tanteFoto: '{n} photos',
  },
  citta: {
    fasciaTitolo: '{persone} people, from {n} towns.',
    fasciaSenza: 'From all over Italy.',
    fasciaTesto: 'Pick yours: who lives there, what we’ve done, what’s being built.',
    fasciaLegenda: 'In white, the places where we’ve already met up.',
    apri: 'open its page',
    nonCe: 'Yours isn’t here?',
    nonCeAzione: 'Bring it in',
    a: 'in {citta}',
    ad: 'in {citta}',
    inRegione: 'in {citta}',
    titoloPagina: 'YET {dove}',
    descrizione: 'Who’s in YET {dove}, what we’ve done there and what’s being built.',
    nessunVolume: 'We’ve never met up {dove}.',
    volumi: 'What we’ve done there',
    persone: 'Who lives there',
    soloNelGruppo: '{n} people are in the group and don’t have a profile on the site yet.',
    cantiere: 'What’s being built there',
    portaTitolo: 'Bring a Volume to {citta}',
    portaServe: 'What it takes: a place, a date, ten people.',
    portaDiamo:
      'What we put in: the page for the night, the graphics, and we connect you with people nearby.',
    portaAzione: 'Write to us',
    altre: 'The other towns',
    tutte: 'All the towns',
    mancaTitolo: 'Nobody from this town is here.',
    mancaTesto: 'If you live there, you’re the first. If not, it’s the right place for a night.',
    erroreTitolo: 'I can’t load this town',
    caricamento: 'Loading the town.',
  },
  tessera: {
    titolo: 'Your turn',
    lead: 'What haven’t you done yet? Write it down, and the card fills in.',
    inizio: 'Your sentence starts with',
    ho: 'I haven’t',
    sono: 'I’m not',
    abbiamo: 'We haven’t',
    fraseHo: 'I have~n’t~ {resto} ~yet~',
    fraseSono: 'I’m ~not~ {resto} ~yet~',
    fraseAbbiamo: 'We have~n’t~ {resto} ~yet~',
    resto: 'And goes on with',
    esempioHo: 'launched my app',
    esempioSono: 'my own boss',
    esempioAbbiamo: 'found our first customer',
    fatta: 'I’ve done it',
    nome: 'Your name',
    citta: 'Where you live',
    formato: 'Image format',
    storie: 'Stories',
    feed: 'Feed',
    scarica: 'Download',
    condividi: 'Share',
    errore: 'I can’t prepare the image. Try another browser.',
    anteprima: 'Your card',
    numero: 'CARD NO. {n}',
    senzaNumero: 'CARD',
    fuori: 'I’M NOT IN. YET.',
    dentro: 'IN SINCE {data}',
    fattoIl: 'DONE ON {data}',
    nomeVuoto: 'Your name',
    cittaVuota: 'Your town',
    passiTitolo: 'To really have it',
    passi: 'Sign in with Google, introduce yourself in three minutes, we write back. No fee.',
    resta: 'What you write stays on your device: it doesn’t reach us.',
  },

  /* --- group invite ----------------------------------------------------- */
  /* --- shared states ---------------------------------------------------- */
  stati: {
    riprova: 'Try again',
    nuovaScheda: ' (opens in a new tab)',
    dimensionePiena: ' (open full size in a new tab)',
    leggiTutto: 'Read more',
    mostraMeno: 'Show less',
    inEvidenza: 'Featured',
    inPubblicazione: 'publishing',
    caricamento: 'Loading…',
    lancette: 'illustration, clock hands',
    membro: 'Member',
  },

  /* --- intro ------------------------------------------------------------ */
  intro: {
    audioAccendi: 'Sound',
    audioSpegni: 'Mute',
    skip: 'Skip',
    entra: 'Enter',
    guarda: 'Watch the intro',
    animazione: 'YET logo animation',
    logo: 'The YET logo',
  },

  /* --- server errors ----------------------------------------------------- */
  errori: {
    autoreMancante: 'You need to be signed in to upload a file.',
    regoleVecchie:
      'The server refused the read: the Firestore rules have not been published yet, or the published ones are older than the site.',
    indiceMancante:
      'Firestore needs an index for this query. The browser console has a link that creates it in one click.',
    reteFirestore:
      'We cannot reach the database. It may be the connection, or something in the browser blocking it: an extension that stops Google domains, or tracking protection in strict mode.',
    serverGiu: 'We cannot reach the server. It is usually the connection: try again in a moment.',
    generico: 'Something went wrong. The details are in the browser console.',

    immagineIlleggibile: 'I cannot read this image. The file may be damaged.',
    immagineTroppoPesante:
      'I cannot get this image under {peso} without ruining it. Try a less complex one, or upload it elsewhere and attach its address here.',
    fileTroppoPesante:
      'This file weighs {peso} and without Firebase Storage the maximum is about {massimo}. Upload it to Drive and attach its address here.',
    fileTroppoGrande: 'The file is too large to be stored inside the news item.',
    fileIlleggibile: 'I cannot read the file.',
    avatarNonComprimibile: 'I cannot compress this photo enough. Try another one.',
    fotoTroppoGrande: 'The profile photo is too large. Upload a smaller one.',
    rientraPerCancellare:
      'Your profile has been deleted. To remove the sign-in account too, sign back in with Google and repeat the operation within a few minutes: for safety, Firebase does not delete an account with an old sign-in.',
  },

  /* --- meetups ----------------------------------------------------------- */
  /* The news feed on the Events page. Renamed from `eventi.*`: these are
     NEWS, while the real events are `incontri`, the ones with a date and a
     place. */
  notizie: {
    mostraAltre: 'Show {n} more news',
    mostraUnAltra: 'Show the last one',
    titolo: 'News',
    liveCaricamento: 'Loading the news.',
    liveCaricati: '{n} stories loaded.',
    liveVuoto: 'There is no news yet.',
    spentoTitolo: 'The news feed is not connected',
    spentoTesto:
      'The Firebase configuration is missing. This is not a fault of the site: it is the step left over from the first install, and it is explained in the README.',
    erroreTitolo: 'We cannot load the news',
    vuotoTitolo: 'No news yet',
    vuotoTesto:
      'Announcements and things that happen in the community will end up here. In the meantime you can already introduce yourself.',
    unaNotizia: 'story',
    tanteNotizie: 'stories',
  },

  sponsorRiservato: {
    titolo: 'Private details',
    spiegazione:
      'Visible only to you organisers. The tier does NOT appear on the site and nobody else can read it: it lives in a separate collection the rules open to admins only.',
    livello: 'Tier',
    nessuno: 'not set',
    nota: 'Internal note',
    notaAiuto: 'Agreements, contacts, deadlines. Stays between you.',
    salva: 'Save',
    salvato: 'Saved.',
  },

  incontri: {
    prossimi: 'Next meetups',
    titolo: 'Meetups',
    giaFatti: 'Already happened',
    iscriviti: 'Sign up',
    dataDaDefinire: 'date to be confirmed',
  },

  /* --- deleting the profile ---------------------------------------------- */
  /* --- la fila di persone sulla home -------------------------------------- */
  persone: {
    occhiello: 'Who is here',
    titolo: 'The people of YET',
    testo:
      'Students, self-taught builders, first-time founders. Scroll to meet a few, or open the showcase to see everyone.',
    tutti: 'See all {n} profiles',
    tuttiFila: 'profiles in the showcase',
    apriVetrina: 'Open the showcase',
    precedente: 'Scroll back',
    successiva: 'Scroll forward',
    regione: 'Some of the people in YET',
  },

  /* --- blocchi della home che mostrano cosa e' gia' successo --------------- */
  prova: {
    numeroIncontri: 'meetups already held',
    numeroIncontro: 'meetup already held',
    numeroCitta: 'cities the YETs come from',
    numeroCittaUna: 'city, the first of many',
    serateOcchiello: 'Already happened',
    serateTitolo: 'Where we have met',
    serateTesto:
      'Not a plan: this is what we have already done. Every night has its own page.',
    serateTutte: 'All meetups',
    ospiti: 'They hosted us and spoke on stage',
  },

  /* --- galleria di una serata --------------------------------------------- */
  galleria: {
    titolo: 'Photos from the night',
    unaFoto: '{n} photo',
    tanteFoto: '{n} photos',
    apri: 'Open photo {n} of {tot}',
    apriConAlt: '{alt}. Photo {n} of {tot}',
    senzaDidascalia: 'Photo {n} from the night',
    posizione: '{n} of {tot}',
    precedente: 'Previous photo',
    successiva: 'Next photo',
    chiudi: 'Close the enlarged view',
    toccaPerIngrandire: 'tap to enlarge',
    cliccaPerIngrandire: 'click to enlarge',
    guardaTutte: 'See all {n} photos',
  },

  /* --- resoconto di una serata -------------------------------------------- */
  evento: {
    tuttiGliIncontri: 'All meetups',
    presenti: 'Attended',
    dove: 'Where',
    ospiti: 'Speakers',
    senzaFoto: 'The photos from this night are not up.',
    caricoFoto: 'Loading the photos from the night…',
    erroreFoto: 'The photos from the night would not load. It is usually the connection, or something blocking it in the browser.',
    riprova: 'Try again',
    fotoDi: 'Photos by {chi}',
    fotoDiEtichetta: 'Photos by',
    altri: 'The other Volumes',
    mancanteTitolo: 'This night does not exist.',
    mancanteTesto:
      'The address does not match any night. It might be an old link, or a typo.',
    guarda: 'See the night',
  },

  cancella: {
    titolo: 'Deleting your profile',
    testo:
      'This removes your profile from the members list and your sign-in account. It is permanent: name, bio, photo and links disappear and cannot be recovered.',
    bottone: 'Delete my profile',
    gruppo: 'Confirm the deletion',
    domanda: 'Sure? There is no going back.',
    inCorso: 'Deleting…',
    conferma: 'Yes, delete everything',
    annulla: 'No, go back',
    errore: 'We could not complete the deletion.',
  },

  /* --- the admin gate ---------------------------------------------------- */
  gate: {
    controllo: 'Checking your permissions…',
    riservataTitolo: 'Restricted area',
    riservataTesto:
      'This is where applications are followed up and news and meetups are written. Sign in with your admin Google account to continue.',
    accediGoogle: 'Sign in with Google',
    nonAdminTitolo: 'You do not have permission',
    nonAdminTesto:
      'You are signed in as {email}, which is not one of the community administrators. If you think this is a mistake, write to whoever runs the site.',
    nonAdminDove1: 'The list is in',
    nonAdminDove2: 'and, above all, in',
    tornaHome: 'Back to the home page',
  },

  /* --- a member's social links ------------------------------------------- */
  social: {
    linkedin: 'LinkedIn',
    instagram: 'Instagram',
    sito: 'Website',
    aria: '{nome} on {social} (opens in a new tab)',
  },

  /* --- members ----------------------------------------------------------- */
  candidatura: {
    punteggio: '{punti} of {su} criteria',
    eta: '{anni} years old',
    nessuna: 'Has not answered the selection questions yet.',
    titolo: 'A little about where you are',
    lead: 'This helps us understand where you are. Someone just starting interests us as much as someone with users.',
    privato: 'Only we read it',

    dataNascita: 'Date of birth',
    dataNascitaHint: 'The club runs from 16 to 23.',
    dataNascitaErrore: 'Check the date, it does not add up.',

    whatsapp: 'WhatsApp number',
    whatsappHint: 'That is where things get organised between meetups.',
    whatsappErrore:
      'That number does not look right: check the digits (for example 333 1234567) and, if it is not Italian, add the country code.',

    occupazione: 'What you do right now',
    occupazioneScuola: 'School',
    occupazioneUniversita: 'University',
    occupazioneLavoro: 'Work',
    occupazioneAltro: 'Something else',

    ruolo: 'Where you place yourself',
    ruoloAspiranteFounder: 'I want to become a founder',
    ruoloFounder: 'I am already a founder',
    ruoloStartup: 'I work at a startup',
    ruoloCurioso: 'I am here out of curiosity',

    stadioProgetto: 'How far along is what you are building',
    stadioNessuno: 'Nothing yet',
    stadioIdea: 'I have an idea',
    stadioProdotto: 'I am building the product',
    stadioUtenti: 'I already have users or customers',

    progettoLink: 'Link to the project',
    progettoLinkHint: 'A single page is fine.',
    progettoLinkNessuno: 'There is nothing to show yet',

    nPitch: 'How many times you have pitched it',
    nPitchMai: 'Never',
    nPitchUno: 'Once',
    nPitchPiu: 'More than once',

    nEventi: 'How many events in this world you have been to',
    nEventiZero: 'None',
    nEventiUno: 'One',
    nEventiPiu: 'Two or more',

    eventiQuali: 'Which ones',
    eventiQualiHint: 'Just the names, as you remember them.',

    motivazione: 'Why you want to join',
    motivazioneHint: 'Two lines are enough · {rimasti} characters left',

    fonte: 'How you heard about us',
    fonteInstagram: 'Instagram',
    fonteWhatsapp: 'WhatsApp',
    fonteEvento: 'At an event',
    fontePassaparola: 'Word of mouth',
    fonteAltro: 'Somewhere else',

    consensi: 'Before you send',
    consensoPrivacy: 'I have read how you handle my data and I agree.',
    consensoWhatsapp: 'You can message me on WhatsApp about this application.',
    consensoMancante: 'Both are needed to send the application.',

    minorenne:
      'You are under 16. You can still send this, but before you join we need to speak with whoever is responsible for you: we will get in touch.',
    fuoriFascia:
      'The club runs from 16 to 23 and you are outside that range. Send it anyway if you like: we will still read it.',

    invia: 'Send the application',
    inviata: 'Application sent',
    inviataTesto:
      'We have got it. We will write to you, on WhatsApp or by email. Until we reply, nobody sees your profile.',
    anteprima: 'This is how you will look in the showcase',
    modifica: 'Change an answer',
    intantoEventi: 'Meanwhile, see the events',

    criterio: {
      pitch: 'Has pitched more than once',
      prodotto: 'Is building the product or already has users',
      eventi: 'Has been to at least one event',
      ambizione: 'Wants to build, or is already building, a company',
    },

    proposta: {
      accettato: 'To accept',
      valutare: 'To weigh up',
      eventi: 'Events only',
    },

    stato: {
      nuovo: 'New',
      contattato: 'Contacted',
      accettato: 'Community Plus',
      eventi: 'Event only',
      escluso: 'Turned down',
      minorenne: 'U16, to speak with',
    },
  },

  membriAdmin: {
    mostraAltri: 'Show {n} more',
    conteggio: '{visti} of {totale}',
    titolo: 'Profiles',
    intro:
      'This is where you fix a member profile: a photo that will not load, a misspelled name, a bio left empty. You cannot touch other admins\u2019 profiles, and the status (approved or pending) is changed from the requests queue.',
    cerca: 'Search for someone',
    nessuno: 'Nobody by that name.',
    senzaCitta: 'city not set',
    senzaFoto: 'no photo',
    modifica: 'Edit',
    modificaAria: 'Edit {nome}\u2019s profile',
    chiudi: 'Close',
    cambiaFoto: 'Change the photo',
    incollaFoto: 'or copy the image and paste it here with Ctrl+V',
    preparo: 'Preparing…',
    formatoFoto: 'The photo has to be a JPEG, PNG, WebP or AVIF image.',
    nome: 'Name',
    citta: 'City',
    bio: 'Bio',
    sito: 'Website',
    salva: 'Save the profile',
    salvo: 'Saving…',
    salvato: 'Saved',
    annulla: 'Cancel',
    erroreLettura: 'I cannot read the profiles.',
    erroreSalvataggio:
      'I cannot save. If it says permissions are missing, the rules on the database are still the old ones and need republishing.',
  },

  richiestePagina: {
    titolo: 'Who asked to join',
    intro:
      'Pending requests, with the selection answers and the score. Until you approve someone, nobody can see their profile.',
    nota:
      'An email does reach info when someone applies: it is sent by a Google Apps Script, because a mail key put inside the site could be read by anyone who opens the code. It carries only the name and the address, though: the answers are read here, behind the sign-in.',
    spento: 'Firebase is not configured, so there is nothing to read.',
    soloRichieste: 'Open just the requests',
    senzaCandidatura: 'Pending profiles without an application',
  },

  candidaturePagina: {
    titolo: 'YET applications',
    intro:
      'Every application sent, not just the ones waiting: who you have already written to, who is left, and how it ended. The requests queue empties itself, this list stays.',
    nienteEmail:
      'There are no email addresses here, and that is on purpose: profiles do not store one, because the privacy notice promises it never goes public, and without a server you cannot read someone else’s. You write on WhatsApp, the channel the person agreed to when they applied.',
    spento: 'Firebase is not configured, so there is nothing to read.',

    erroreTitolo: 'The applications are not loading',
    errorePermessi:
      'The database refused the read. Is your email among the admins in firestore.rules?',
    erroreGenerico: 'Something did not answer. Try again in a moment.',

    vuotoTitolo: 'No applications yet',
    vuotoTesto: 'When someone answers the selection questions, they show up here.',

    numeriAria: 'Application numbers',
    conteggi: {
      totale: 'Total',
      daScrivere: 'To write',
      nelSito: 'On the site',
      esclusi: 'Turned down',
      u16: 'U16',
      senzaLinkedin: 'No LinkedIn',
    },

    cerca: 'Search name, phone, city',
    scrittoFiltro: {
      aria: 'Filter by written or not',
      tutti: 'Written or not',
      daScrivere: 'To write',
      scritto: 'Written on WA',
    },
    esito: {
      aria: 'Filter by outcome',
      tutti: 'All outcomes',
      nonDeciso: 'Not decided yet',
      accettato: 'On the site',
      escluso: 'Turned down',
    },
    fascia: {
      aria: 'Filter by age band',
      tutte: 'All age bands',
      u16: 'Under 16',
      dentro: '16 to 23',
      over: 'Over 23',
      ignota: 'Age unclear',
    },
    soloSenzaLinkedin: 'No LinkedIn',
    filtra: 'Filter',
    azzera: 'Reset',

    esporta: 'Export contacts as CSV by final outcome:',
    scarica: 'Download CSV',
    csv: {
      nome: 'Name',
      whatsapp: 'WhatsApp',
      citta: 'City',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
    },

    risultati: '{n} results',
    unRisultato: '1 result',
    nessunRisultato: 'No application matches these filters.',

    senzaNome: 'No name',
    daScrivere: 'To write',
    scritto: 'Written on WA',
    senzaLinkedin: 'No LinkedIn',
    badge: {
      accettato: 'On the site',
      escluso: 'Turned down',
    },
    whatsapp: 'WhatsApp',
    apri: 'Open the file',

    scritturaRifiutata: 'The database refused the change.',
    operazioneFallita: 'That did not work. Try again.',
  },

  gruppo: {
    titolo: 'The WhatsApp group',
    riassunto: '{numeri} numbers loaded · {mancanti} without an application',
    spiega:
      'The numbers are only used here, to tell who in the group has already applied and who has not: they do not appear anywhere on the site.',
    incolla: 'Paste the numbers (they are added to the ones already loaded)',
    trovati: '{n} numbers recognised in the pasted text.',
    salva: 'Save',
    salvato: 'Saved.',
    regole: 'The database refused: the Firestore rules need to be published again.',
    mancantiTitolo: 'In the group but without an application ({n})',
    badge: 'In the group',
  },

  schedaCandidatura: {
    tutte: 'All applications',
    nonTrovata: 'This application does not exist.',
    navigazione: 'Applications',

    fascia: {
      u16: 'under {min}',
      dentro: 'band {min}-{max}',
      over: 'over {max}',
    },
    candidataIl: 'applied on {data}',

    decisione: 'Decision',
    nelSito: 'On the site:',
    si: 'yes',
    noEscluso: 'no, turned down',
    nonDeciso: 'not decided yet',
    ultimoContatto: 'Last contact:',
    mai: '—',
    conferma: {
      accettato: 'Confirm Community Plus',
      escluso: 'Turn down',
    },
    salvo: 'Saving…',
    cosaFannoITasti:
      'Confirm puts the profile on the site and sends the confirmation email. Turn down takes it off. You can change your mind whenever you like.',
    mail: {
      'in-corso': 'Sending the confirmation email…',
      mandata: 'Confirmation email sent.',
      sconosciuto:
        'The profile is on the site, but the email did not go out: this person applied before the emails existed, and the script never saw their address. Let them know yourself on WhatsApp.',
      spenta:
        'The profile is on the site. Emails are not active on this site, so the notice has to be sent by hand.',
      errore:
        'The profile is on the site, but the confirmation email did not go out. Let this person know yourself, and if it happens again check Executions in Apps Script.',
    },

    note: 'Notes',
    notePlaceholder: 'Notes after the call, impressions…',
    noteAvviso:
      'These notes live inside the application, and the application can be opened by the person it is about. Write what you would say to their face.',
    salvaNote: 'Save notes',
    salvate: 'Saved.',



    domanda: {
      dataNascita: 'Date of birth',
      citta: 'City',
      occupazione: 'What they do now',
      ruolo: 'Sees themselves as',
      stadioProgetto: 'Project',
      progettoLink: 'Project link/name',
      nPitch: 'Has pitched',
      nEventi: 'Startup events',
      eventiQuali: 'Which events',
      fonte: 'How they heard about us',
      motivazione: 'What they want from YET',
      chiE: 'About them',
    },
    risposte: 'Answers',
    consensi: 'Consents — Privacy {privacy} · WhatsApp {whatsapp} · on {data}',

    scritturaRifiutata: 'The database refused the change.',
    operazioneFallita: 'That did not work. Try again.',
  },

  galleriaAdmin: {
    titolo: 'Photos from the nights',
    intro:
      'Once a meetup is over, this is where you upload the photos. The first one in the row is the cover: it shows on the meetup card and in \u201cWhere we have met\u201d.',
    peso:
      'These photos live in the database, not among the site files: whoever opens the night\u2019s page downloads all of them, every time. Ten photos are about one and a half megabytes. Nights already published with photos in the files are better left where they are.',
    gestisci: 'Photos',
    chiudi: 'Close',
    quante: '{n} photos',
    aggiungi: 'Add photos',
    carico: 'Uploading…',
    incolla: 'or copy an image and paste it here with Ctrl+V',
    ancoraNiente: 'No photos for this night yet.',
    copertina: 'Cover',
    descrizione: 'What the photo shows',
    suAria: 'Move earlier',
    giuAria: 'Move later',
    togliAria: 'Remove this photo',
    salva: 'Save the photos',
    salvo: 'Saving…',
    annulla: 'Cancel',
    formato: 'The photo has to be a JPEG, PNG, WebP or AVIF image.',
    troppe: 'More than {max} photos for one night is too many: the page gets heavy.',
    nessunaSerata: 'There are no past meetups yet.',
    erroreLettura: 'I cannot read the meetups.',
    erroreSalvataggio:
      'I cannot save. If it says permissions are missing, the rules on the database need republishing.',
  },

  /* ---------------------------------------------------------------------
     WHO HOSTED US, EDITABLE FROM THE PANEL
     --------------------------------------------------------------------- */
  ospitiAdmin: {
    titolo: 'Who hosted us',
    intro:
      'The strip that scrolls under "Where we have met", on the home page. The first one in the row is the first you see when the ribbon starts.',
    nome: 'Name',
    aggiungi: 'Add a name',
    salva: 'Save the list',
    salvo: 'Saving…',
    fatto: 'Saved',
    nessuno: 'The list is empty: the strip does not show.',
    perToglierla: 'To remove the strip from the home page, delete every name and save.',
    suAria: 'Move earlier',
    giuAria: 'Move later',
    togliAria: 'Remove this name',
    erroreLettura:
      'I cannot read the saved list: below are the names the site shows right now. If it says permissions are missing, the database rules need publishing again.',
    erroreSalvataggio:
      'I cannot save. If it says permissions are missing, the database rules need publishing again.',
  },

  /* --- la mappa della vetrina ------------------------------------------- */
  mappa: {
    titolo: 'Where we come from',
    personaUna: '{n} person',
    personeTante: '{n} people',
    ancoraNessuno: 'nobody yet',
    cittaUna: '{n} town,',
    cittaTante: '{n} towns,',
    regioni: '{n} of {totale} regions',
    fuori: '(+{n} off the map)',
    postoAria: '{citta}, {persone}. Show the profiles',
    postoAriaScelto: '{citta}, {persone}. Back to all profiles',
    legendaPosto: 'Someone from YET is here',
    legendaRegione: 'Region with members',
    legendaVuota: 'Nobody yet',
    toccaPerFiltrare: 'tap to filter',
    toccaPerVedere: 'tap to see who’s there',
    suggerimento: 'Tap a dot to filter',
  },

  vetrina: {
    eyebrow: 'The community',
    titolo: 'Members',
    lead:
      'The people building something inside YET: students, self-taught makers, first-time founders, from Turin and from the rest of Italy.',
    leadSecond: 'Open a profile to read the full introduction and find the contacts.',
    contatoreUno: 'person in the community',
    contatoreTanti: 'people in the community',
    nomeRipiego: 'YET member',
    tuoProfilo: 'Your profile',
    cofondatore: 'Co-Founder',
    organizza: 'Organiser',
    /* Un nome e non un verbo, per stare accanto a "Organiser" sulla tessera
       vicina. La citta' resta come l'hanno scritta i profili, cioe' in
       italiano: e' lo stesso testo che si legge sotto al nome. */
    organizzaCitta: '{citta} organiser',
    bioVuota: 'Bio coming soon - {nome} has not introduced themselves yet.',
    leggiProfilo: 'View profile',
    liveCaricamento: 'Loading the profiles.',
    liveErrore: 'The profiles could not be loaded.',
    liveCaricatoUno: '{n} profile loaded.',
    liveCaricatiTanti: '{n} profiles loaded.',
    liveCittaUno: '{n} profile in {citta}.',
    liveCittaTanti: '{n} profiles in {citta}.',
    filtroTitolo: 'Filter by city',
    filtroTutti: 'All',
    filtroAriaUno: '{citta} {n} profile',
    filtroAriaTanti: '{citta} {n} profiles',
    spentoTitolo: 'List not available',
    spentoTesto:
      'This copy of the site has no Firebase keys configured, so the profiles cannot be loaded. The rest of the site works normally.',
    erroreTitolo: 'We cannot load the profiles',
    errorePermessi:
      'The server refused to return the list. Try again, and if it keeps happening write to us.',
    erroreGenerico: 'Something went wrong while reading the members list. It may be the connection.',
    erroreRete:
      'We cannot reach the profiles database. It may be the connection, or something in the browser blocking it: an extension that stops Google domains, or tracking protection in strict mode. If you have one of those on, turn it off for this site and try again.',
    vuotoTitolo: 'No profiles yet',
    vuotoTesto:
      'Nobody has introduced themselves yet. You can be the first: join, sign in and write a couple of lines about what you are building.',
    chiOrganizza: 'Who runs it',
    chiOrganizzaNota:
      'They keep the community running, publish the news and organise the meetups in each city.',
    iMembri: 'The members',
    laCommunity: 'The community',
    profiloUno: 'profile',
    profiliTanti: 'profiles',
    numeroPersona: 'person',
    numeroPersone: 'people',
    numeroCitta: 'cities',
    numeroRegioni: 'regions out of {totale}',
    numeroRegione: 'region out of {totale}',
    numeriTitolo: 'The showcase in numbers',
    altreCitta: '{n} more cities',
    mostraAltri: 'Show more profiles',
    mostrati: '{n} of {tot}',
  },

  /* --- a single profile page --------------------------------------------- */
  profilo: {
    condividi: 'Share',
    condivisioneTesto: 'Take a look at {nome}’s profile on YET.',
    condivisione: {
      copiato: 'Link copied to your clipboard.',
      fallito: 'Copying failed. You can copy the address from the browser bar.',
    },
    caricamento: 'Loading the profile.',
    nonTrovatoTitolo: 'This profile is not here',
    nonTrovatoTesto:
      'It may have been deleted, or the link is incomplete. The list of who is here now is in the members page.',
    tornaVetrina: 'Back to the members',
    vetrina: 'Members',
    spentoTitolo: 'Profile not available',
    spentoTesto:
      'The Firebase configuration is missing, so profiles cannot be read. This is not a fault of the site: it is the step left over from the first install, and the README explains it.',
    erroreTitolo: 'I cannot read this profile',
    erroreTesto: 'Try again shortly.',
    attesaTitolo: 'This profile is not public yet.',
    attesaTesto:
      'You can see it because it is yours, or because you run the community. It will show up in the members page as soon as it is approved.',
    nelClubDal: 'In the club since {data}',
    modifica: 'Edit the profile',
    chiSono: 'About me',
    presentazioneVuota: '{nome} has not written an introduction yet.',
    doveTrovarmi: 'Where to find me',
    project: 'What I am building',
    looking: 'What I am looking for',
    skills: 'What I can do',
  },

  /* --- browser tab title ------------------------------------------------- */
  titoli: {
    eventi: 'Events · YET',
    contatti: 'Contact · YET',
    brand: 'Brand · YET',
    sponsor: 'Partners · YET',
    privacy: 'Privacy · YET',
    cookie: 'Cookies · YET',
    notFound: 'Page not found · YET',
  },

  /* --- events ------------------------------------------------------------ */
  eventi: {
    titolo: 'What is happening',
    lead:
      'Meetups, announcements and things we are building. We run events all over Italy: if you want to organise one where you are, write to us.',
    unIncontro: '{n} meetup',
    tantiIncontri: '{n} meetups',
    organizzaTitolo: 'A YET meetup in your city?',
    organizzaTesto:
      'If you live in Palermo or in Udine you can find people from your own city and help run events right where you are.',
    organizzaAzione: 'Write to us',
    alPannello: 'Add or edit meetups from the admin',
  },

  /* --- contact ----------------------------------------------------------- */
  contatti: {
    titolo: 'Let us talk.',
    lead:
      'An idea to build, a question, or just curiosity: here is every way to reach us. We answer as soon as we can.',
    mailTitolo: 'Send us an email',
    scrivi: 'Write an email',
    copia: 'Copy',
    copiaAria: 'Copy the address {email}',
    copiato: 'Address copied to the clipboard.',
    copiaFallita:
      'We could not copy it automatically: the address is selected, use Ctrl+C (⌘+C on a Mac).',
    mailMancante:
      'The address is not configured. In the meantime, write to us on one of the channels below.',
    doveCiTrovi: 'Where to find us',
    nessunCanaleTesto:
      'We are still setting up our profiles. In the meantime the email above works perfectly.',
    doveSiamo: 'Where we are',
    partenza: 'Born in {citta}, active all over Italy.',
    raggio:
      'We run events all over Italy: if you live in Palermo or in Udine, you can find people from your own city and help run events right where you are.',
    caffe: 'And of course: if you are passing through {citta}, write to us and we will grab a coffee.',
  },

  /* --- brand identity ---------------------------------------------------- */
  brand: {
    eyebrow: 'Brand identity',
    titolo: 'The mark',
    lead:
      'If you need to put {nome} on a poster, a slide or a post, the files and the rules are here. It exists to avoid the fate of every association logo: seven different versions going around, none of them right.',
    logoTitolo: 'The logo',
    logoChiaroAlt: 'The YET logo, light version',
    logoScuroAlt: 'The YET logo, dark version',
    logoChiaro: 'Light version, for dark backgrounds',
    logoScuro: 'Dark version, for light backgrounds',
    scarica: 'Download PNG',
    logoNota:
      'The mark is an image, not a piece of type: never rebuild it by writing “YET” in whatever font is at hand. The final letter is made of two strokes, and those strokes are the symbol.',
    lancetteTitolo: 'The clock hands',
    lancetteAlt: 'The two hands of the YET mark: a coral arrow and a diagonal bar',
    lancetteNota1:
      'The final letter of the mark is made of two strokes that look like the hands of a clock. On their own they become a reusable graphic element: dividers between sections, decoration, an icon.',
    lancetteNota2: 'They can be rotated and scaled. They are never distorted and never recoloured.',
    coloriTitolo: 'The colours',
    coloriNota:
      'Three, and that is enough. The contrast ratios below are computed with the WCAG formula, not estimated by eye: they tell you when a colour can carry text and when it cannot.',
    copiaColore: 'Copy the colour code {hex}',
    copiato: 'Copied',
    copiatoLive: '{hex} copied to the clipboard.',
    copiaErroreLive: 'I cannot copy it. Select it by hand.',
    copiaErrore: 'The browser will not let me copy. Select it by hand, it is {hex} and similar.',
    colori: {
      coral: {
        nome: 'Coral',
        ruolo: 'The accent. The arrow of the mark, the details, one element per screen.',
        nota: 'On a dark background it is 4.2:1. Fine for headings and icons, not for small text.',
      },
      beige: {
        nome: 'Beige',
        ruolo: 'The background of print and the text on the dark site. It is the colour you see most.',
        nota: 'On the warm black it is 16.3:1, the top of the scale.',
      },
      nero: {
        nome: 'Warm black',
        ruolo: 'The text in print, the background of the site. Not pure black: it leans brown.',
        nota: 'Absolute black (#000) next to the beige looks like a hole: do not use it.',
      },
    },
    carattereTitolo: 'The typeface',
    carattereNota1:
      'One typeface for everything. Headings in Extrabold (800), body in Regular (400), labels and buttons in Semibold (600). It is free and you can download it from',
    regoleTitolo: 'Do and do not',
    si: 'Do',
    no: 'Do not',
    regole: {
      spazio: {
        si: 'Let the mark breathe: at least the height of the “Y” of empty space all around it.',
        no: 'Do not squeeze it between other elements.',
      },
      versione: {
        si: 'Use the light version on dark backgrounds and the dark one on light backgrounds.',
        no: 'Do not put the dark one on a dark photo: the black part disappears and an arrow is left hanging.',
      },
      scala: {
        si: 'Scale it keeping the proportions.',
        no: 'Do not stretch it, do not squash it, do not tilt it.',
      },
      mono: {
        si: 'If you need it in one colour, use solid beige or solid black.',
        no: 'Do not recolour it, and do not make the arrow any colour other than the coral.',
      },
    },
  },

  /* --- sponsor ----------------------------------------------------------- */
  sponsor: {
    eyebrow: 'Partners',
    titolo: 'Who walks with us',
    lead:
      '{nome} has no membership fee: joining costs nothing. What it takes to run an event (a room, lunch, materials) comes from the people who decide to give us a hand, and a lot of what we do is built together with other organisations.',
    chiCe: 'Who is here',
    gruppi: {
      sponsor: 'Sponsors',
      partner: 'Partnerships',
    },
    liveCaricamento: 'Loading the partners.',
    liveCaricati: '{n} partners loaded.',
    erroreTitolo: 'We cannot load the partners',
    errorePermessi:
      'The server refused the read: the published Firestore rules are older than the site.',
    vuotoTitolo: 'No partners yet',
    vuotoTesto:
      'We are just starting. If you want to be the first, the spot is free and it shows.',
    apreSito: '{nome}, opens the website in a new tab',
    cosaOffriamo: 'What we offer',
    offerta: {
      visibilita: {
        titolo: 'Visibility where it counts',
        testo:
          'Your logo on this page, on the event materials and in the posts that tell the story. Not a banner at the bottom of a page nobody opens.',
      },
      accesso: {
        titolo: 'Direct access',
        testo:
          'People between 16 and 23 who are already building something. If you are looking for interns, collaborators or simply sharp people, they are here.',
      },
      evento: {
        titolo: 'An event of your own',
        testo:
          'You can host a meetup, bring a real problem to solve, or tell the story of how you built your company. It works better than any logo.',
      },
    },
    parliamone: 'Let us talk',
    parliamoneTesto:
      'We have no price list and we will not send you a twenty-slide deck. Write to us about what you do and what interests you, and we will tell you whether it makes sense.',
    scriviciA: 'Write to us at {email}',
    altriCanali: 'The other channels',
  },

  /* --- join: the entry page and your own profile -------------------------- */
  join: {
    titolo: 'Join YET',
    lead: 'Three minutes, no fee. The questions are there to get to know you, not to grade you.',
    liveControllo: 'Checking whether you are already signed in.',
    configTitolo: 'Firebase is not configured.',
    configTesto1: 'The',
    configTesto2:
      'variables have not been set, so signing in and saving cannot work. The rest of the site browses normally.',
    continuaGoogle: 'Continue with Google',
    aperturaGoogle: 'Opening the Google window…',
    inAppTitolo: 'Inside Instagram or TikTok?',
    inAppTesto:
      'Google won’t let you sign in from there. Open the page in Safari or Chrome from the app’s “…” menu.',
    ctaNota: 'All you need is a Google account. No new passwords, no newsletter.',

    passi: {
      google: 'Sign in with Google',
      googleTesto: 'One tap, no new passwords.',
      googleFatto: 'Done.',
      profilo: 'Your profile',
      profiloTesto: 'What everyone sees in the showcase.',
      domande: 'A little about where you are',
      domandeTesto: 'Only we read it.',
      risposta: 'We write to you',
      rispostaTesto: 'On WhatsApp or by email. Until we reply, nobody sees your profile.',
      fatto: '(done)',
    },

    avanzamento: '{n} of {totale}',

    accesso: {
      popupChiuso: 'You closed the Google window before finishing. You can try again whenever you like.',
      popupBloccato:
        'The browser blocked the Google window. Allow pop-ups for this site and try again, or open the site in Safari or Chrome.',
      inApp:
        'You are browsing inside another app (Instagram, LinkedIn or similar), and Google does not allow signing in from there. Open the site in Safari or in Chrome and try again.',
      rete: 'No connection, or an unstable one. Check the network and try again.',
      dominio: 'This address is not one of the authorised domains of the Firebase project.',
      nonAttivo: 'Google sign-in is not enabled yet on this Firebase project.',
      troppiTentativi: 'Too many attempts in a row. Wait a few minutes and try again.',
      nonConfigurato:
        'Firebase is not configured, so signing in is not available: copy .env.example to .env and restart the server.',
      generico: 'Sign-in failed. Try again in a moment.',
    },

    salvataggio: {
      permessi:
        'Firestore refused the save. Almost always this means the rules published on the database are older than the ones in the project: open the Firebase console → Firestore Database → Rules, paste the updated contents of firestore.rules and press Publish.',
      lento: 'Firestore did not answer in time. It is probably the connection: try again in a moment.',
      sessione: 'The session has expired. Sign out and back in with Google, then try again.',
      generico: 'Something went wrong while saving.',
    },

    form: {
      titolo: 'Your profile',
      lead: 'Everyone sees it in the showcase. Two well-written lines are worth more than a CV.',
      titoloModifica: 'Edit your profile',
      leadModifica: 'Change whatever you like and save. Your answers to the questions stay between us.',
      rispostaObbligatoria: 'An answer is needed.',
      linkOppureNessuno: 'Write the link, or tick “I don’t have one”.',
      nonCeLHo: 'I don’t have one',
      nome: 'Name and surname',
      nomeHint: 'Just a first name is fine.',
      nomeErrore: 'A name is needed: it is the one you appear with in the showcase.',
      luogo: 'City',
      luogoHint: 'The city, not the street address.',
      luogoErrore: 'The city is needed: it is what puts your card inside the showcase filters.',
      bio: 'Introduce yourself',
      bioConteggio: '{n} of {max} characters',
      bioHint: 'the showcase shows the first two lines',
      bioObbligatoria: 'Write a couple of lines about yourself: an empty card says nothing to whoever opens it.',
      bioErrore: 'Your introduction is over {max} characters: remove {troppi}.',
      foto: 'Profile photo, with you in it',
      fotoHint: 'Your face has to be in it: we use it in the showcase and to recognise you at events.',
      fotoMancanteProfilo:
        'To keep using the site, add a photo of yourself to your profile: we use it in the showcase and to recognise you at events. Upload it below and save.',
      fotoObbligatoria:
        'A photo of you, where you can be recognised, is needed: upload it from your phone or paste a link.',
      fotoNomeTu: 'You',
      caricaFoto: 'Upload a photo',
      cambiaFoto: 'Change photo',
      preparoFoto: 'Preparing the photo…',
      togli: 'Remove',
      fotoLink: 'Or paste the link to a photo already online',
      fotoErrore: 'The photo link has to start with http:// or https://.',
      fotoIncompleto: 'A complete address is needed, starting with http:// or https://.',
      fotoControllo: 'Checking the link…',
      fotoNonCarica: 'I cannot load that image. Check the link, or upload the photo from your phone.',
      fotoNonUsabile: 'I cannot use this image.',
      project: 'What you are building',
      projectHint: 'Even if it has just started, or is still fuzzy.',
      looking: 'What you are looking for',
      lookingHint: 'A hand, a co-founder, two honest opinions.',
      skills: 'What you can do',
      skillsHint: '“I edit video”, “I can build a website”.',
      doveTrovarti: 'Where to find you',
      doveTrovartiHint: 'If you are not on one of these, tick “I don’t have one”: that is fine too.',
      altro: 'Other link',
      linkedinPlaceholder: 'linkedin.com/in/yourname',
      instagramPlaceholder: '@username',
      altroPlaceholder: 'Website, GitHub, TikTok…',
      mandaNota: 'Until we reply, nobody sees your profile.',
      salvaTitolo: 'Before you save',
      salva: 'Save the changes',
      inCorso: 'Saving…',
      vediComeTiVedono: 'See what they see',
      vediComeTiVedranno: 'See what they will see',
      statoMancaUno: 'One thing is missing: we marked it above. Nothing has been sent yet.',
      statoMancano: '{n} things are missing: we marked them above. Nothing has been sent yet.',
      statoSalvando: 'Saving…',
      statoSalvato: 'Profile saved. You now appear in the showcase.',
      statoSalvatoInAttesa:
        'Profile saved. It will show up in the showcase as soon as we reply: until then only you can see it.',
      statoSalvatoRifiutato:
        'Profile saved. Right now your profile is not published in the showcase: your changes are kept.',
      statoErrore: 'Saving failed. {dettaglio}',
      approvatoTitolo: 'You are in the showcase',
      approvatoTesto:
        'Anyone who opens the showcase sees your profile: what you change here shows as soon as you save.',
      attesaTitolo: 'Application sent: we will write to you',
      attesaTesto:
        'Until we reply, nobody sees your profile. Meanwhile you can change it whenever you like: the changes are kept.',
      rifiutataTitolo: 'Application not approved',
      rifiutataTesto:
        'Right now your profile is not published in the showcase. If you think it is a mistake, or you want to understand why, write to us: the decision is not final and can be revisited.',
    },
  },

  /* ---------------------------------------------------------------------
     THE ADMIN SHELL: the bar with the sections.
     --------------------------------------------------------------------- */
  pannello: {
    nome: 'Admin',
    sezioni: 'Admin sections',
    vaiAlSito: 'Go to the site',
    voci: {
      candidature: 'Applications',
      notizie: 'News',
      eventi: 'Events and photos',
      ospiti: 'Guests',
      partner: 'Partners',
      membri: 'Members',
    },
    eventiLead: 'The meetups coming up, and the photos of the ones already done.',
    spento: 'Firebase is not configured: nothing can be read or written from here.',
  },

  /* --- restricted area: the newsroom -------------------------------------- */
  admin: {
    lead:
      'This is where the news that shows on the home page gets written. Drafts stay visible only on this page.',
    spento1: 'Firebase is not configured: the',
    spento2: 'variables are missing. Copy',
    spento3: 'to',
    spento4:
      'and restart the dev server. While the configuration is missing this page can neither read nor write anything.',

    errori: {
      permessi:
        'Firestore refused the write. Most likely your email is not in the firestore.rules allowlist: adding it to src/config/admins.js is not enough, that file only decides what is shown, the rules decide what can be written. Remember to publish the rules again after the change.',
      sessione: 'The session has expired. Sign out and back in, then try again.',
      rete: 'Firestore is not answering. Check the connection and try again.',
      sparita: 'The news item no longer exists: it may have been deleted by another admin.',
      generico: 'Unexpected error during the operation.',
      utenteAssente: 'User not available: reload the page and sign in again.',
    },

    scriviNotizia: 'Write a news item',
    modificaNotizia: 'Edit news item',
    chiudiEditor: 'Close the editor',
    leadUna: '{n} news item',
    leadTante: '{n} news items',
    leadDove: '. Published ones show on the home page and on the Events page.',
    pubblicataSi: 'It shows on the site. Turn it off and it goes back to a draft, visible only to you.',
    salvata: 'Saved.',
    eliminata: 'News item deleted.',
    nonSalvate: 'There are unsaved changes: save or cancel before opening another news item.',
    nuovaNotizia: 'New news item',
    titoloCampo: 'Title',
    titoloObbligatorio: 'The title is required.',
    corpo: 'Text',
    corpoObbligatorio: 'The body of the news item is required.',
    corpoTroppoLungo: 'The body is over {max} characters: shorten it by {troppi}.',
    corpoHint: 'Line breaks are kept. No HTML: the text is shown exactly as it is.',
    allegati: 'Photos and links',
    pubblicata: 'Published',
    pubblicataHint: 'If you leave it off the item stays a draft, visible only here.',
    salvaNotizia: 'Save the news item',
    salvataggio: 'Saving…',
    pubblicataOk: 'News item published: it is already visible on the site.',
    bozzaOk: 'Draft saved. It does not show on the site until you turn on «Published».',

    tutteLeNotizie: 'All the news',
    diCuiBozze: ', {n} of them drafts',
    caricamentoLive: 'Loading the news…',
    erroreLista: 'I cannot read the news',
    vuotoTitolo: 'No news yet',
    vuotoTesto:
      'Write the first one with «Write a news item»: it will show up in this list and, once published, on the home page.',
    senzaTitolo: '(untitled)',
    bozza: 'Draft',
    autoreSconosciuto: 'unknown author',
    inPubblicazione: 'publishing…',
    salva: 'Save',
    annulla: 'Cancel',
    modifica: 'Edit',
    confermaEliminazione: 'Confirm the deletion of “{titolo}”?',
    sicuro: 'Sure?',
    elimino: 'Deleting…',
    siElimina: 'Yes, delete',
    no: 'No',
    elimina: 'Delete',
  },

  /* --- membership requests (inside /admin) -------------------------------- */
  richieste: {
    titolo: 'Membership requests',
    nessunaInAttesa: 'none waiting',
    inAttesa: '{n} waiting',
    intro:
      'People who join do not appear among the members until you approve them here. Rejecting deletes nothing and can be undone: the person still sees their own profile, but nobody else does.',
    erroreTitolo: 'I cannot read the requests',
    errorePermessi:
      'The server refused the read. Check that your email is in the allowlist inside firestore.rules and that the rules have been published.',
    erroreGenerico: 'Something went wrong. It may be the connection.',
    vuotoTitolo: 'No requests waiting',
    vuotoTesto:
      'When somebody joins they will show up here, and they will only get access once one of you has approved them.',
    senzaNome: 'No name',
    richiestaDel: 'Requested on {data}',
    senzaPresentazione: 'They have not written an introduction.',
    approva: 'Approve',
    approvo: 'Approving…',
    rifiuta: 'Reject',
    rifiuto: 'Rejecting…',
    scritturaRifiutata:
      'Refused by the server: your email is not in the allowlist inside firestore.rules, or the rules have not been published again after the last change.',
    operazioneFallita: 'The operation failed.',
  },

  /* --- managing the meetups (top of the Events page) ---------------------- */
  incontriAdmin: {
    titolo: 'Organise a meetup',
    chiudi: 'Close',
    nuovo: 'New meetup',
    intro:
      'A meetup is not a news item: it has a date and a place, it sits at the top until it is over, and then it drops down among the ones already held on its own. Only you organisers see this.',
    dalCodiceTitolo: 'The site also shows these meetups, written in the code:',
    dalCodiceTesto:
      'They cannot be edited from here. To change one (the venue once it is confirmed, the sign-up link) create a meetup here on the same day, with the city in the title or the place: the site will show yours instead.',
    titoloCampo: 'Title',
    titoloPlaceholder: 'First meetup of September',
    quando: 'When',
    dove: 'Where',
    dovePlaceholder: 'Toolbox Coworking, via Agostino da Montefeltro 2, Turin',
    link: 'Sign-up link',
    facoltativo: '(optional)',
    diCosa: 'What it is about',
    diCosaPlaceholder:
      'Everyone brings their own project and shows what has changed since last time.',
    pubblicaSubito: 'Published right away',
    salva: 'Save the meetup',
    salvataggio: 'Saving…',
    pubblicatoOk: 'Meetup published: it is already visible below.',
    bozzaOk: 'Draft saved. It does not show on the site until you publish it.',
    errorePermessi:
      'The server refused the write. Check that your email is in the allowlist inside firestore.rules and that the rules have been published again.',
    erroreGenerico: 'I could not save it.',
    bozza: 'Draft',
    giaFatto: 'Already held',
    nascondi: 'Hide',
    pubblica: 'Publish',
    elimina: 'Delete',
    sicuro: 'Sure?',
    si: 'Yes',
    no: 'No',
  },

  /* --- managing sponsors (inside /admin) ---------------------------------- */
  sponsorAdmin: {
    titolo: 'Sponsors and partnerships',
    intro:
      'They show up on the Partners page, in two groups: Sponsors and Partnerships. Within each group the amount decides the order: whoever gave more sits at the top, ties go alphabetically. Leave it empty for a partnership with no amount. Only you admins see the amount, it never appears on the site.',
    tipo: 'Type',
    tipi: {
      sponsor: 'Sponsor',
      partner: 'Partnership',
    },
    nome: 'Name',
    sito: 'Website',
    facoltativo: '(optional)',
    nota: 'Note',
    notaSpiegazione: '(one line under the logo)',
    notaPlaceholder: 'Venue of the first meetup',
    importo: 'Amount',
    importoAiuto: 'In euros. Whoever gave more comes first. It stays private: the site only shows the order.',
    importoVoce: '{n} euros',
    senzaImporto: 'amount not set',
    modifica: 'Edit',
    modificaAria: 'Edit {nome}',
    salvaModifiche: 'Save changes',
    annullaModifica: 'Cancel',
    togli: 'Remove',
    incollaLogo: 'or copy the image and paste it here with Ctrl+V',
    caricaLogo: 'Upload the logo',
    preparoLogo: 'Preparing the logo…',
    salvo: 'Saving…',
    aggiungi: 'Add',
    vuoto: 'No sponsors and no partnerships yet.',
    eliminaAria: 'Delete {nome}',
    elimina: 'Delete',
    sicuroSi: 'Sure? Yes',
    no: 'No',
    erroreLettura: 'I cannot read the sponsors.',
    formatoLogo: 'The logo has to be a JPEG, PNG, WebP or AVIF image.',
    erroreLogo: 'The logo upload failed.',
    nomeObbligatorio: 'The name is required.',
    errorePermessi:
      'Refused by the server: the published rules do not know the “sponsors” collection yet. Publish firestore.rules again.',
    erroreSalvataggio: 'Saving failed.',
    erroreEliminazione: 'The deletion failed.',
  },

  /* --- attachments of a news item (inside /admin) ------------------------- */
  allegati: {
    hint:
      'Upload a file from your device, or paste the address of something already online. Images are shown inside the news item, everything else as a list of links below the text.',
    fileCaricato: 'file uploaded to the site',
    trattaComeLink: 'Treat as a link',
    trattaComeImmagine: 'Treat as an image',
    togliAria: 'Remove the attachment {nome}',
    togli: 'Remove',
    indirizzo: 'Address',
    comeSiChiama: 'What it is called',
    facoltativo: '(optional)',
    nomePlaceholder: 'Flyer for the meetup',
    aggiungi: 'Add',
    caricaFile: 'Upload a photo or a file',
    comprimo: 'Compressing the image…',
    leggo: 'Reading the file…',
    salvo: 'Saving…',
    uploadHint:
      'Photos are shrunk and compressed here in the browser, up to {peso} each. You can upload as many as you like: each one is stored separately.',
    pieno: 'You have reached the maximum of {max} attachments. Remove one to add more.',
    urlNonValido:
      'An address starting with http:// or https:// is needed. Other kinds of link are not accepted.',
    urlVuoto: 'Paste an address.',
    doppione: 'This attachment is already there.',
    troppi: 'At most {max} attachments per news item.',
    tipoNonAmmesso:
      'File type not allowed ({tipo}). You can upload JPEG, PNG, WebP or AVIF images, or a PDF.',
    tipoSconosciuto: 'unknown',
    erroreCaricamento: 'The upload failed.',
  },

  /* --- page not found (the * route) --------------------------------------- */
  notFound: {
    codice: 'Error 404',
    titolo: 'This page doesn’t exist.',
    lead:
      'The link may be old, or there’s a typo in the address. The rest of the site works fine: head back from here.',
    haiChiesto: 'You asked for',
    scrivici: 'Get in touch',
    paginePrincipali: 'Main pages',
    oppure: 'Or go straight to',
  },
}
