/**
 * IL CANTIERE: cosa si costruisce dentro YET.
 *
 * Il profilo di una persona dice chi e'. Qui si parte dall'altra parte, dalla
 * cosa: un progetto, una riga che dice cos'e', chi ci lavora.
 *
 * DA DOVE VENGONO I TESTI. Dal profilo pubblico di chi ci lavora, accorciati.
 * Niente di quello che c'e' qui e' stato dedotto: se una persona non ha
 * scritto a che punto e', la riga con il risultato non c'e'.
 *
 * COSA NON STA QUI. I nomi e le citta' delle persone. Li legge il sito dai
 * profili, ogni volta: se qualcuno cambia nome o esce dalla community non
 * bisogna ricordarsi di passare di qua. Un progetto si vede finche' almeno
 * una delle persone in `chi` ha il profilo approvato.
 *
 * COME SE NE AGGIUNGE UNO. Una voce qui sotto:
 *
 *   id      lettere minuscole, e' anche l'ancora: /cantiere#iceroute
 *   nome    com'e' scritto da chi l'ha fatto. Se un nome non ce l'ha, due
 *           parole nelle due lingue.
 *   cosa    una riga, senza aggettivi: cosa fa, non quanto e' bello.
 *   fatto   la cosa piu' avanti a cui e' arrivato. null se non la sappiamo.
 *   sito    l'indirizzo, o null.
 *   chi     gli uid delle persone, dall'indirizzo del profilo nel pannello.
 *
 * L'ORDINE e' quello del file. I primi cinque sono quelli della home.
 */
