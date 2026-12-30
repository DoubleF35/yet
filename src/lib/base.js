/**
 * Dove sta il sito: in radice, o in una sottocartella.
 *
 * yetcommunity.it e' in radice e la base e' '/'. La versione di prova sta su
 * yetcommunity.it/prova e la base e' '/prova/': la decide VITE_BASE al
 * momento del build (vedi vite.config.js e il workflow), e qui si legge.
 *
 * I link interni non devono pensarci: li risolve il router, che la base ce
 * l'ha (main.jsx). Serve solo a chi costruisce un indirizzo a mano: un file di
 * public/, o un link da copiare e mandare a qualcuno.
 */
export const BASE = import.meta.env.BASE_URL

/**
 * E' LA VERSIONE DI PROVA?
 *
 * Si capisce dalla base e non da un interruttore a parte: il giorno che il
 * branch entra in main la base torna '/' e la prova sparisce da sola, senza
 * un `false` da ricordarsi di scrivere.
 */
export const PROVA = BASE !== '/'

/** Il sito vero, per chi e' finito sulla prova senza saperlo. */
export const SITO_VERO = 'https://yetcommunity.it/'

/** '/vetrina/nome' -> '/prova/vetrina/nome'. In radice non cambia niente. */
export function conBase(percorso) {
  return `${BASE}${String(percorso).replace(/^\/+/, '')}`
}

/** L'indirizzo intero, da copiare o da condividere. */
export function indirizzoIntero(percorso) {
  return `${window.location.origin}${conBase(percorso)}`
}
