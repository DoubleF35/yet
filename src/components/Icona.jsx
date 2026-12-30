import { SOCIALS } from '../config/socials.js'

/**
 * Le icone del sito, le stesse della sezione "Icone" del file Figma.
 *
 *     <Icona nome="freccia-dx" />
 *     <Icona nome="instagram" size={18} />
 *
 * Sono tratti su una griglia da 24, spessore 1.75, estremi arrotondati: un
 * solo disegno per tutte, cosi' nessuna sembra presa da un'altra parte. Il
 * colore e' quello del testo intorno (currentColor).
 *
 * Sono decorative per costruzione: accanto c'e' sempre una parola, oppure il
 * bottone che le contiene ha il suo aria-label. Per questo aria-hidden.
 *
 * I loghi dei social sono pieni e non a tratto, e vengono da
 * config/socials.js: il disegno di un canale sta in un posto solo.
 */

const TRATTI = {
  'freccia-dx': 'M5 12h14M13 6l6 6-6 6',
  'freccia-sx': 'M19 12H5M11 6l-6 6 6 6',
  'freccia-esterna': 'M7 17 17 7M8 7h9v9',
  giu: 'm6 9 6 6 6-6',
  su: 'm6 15 6-6 6 6',
  avanti: 'm9 6 6 6-6 6',
  indietro: 'm15 6-6 6 6 6',
  cerca: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20 20l-4.2-4.2',
  spunta: 'm5 12.5 4.5 4.5L19 7.5',
  chiudi: 'M6 6l12 12M18 6 6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  filtri: 'M4 6h16M7 12h10M10 18h4',
  messaggio: 'M4 5h16v11H9l-5 4V5Z',
  condividi: 'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',
  piu: 'M12 5v14M5 12h14',
  calendario: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4',
  luogo:
    'M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  esci: 'M9 4H5v16h4M14 8l4 4-4 4M18 12H9',
  copia: 'M9 9h11v11H9ZM5 15H4V4h11v1',
  matita: 'M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3',
  foto: 'M4 5h16v14H4ZM4 16l5-5 4 4 3-3 4 4M15.5 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z',
  persone:
    'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c1.8.8 3 2.6 3 4.5',
  'posta-in-arrivo': 'M4 13 6.5 5h11L20 13v6H4v-6ZM4 13h5l1 2h4l1-2h5',
  notizie: 'M5 4h11v16H6a1 1 0 0 1-1-1V4ZM16 8h3v11a1 1 0 0 1-1 1h-2M8 8h5M8 12h5M8 16h3',
  microfono: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4',
  edificio: 'M5 21V4h10v17M15 9h4v12M3 21h18M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1',
  pannello: 'M4 4h16v16H4ZM9 4v16',
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  scarica: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  occhio:
    'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  cestino: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  annulla: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  pausa: 'M9 6v12M15 6v12',
  riparti: 'M8 5.5v13L18.5 12 8 5.5Z',
  telefono:
    'M6.6 3h2.6l1.4 4.2-2 1.4a12 12 0 0 0 6.8 6.8l1.4-2 4.2 1.4v2.6A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z',
}

/* Il segno di Google: e' l'unico a quattro colori, e va lasciato cosi'. Le
   linee guida di Google chiedono il logo intero sul bottone di accesso. */
function Google({ size }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.32 2.98-7.35Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.5c-.9.6-2.04.95-3.38.95-2.6 0-4.8-1.75-5.59-4.1H3.07v2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 13.93A6 6 0 0 1 6.1 12c0-.67.11-1.32.31-1.93V7.49H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.51l3.34-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.88C16.96 2.99 14.7 2 12 2a10 10 0 0 0-8.93 5.49l3.34 2.58C7.2 7.73 9.4 5.98 12 5.98Z"
      />
    </svg>
  )
}

export default function Icona({ nome, size = 20, className = '', style }) {
  if (nome === 'google') return <Google size={size} />

  const social = SOCIALS.find((voce) => voce.id === nome)
  if (social?.icon) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={className}
        style={style}
        aria-hidden="true"
        focusable="false"
      >
        <path d={social.icon} fill="currentColor" fillRule="evenodd" />
      </svg>
    )
  }

  const d = TRATTI[nome]
  if (!d) return null

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  )
}
