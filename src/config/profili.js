import { memberSlug } from '../lib/slug.js'

/**
 * Persone di YET che in vetrina ci sono anche senza un account sul sito.
 *
 * Di solito un profilo lo crea la persona stessa iscrivendosi, e un admin lo
 * approva. Questo file e' per chi fa parte di YET ma un account non ce l'ha
 * (ancora): compare in vetrina e ha la sua pagina, con quello che c'e' scritto
 * qui e niente di piu'.
 *
 * COME SI COMPORTANO
 *
 *   - Dal pannello admin non si vedono e non si modificano: stanno qui.
 *   - Quando la persona si iscrive davvero con lo STESSO NOME, sul sito
 *     resta solo il suo profilo vero, e la riga qui si puo' cancellare.
 *   - Niente telefono ne' email, come per tutti: la vetrina e' pubblica.
 *
 * I CAMPI sono quelli di un profilo approvato. `uid` serve solo come chiave
 * interna: deve cominciare con "codice-" e non ripetersi.
 */
const PROFILI = [
  {
    uid: 'codice-giuseppe-mondilla',
    displayName: 'Giuseppe Mondilla',
    location: 'Calabria',
  },
]

/**
 * L'elenco dei profili approvati, con in fondo quelli di questo file che non
 * hanno gia' un profilo vero con lo stesso nome.
 *
 * Lo usano la vetrina, la pagina del profilo e il prerender: tre posti che
 * devono vedere le stesse persone, o un nome in vetrina porterebbe a una
 * pagina "questo profilo non c'e'".
 *
 * @param {object[]} elenco i profili da listUsers().
 */
export function conProfiliDelCodice(elenco = []) {
  const nomiVeri = new Set(elenco.map((m) => memberSlug(m.displayName)).filter(Boolean))
  const daAggiungere = PROFILI.filter((p) => !nomiVeri.has(memberSlug(p.displayName))).map(
    (p) => ({
      bio: '',
      location: '',
      project: '',
      ...p,
      status: 'approved',
      dalCodice: true,
    }),
  )
  return daAggiungere.length > 0 ? [...elenco, ...daAggiungere] : elenco
}
