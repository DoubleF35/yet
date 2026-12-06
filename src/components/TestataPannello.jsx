import s from './TestataPannello.module.css'

/**
 * La testata di una pagina del pannello, come "testata" nelle tavole Figma:
 * il titolo, una riga sotto, e a destra le azioni della pagina se ce ne sono.
 *
 * @param {string} id per l'aria-labelledby della sezione che la contiene.
 */
export default function TestataPannello({ titolo, lead = null, azioni = null, id = undefined }) {
  return (
    <header className={s.testata}>
      <div className={s.testo}>
        <h1 className={s.titolo} id={id}>
          {titolo}
        </h1>
        {lead && <p className={s.lead}>{lead}</p>}
      </div>
      {azioni && <div className={s.azioni}>{azioni}</div>}
    </header>
  )
}
