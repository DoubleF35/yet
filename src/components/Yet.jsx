import s from './Yet.module.css'

/**
 * "Non c'è una data. Yet."
 *
 * La voce del sito quando qualcosa manca. Una pagina che non esiste, una
 * serata senza foto, un incontro senza data: invece di scusarsi il sito dice
 * che non c'e' ancora, ed e' il nome del club.
 *
 * "Yet." e' coral e resta in inglese nelle due lingue: e' il nome, non una
 * parola da tradurre. Per questo lang="en", cosi' uno screen reader lo legge
 * nel modo giusto.
 *
 * Usarlo con misura. Vale per quello che puo' ancora succedere; per un errore
 * vero (la rete che non va) c'e' ErrorState, che dice cosa fare.
 *
 * @param {string} come il tag: di solito un paragrafo, a volte un titolo.
 */
export default function Yet({ children, come: Tag = 'p', className = '', id }) {
  return (
    <Tag className={className || undefined} id={id}>
      {children}{' '}
      <span className={s.yet} lang="en">
        Yet.
      </span>
    </Tag>
  )
}
