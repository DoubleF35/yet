/**
 * Un numero dentro una frase: "sette serate", non "7 serate".
 *
 * In lettere fino a dodici, come si fa scrivendo; oltre tornano le cifre.
 *
 * @param {(chiave: string) => string} t quello di useI18n().
 */
export function inLettere(n, t) {
  return Number.isInteger(n) && n >= 2 && n <= 12 ? t(`numeri.n${n}`) : String(n)
}

/** La prima lettera maiuscola, per un numero o una citta' a inizio frase. */
export function maiuscola(testo) {
  const s = String(testo ?? '')
  return s.charAt(0).toLocaleUpperCase('it') + s.slice(1)
}