export const PROGETTI = [
  {
    id: 'iceroute',
    nome: 'IceRoute',
    cosa: {
      it: 'Legge il ghiaccio artico a bordo del satellite e manda a terra solo la mappa della rotta.',
      en: 'Reads Arctic ice on board the satellite and sends down only the route map.',
    },
    fatto: {
      it: 'Ha vinto l’EO MakerSpace Hackathon dell’ESA',
      en: 'Won ESA’s EO MakerSpace Hackathon',
    },
    sito: null,
    chi: ['k46VxF5qWedKa7mK1AJV8axHIzQ2', '2ZUQqx2s9qXYxPIWLNsIkltXmUm1'],
  },
  {
    id: 'bookflow',
    nome: 'BookFlow',
    cosa: {
      it: 'Scambio di libri usati tra studenti di liceo e università.',
      en: 'Used-book exchange between high school and university students.',
    },
    fatto: { it: 'In oltre 450 scuole', en: 'In more than 450 schools' },
    sito: null,
    chi: ['xNiLRZ2Zz2YwtS88iPelvv5bsJt2'],
  },
  {
    id: 'resellstone',
    nome: 'ResellStone',
    cosa: {
      it: 'Marketplace che mette in contatto marmisti e fornitori di tutta Italia.',
      en: 'A marketplace connecting marble workers and suppliers across Italy.',
    },
    fatto: { it: 'Negli store iOS e Android', en: 'On the iOS and Android stores' },
    sito: 'https://www.resellstone.com',
    chi: ['EVVIT3TkORYsK7M3hOPaL8D0ULJ3', 'K8xu8ExAAQSVISnhof9YP7Bx2Hk1'],
  },
  {
    id: 'splitplan',
    nome: 'SplitPlan AI',
    cosa: {
      it: 'Organizza i viaggi di gruppo delle aziende e calcola l’itinerario da sola.',
      en: 'Plans company group trips and works out the itinerary on its own.',
    },
    fatto: {
      it: 'Premiata da Confindustria Emilia-Romagna',
      en: 'Awarded by Confindustria Emilia-Romagna',
    },
    sito: null,
    chi: ['bSrKs1FlN3QF52lK28TPQvrjDr33'],
  },
  {
    id: 'matura',
    nome: 'Matura',
    cosa: {
      it: 'Finanza personale per chi parte da zero.',
      en: 'Personal finance for people starting from zero.',
    },
    fatto: { it: 'In beta pubblica', en: 'In public beta' },
    sito: 'https://maturapp.com',
    chi: ['Dt0MciSONDek71EjEuKgjxgZTcj2'],
  },

  /* --- da qui in giu' solo nella pagina ---------------------------------- */

  {
    id: 'edunity',
    nome: 'EdUnity',
    cosa: {
      it: 'Piattaforma di studio per studenti con DSA e studenti-atleti.',
      en: 'A study platform for students with learning disorders and student-athletes.',
    },
    fatto: { it: 'Seconda in Italia a Fin4Teen', en: 'Second in Italy at Fin4Teen' },
    sito: 'https://edunityedu.it',
    chi: [
      'U9B2gcUuA5gzir2boz7EA7opws63',
      'OAbELL6QJmZUussI1v3ItEyq4lv2',
      'k46VxF5qWedKa7mK1AJV8axHIzQ2',
    ],
  },
  {
    id: 'agente-sanitario',
    nome: { it: 'Agente sanitario', en: 'Healthcare agent' },
    cosa: {
      it: 'Un agente AI per la sanità.',
      en: 'An AI agent for healthcare.',
    },
    fatto: { it: 'Ha vinto HackRome 2026', en: 'Won HackRome 2026' },
    sito: null,
    chi: ['mrf30TvhQigypW5ta6e64gDo9oH3'],
  },
  {
    id: 'seiza',
    nome: 'Seiza',
    cosa: {
      it: 'Vuole rigenerare 1.700 stazioni ferroviarie abbandonate, in tutta Italia.',
      en: 'Wants to regenerate 1,700 abandoned train stations across Italy.',
    },
    fatto: null,
    sito: null,
    chi: ['yENQNoUyoONByG9hwjD3scX4Qpk2'],
  },
  {
    id: 'invincible',
    nome: 'Invincible',
    cosa: {
      it: 'App Android, in cerca dei primi utenti.',
      en: 'An Android app looking for its first users.',
    },
    fatto: { it: 'Su Google Play', en: 'On Google Play' },
    sito: 'https://play.google.com/store/apps/details?id=com.stefano.invincible',
    chi: ['7u3PUbaygtfeiZKhO1jd4gulO6n2'],
  },
  {
    id: 'foundy',
    nome: 'Foundy',
    cosa: {
      it: 'Dove chi ha un’idea incontra chi ha le competenze per farla.',
      en: 'Where people with an idea meet people with the skills to build it.',
    },
    fatto: { it: 'Il sito è online', en: 'The site is live' },
    sito: 'https://foundy.it',
    chi: ['3gZmLJiJiOP2VcWOYQHEae0aUUz2', 'N3t3cLoT0DfV7DQ2OtrQv0mj0z93'],
  },
  {
    id: 'klinkon',
    nome: 'Klinkon Electronics',
    cosa: {
      it: 'Elettronica e stampa 3D in mezzo alle Dolomiti.',
      en: 'Electronics and 3D printing in the middle of the Dolomites.',
    },
    fatto: { it: 'Più di 15 stampanti in funzione', en: 'More than 15 printers running' },
    sito: 'https://klinkonelectronics.com',
    chi: ['oZqf8zvuSRe98fJt2FzNe1XxTgX2'],
  },
  {
    id: 'holo',
    nome: 'Holo',
    cosa: {
      it: 'Gestionale per i teatri italiani, a partire dall’affitto delle sale.',
      en: 'Management software for Italian theatres, starting with hall rentals.',
    },
    fatto: null,
    sito: null,
    chi: ['I4euD0toMlfR2LwR3hsCHJXArUn2'],
  },
  {
    id: 'ospiko',
    nome: 'ospiko',
    cosa: {
      it: 'Guida digitale per gli ospiti dei b&b, con un bot WhatsApp che risponde al posto dell’host.',
      en: 'A digital guide for b&b guests, with a WhatsApp bot that replies instead of the host.',
    },
    fatto: null,
    sito: null,
    chi: ['OHmS4D6WyreHb8fQtN8OVVwYLSD3'],
  },
  {
    id: 'unicore',
    nome: 'Unicore',
    cosa: {
      it: 'App che collega studenti universitari e aziende: sconti, lavoro, community.',
      en: 'An app linking university students and companies: discounts, jobs, community.',
    },
    fatto: null,
    sito: null,
    chi: ['0SkF62yJI2NeVR9O4yuJIxwl5913', 'QzF9pf5SO6RRE2odgAKYVLApnKK2'],
  },
  {
    id: 'zerostack',
    nome: 'zerostack',
    cosa: {
      it: 'Un agente che scrive codice, ottimizzato all’osso.',
      en: 'A coding agent, optimised to the bone.',
    },
    fatto: { it: 'Open source, su GitHub', en: 'Open source, on GitHub' },
    sito: 'https://github.com/gi-dellav/zerostack',
    chi: ['6pssjezQGYdUV81yMTJhzI4CfnC2'],
  },
  {
    id: 'vortelio',
    nome: 'Vortelio',
    cosa: {
      it: 'AI locale e offline in un unico programma, alternativa a Ollama e ComfyUI.',
      en: 'Local, offline AI in a single program, an alternative to Ollama and ComfyUI.',
    },
    fatto: null,
    sito: 'https://github.com/metiutek',
    chi: ['0HwCQTV7xDWfOxyYrn18x1uirNn2'],
  },
  {
    id: 'scontrini',
    nome: { it: 'Scontrini digitali', en: 'Digital receipts' },
    cosa: {
      it: 'I negozianti li emettono senza cambiare cassa né computer.',
      en: 'Shopkeepers issue them without changing till or computer.',
    },
    fatto: null,
    sito: null,
    chi: ['Q36TPZsi2cVnBd2Bkyh3wrAHcIh1'],
  },
  {
    id: 'dentalo',
    nome: 'Dentalo',
    cosa: {
      it: 'Mette in contatto gli studi dentistici con i candidati giusti.',
      en: 'Matches dental practices with the right candidates.',
    },
    fatto: null,
    sito: null,
    chi: ['aU8A356FBBeawnAOqLXOC2PLXg13'],
  },
  {
    id: 'gym-pizza',
    nome: 'Gym Pizza',
    cosa: {
      it: 'Pizza con i valori nutrizionali scritti su ogni ricetta. Apre a Milano la prossima estate.',
      en: 'Pizza with the nutrition facts on every recipe. Opening in Milan next summer.',
    },
    fatto: null,
    sito: null,
    chi: ['dAB4VaKcK4g40c3xpGrFqurX9vY2'],
  },
  {
    id: 'eime',
    nome: 'EIME',
    cosa: {
      it: 'Per le aziende che vogliono tenere i dati in casa, senza cloud fuori dall’Europa.',
      en: 'For companies that want to keep data in house, with no cloud outside Europe.',
    },
    fatto: null,
    sito: 'https://eimesecurity.eu',
    chi: ['CA4XQopllOcGNkBOT1WPoVFWTqU2'],
  },
  {
    id: 'lesmo',
    nome: 'Lesmo AI',
    cosa: {
      it: 'Software di diagnostica che semplifica la gestione dei guasti auto.',
      en: 'Diagnostic software that makes car faults easier to handle.',
    },
    fatto: null,
    sito: 'https://lesmo.app',
    chi: ['w5pggb5032SvLb1QjeibtyD8VE53'],
  },
  {
    id: 'breeze',
    nome: 'Breeze',
    cosa: {
      it: 'Trasforma il tempo che manca alle famiglie in opportunità per gli studenti.',
      en: 'Turns the time families are missing into opportunities for students.',
    },
    fatto: null,
    sito: null,
    chi: ['TEduU5MhYGaH9zxCyogdigvgdF32'],
  },
  {
    id: 'beltion',
    nome: 'Beltion',
    cosa: {
      it: 'Misura le abitudini da sola: il sonno, gli esercizi, gli impegni in calendario.',
      en: 'Tracks habits by itself: sleep, workouts, calendar events.',
    },
    fatto: null,
    sito: null,
    chi: ['vjVOYWUXkFTRKwKrWcxtvp2bMya2'],
  },
  {
    id: 'feelya',
    nome: 'Feelya',
    cosa: { it: 'Nasce contro il doomscrolling.', en: 'Made against doomscrolling.' },
    fatto: null,
    sito: null,
    chi: ['fg660X31h5azFhy48iHrjfBCkxI3'],
  },
  {
    id: 'agora',
    nome: 'Agora',
    cosa: {
      it: 'Un secondo cervello per le relazioni: persone, incontri, conversazioni.',
      en: 'A second brain for relationships: people, meetings, conversations.',
    },
    fatto: null,
    sito: null,
    chi: ['Z70QHdq0xzZvsXInyHRmZsN38vA2'],
  },
  {
    id: 'mant-partners',
    nome: 'Mant Partners',
    cosa: {
      it: 'Un diario per i trader: tiene traccia delle operazioni e degli errori.',
      en: 'A journal for traders: keeps track of trades and mistakes.',
    },
    fatto: null,
    sito: 'https://mantpartners.com',
    chi: ['ODvEgFZRWFeT9SHqRzX3qv9v93J3'],
  },
  {
    id: 'itria',
    nome: 'Itria',
    cosa: {
      it: 'Sistemi AI su misura per piccole e medie imprese.',
      en: 'Custom AI systems for small and medium businesses.',
    },
    fatto: null,
    sito: 'https://itria.io',
    chi: ['2LyAK16VpOZVpl2d5em0RZKbmZ92'],
  },
  {
    id: 'customly',
    nome: 'Customly',
    cosa: {
      it: 'Moda da personalizzare, capo per capo.',
      en: 'Fashion you customise, piece by piece.',
    },
    fatto: null,
    sito: null,
    chi: ['rdXUdMfqKhfrmQcaSugMTFiv9hv2'],
  },
  {
    id: 'vibeup',
    nome: 'VibeUp',
    cosa: {
      it: 'Aiuta a organizzare diciottesimi e feste di laurea: locali, dj, fotografi.',
      en: 'Helps you plan eighteenths and graduation parties: venues, DJs, photographers.',
    },
    fatto: null,
    sito: 'https://vibeupevents.com',
    chi: ['ZsZkmMS66VdzNy1z2iW2sIJ2QhE2'],
  },
  {
    id: 'endyo',
    nome: 'Endyo',
    cosa: {
      it: 'Look e outfit consigliati dall’intelligenza artificiale.',
      en: 'Looks and outfits suggested by artificial intelligence.',
    },
    fatto: null,
    sito: null,
    chi: ['2pmduqzABtY8D9iXiJmjAJ0gpv62'],
  },
  {
    id: 'hytaca',
    nome: 'Hytaca',
    cosa: {
      it: 'Siti, articoli e reel per i liberi professionisti.',
      en: 'Websites, articles and reels for freelance professionals.',
    },
    fatto: null,
    sito: null,
    chi: ['3iI9igiXdjUruNvTWp3ctUjjUph2'],
  },
  {
    id: 'standard-studio',
    nome: 'Standard Studio',
    cosa: {
      it: 'Siti, gestionali e software su misura per le imprese locali.',
      en: 'Websites, management tools and custom software for local businesses.',
    },
    fatto: null,
    sito: 'https://standardstudio.dev',
    chi: ['EVVIT3TkORYsK7M3hOPaL8D0ULJ3', 'K8xu8ExAAQSVISnhof9YP7Bx2Hk1'],
  },
  {
    id: 'pipeflow',
    nome: 'PipeFlow',
    cosa: {
      it: 'Un assistente che risponde alle domande tecniche sui cataloghi delle aziende manifatturiere.',
      en: 'An assistant that answers technical questions about manufacturers’ catalogues.',
    },
    fatto: null,
    sito: null,
    chi: ['bSrKs1FlN3QF52lK28TPQvrjDr33'],
  },
  {
    id: 'divani',
    nome: { it: 'Franchising di divani', en: 'Sofa franchise' },
    cosa: {
      it: 'La piattaforma che fa girare la rete, dagli showroom al configuratore 3D.',
      en: 'The platform running the whole network, from showrooms to the 3D configurator.',
    },
    fatto: null,
    sito: null,
    chi: ['sS9NweMEC5ejQuAg6TvqfyPVvTl2'],
  },
  {
    id: 'case-fuorisede',
    nome: { it: 'Case per fuorisede', en: 'Homes for students' },
    cosa: {
      it: 'Una piattaforma per aiutare gli studenti fuorisede a trovare casa.',
      en: 'A platform that helps students living away from home find a place.',
    },
    fatto: null,
    sito: null,
    chi: ['oK4g7sIesodSFwihTryap0uzJl72'],
  },
  {
    id: 'agenti-open-source',
    nome: { it: 'Agenti AI', en: 'AI agents' },
    cosa: {
      it: 'Strumenti, applicazioni e prototipi, con il codice aperto a tutti.',
      en: 'Tools, apps and prototypes, with the code open to everyone.',
    },
    fatto: null,
    sito: 'https://www.kappaemme.dev',
    chi: ['J54LK3UPCtV1xzvvarBGCto87cj2'],
  },
  {
    id: 'aerospazio',
    nome: { it: 'Simulazioni di volo', en: 'Flight simulations' },
    cosa: {
      it: 'La guida di un razzo e la sua orbita, simulate.',
      en: 'A rocket’s guidance and its orbit, simulated.',
    },
    fatto: null,
    sito: 'https://elemanprojects.com',
    chi: ['CfAYCqKqppOof2X1pK8cpD35lO53'],
  },
  {
    id: 'sivra',
    nome: 'SIVRA Growth Partners',
    cosa: {
      it: 'Digitalizza le piccole e medie imprese italiane.',
      en: 'Takes small and medium Italian businesses digital.',
    },
    fatto: null,
    sito: null,
    chi: ['NpHMVMQBDVMp99nL0rhQfdWqbCw2'],
  },
  {
    id: 'em-aurion',
    nome: 'EM AURION',
    cosa: {
      it: 'Investimenti, con un’intelligenza artificiale che studia i mercati.',
      en: 'Investments, with an artificial intelligence that studies the markets.',
    },
    fatto: null,
    sito: null,
    chi: ['DiGQwznlrDOUHnpfPmwrbeEfgR43'],
  },
  {
    id: 'eventi-lan',
    nome: { it: 'Eventi online e LAN', en: 'Online and LAN events' },
    cosa: {
      it: 'Dà una mano a chi organizza eventi sui videogiochi e a chi crea contenuti.',
      en: 'Helps people who run gaming events and people who make content.',
    },
    fatto: null,
    sito: null,
    chi: ['tk5hiUw68seVFVCPcPRYJGgS32m2'],
  },
  {
    id: 'movimento-culturale',
    nome: { it: 'Un movimento a Taranto', en: 'A movement in Taranto' },
    cosa: {
      it: 'Apolitico: mette insieme eventi culturali ed eventi di svago.',
      en: 'Non-political: brings together cultural events and events for fun.',
    },
    fatto: null,
    sito: null,
    chi: ['cASFAq82U7OZWD3svaUl4NQWMNo2'],
  },
  {
    id: 'concessionarie',
    nome: { it: 'Siti per concessionarie', en: 'Car-dealer websites' },
    cosa: {
      it: 'Un’agenzia che fa siti e strumenti su misura per chi vende auto.',
      en: 'An agency making websites and custom tools for car dealers.',
    },
    fatto: null,
    sito: null,
    chi: ['jQsXFGYfvIfAZ7WOEKPifIfW3rk2'],
  },
  {
    id: 'software-freelance',
    nome: { it: 'Software da freelance', en: 'Freelance software' },
    cosa: {
      it: 'Applicazioni web e gestionali per aziende, startup e agenzie.',
      en: 'Web apps and management tools for companies, startups and agencies.',
    },
    fatto: null,
    sito: 'https://elenazen.it',
    chi: ['ZoIekLc5fTWkSUSr3BmrNOv5d8f2'],
  },
  {
    id: 'ecommerce-amazon',
    nome: { it: 'E-commerce su Amazon', en: 'E-commerce on Amazon' },
    cosa: {
      it: 'Un negozio online costruito usando tutti i servizi per i venditori.',
      en: 'An online store built on every service Amazon gives its sellers.',
    },
    fatto: null,
    sito: null,
    chi: ['b2O87Y327Hfj1TupFSpnf2Vw5bC3'],
  },
  {
    id: 'foto-di-eventi',
    nome: { it: 'Fotografia di eventi', en: 'Event photography' },
    cosa: {
      it: 'Un lavoro da fotografo, cominciato dagli eventi.',
      en: 'A photography career, starting from events.',
    },
    fatto: null,
    sito: null,
    chi: ['MiCoIr23B8aW9WJXeTUpEodSv7g1'],
  },
]

/** Quanti ne mostra la home: con la scheda vuota fanno due righe da tre. */
export const PROGETTI_IN_HOME = 5

/** Un testo che puo' essere uguale nelle due lingue ("IceRoute") o no. */
export function nellaLingua(testo, lang) {
  if (testo === null || testo === undefined) return ''
  if (typeof testo === 'string') return testo
  return testo[lang] ?? testo.it ?? ''
}

/**
 * I progetti da mostrare, ciascuno con le sue persone.
 *
 * @param {object[]|null} membri i profili approvati ({uid, displayName,
 *   location}), o null finche' non si sanno. Con null tornano tutti i
 *   progetti, senza le persone: si legge gia' cosa si costruisce, e i nomi
 *   arrivano dopo.
 */
export function progettiConPersone(membri) {
  if (membri === null) return PROGETTI.map((p) => ({ ...p, persone: null }))

  const perUid = new Map(membri.map((m) => [m.uid, m]))
  return PROGETTI.map((p) => ({
    ...p,
    persone: p.chi.map((uid) => perUid.get(uid)).filter(Boolean),
  })).filter((p) => p.persone.length > 0)
}
