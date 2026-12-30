/**
 * La lancetta coral del marchio, da sola.
 *
 * Nel sito vuol dire una cosa sola: fatto. Sta in fondo alla frase quando la
 * barra ha cancellato il "non" e l'"ancora", e accanto al risultato di un
 * progetto nel Cantiere.
 *
 * Il disegno e' quello di public/hands.png, ridotto ai suoi sette angoli: cosi'
 * resta netto a dodici pixel come a cento. Si puo' ruotare e scalare, non
 * deformare e non ricolorare (vedi la pagina Brand): il colore e' fisso qui.
 */
export default function Lancetta({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 162 292" aria-hidden="true" focusable="false">
      <polygon
        points="76,1 75,183 118,128 160,163 58,291 21,274 21,39"
        style={{ fill: 'var(--coral)' }}
      />
    </svg>
  )
}
