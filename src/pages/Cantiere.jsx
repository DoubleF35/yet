import { useEffect, useMemo, useState } from 'react'

import Icona from '../components/Icona.jsx'
import { SchedaTua, VoceProgetto } from '../components/SchedaProgetto.jsx'
import Yet from '../components/Yet.jsx'
import { nellaLingua, progettiConPersone } from '../config/cantiere.js'
import { cittaInLingua, luoghiScritti } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { useMembri } from '../lib/letture.js'

import s from './Cantiere.module.css'

/**
 * Il Cantiere: tutti i progetti, in una fila sola.
 *
 * NIENTE CLASSIFICA e niente categorie. L'ordine e' quello del file
 * (config/cantiere.js) e non e' un punteggio: chi ha vinto qualcosa sta
 * accanto a chi ha cominciato ieri.
 *
 * SI CERCA, invece di filtrare. "libri", "drone", "Bologna", un nome: vale
 * tutto quello che sta scritto sulla scheda, nelle due lingue. Se non salta
 * fuori niente la pagina non si scusa: non lo costruisce nessuno, ancora, e
 * accanto c'e' il posto per chi vuole cominciare.
 *
 * I progetti stanno nel codice e si leggono subito. I nomi arrivano con
 * l'elenco dei membri, le facce quando la scheda sta per entrare nello
 * schermo. Se Firestore non risponde restano i progetti.
 */
export default function Cantiere() {
  const { t } = useI18n()
  const { membri } = useMembri()
  const [cerca, setCerca] = useState('')

  useEffect(() => {
    const prima = document.title
    document.title = t('titoli.cantiere')
    return () => {
      document.title = prima
    }
  }, [t])

  const tutti = useMemo(
    () => progettiConPersone(membri).map((p) => ({ ...p, testo: testoDi(p) })),
    [membri],
  )
  const parole = semplice(cerca).split(/\s+/).filter(Boolean)
  const trovati = tutti.filter((p) => parole.every((parola) => p.testo.includes(parola)))
  const conto = t(trovati.length === 1 ? 'cantiere.unProgetto' : 'cantiere.tantiProgetti', {
    n: trovati.length,
  })

  return (
    <div className={`${s.pagina} container`}>
      <header>
        <h1 className={s.titolo}>{t('cantiere.titolo')}</h1>
        <p className={s.lead}>{t('cantiere.paginaLead', { n: tutti.length })}</p>
      </header>

      <div className={s.barra} role="search">
        <label className={s.cerca}>
          <span className="sr-only">{t('cantiere.cerca')}</span>
          <Icona nome="cerca" size={20} className={s.lente} />
          <input
            className={s.campo}
            type="search"
            value={cerca}
            placeholder={t('cantiere.cercaEsempio')}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(e) => setCerca(e.target.value)}
          />
        </label>
        <p className={s.conto} role="status">
          {conto}
        </p>
      </div>

      {trovati.length === 0 && (
        <div className={s.niente}>
          <Yet className={s.nienteTitolo}>{t('cantiere.niente')}</Yet>
          <p className={s.nienteTesto}>{t('cantiere.nienteTesto')}</p>
        </div>
      )}

      <ul className={s.griglia}>
        {trovati.map((progetto) => (
          <VoceProgetto progetto={progetto} titolo="h2" key={progetto.id} />
        ))}
        <li>
          <SchedaTua titolo="h2" />
        </li>
      </ul>
    </div>
  )
}

/* Tutto quello su cui si cerca, in una stringa sola. */
function testoDi(progetto) {
  const scritti = [progetto.nome, progetto.cosa, progetto.fatto].flatMap((testo) => [
    nellaLingua(testo, 'it'),
    nellaLingua(testo, 'en'),
  ])
  const persone = (progetto.persone ?? []).flatMap((p) => [
    p.displayName,
    ...luoghiScritti(p.location).flatMap((l) => [l.scritta, cittaInLingua(l.scritta, 'en')]),
  ])
  return semplice([...scritti, ...persone].join(' '))
}

/* Senza accenti e senza maiuscole, ma con gli spazi: "università" si trova
   scrivendo "universita". */
function semplice(testo) {
  return String(testo ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
