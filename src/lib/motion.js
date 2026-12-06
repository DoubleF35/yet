/**
 * Movimento: chi ha chiesto meno movimento non ne riceve nessuno. Non
 * "meno", nessuno.
 *
 * Qui c'erano anche i ganci per le animazioni d'ingresso, il contatore che
 * sale e la parallasse dell'apertura. La nuova grafica non li usa piu', e un
 * gancio che nessuno chiama e' solo codice da leggere: sono stati tolti.
 * Resta la domanda che serve ancora (Join e la vetrina la fanno prima di
 * scorrere la pagina in modo morbido).
 */

/** Se l'utente ha chiesto di ridurre le animazioni nelle impostazioni. */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
