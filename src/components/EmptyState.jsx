import Yet from './Yet.jsx'

import s from './EmptyState.module.css'

/**
 * Lo stato "non c'è ancora niente".
 *
 * Vale la pena curarlo: su un sito appena nato è lo stato che si vede di più,
 * e uno spazio vuoto senza spiegazioni sembra un errore di caricamento.
 *
 * @param {string} title      la frase principale
 * @param {boolean} [yet]     la chiude con "Yet." (vedi Yet.jsx). Per le pagine
 *   pubbliche: nel pannello chi lavora vuole sapere e basta.
 * @param {node}   [children] una riga di contesto
 * @param {node}   [action]   un Link o un bottone già pronto
 */
export default function EmptyState({ title, yet = false, children, action, className = '' }) {
  return (
    <div className={`${s.empty} ${className}`.trim()}>
      {/* Volutamente un <p> e non un titolo: infilare un h2 qui dentro
          sfonderebbe la gerarchia della pagina che ospita il componente. */}
      {yet ? <Yet className={s.title}>{title}</Yet> : <p className={s.title}>{title}</p>}

      {children ? <p className={s.text}>{children}</p> : null}
      {action ? <div className={s.action}>{action}</div> : null}
    </div>
  )
}
