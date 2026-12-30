import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import Icona from './Icona.jsx'
import SchedaProgetto, { SchedaTua } from './SchedaProgetto.jsx'
import { PROGETTI, PROGETTI_IN_HOME } from '../config/cantiere.js'
import { useI18n } from '../lib/i18n.jsx'
import { useProfili, useVicino } from '../lib/letture.js'

import s from './Cantiere.module.css'

const IN_HOME = PROGETTI.slice(0, PROGETTI_IN_HOME)
const PERSONE = [...new Set(IN_HOME.flatMap((p) => p.chi))]

/**
 * "Il Cantiere" nella home: cinque progetti veri e il posto per il sesto.
 *
 * Viene subito dopo l'apertura perche' risponde alla domanda che l'apertura
 * lascia: "costruiscono qualcosa", cosa? Tutti gli altri stanno in /cantiere.
 */
export default function Cantiere() {
  const { t } = useI18n()
  const [ref, vicino] = useVicino()
  const profili = useProfili(PERSONE, vicino)

  const progetti = useMemo(() => {
    /* Finche' non e' arrivato niente si vedono i progetti senza le persone. */
    if (profili.size === 0) return IN_HOME.map((p) => ({ ...p, persone: null }))
    return IN_HOME.map((p) => ({
      ...p,
      persone: p.chi.map((uid) => profili.get(uid)).filter(Boolean),
      /* Null vuol dire "questo profilo non c'e' piu'". Chi non si e' riusciti
         a leggere non e' uscito, e il suo progetto resta. */
      usciti: p.chi.every((uid) => profili.get(uid) === null),
    })).filter((p) => !p.usciti)
  }, [profili])

  return (
    <section className={`${s.sezione} container`} aria-labelledby="cantiere-titolo" ref={ref}>
      <div className={s.testata}>
        <div>
          <h2 className={s.titolo} id="cantiere-titolo">
            {t('cantiere.titolo')}
          </h2>
          <p className={s.lead}>{t('cantiere.lead')}</p>
        </div>
        <Link className={s.tuttiSopra} to="/cantiere">
          {t('cantiere.tutti', { n: PROGETTI.length })}
          <Icona nome="freccia-dx" size={18} />
        </Link>
      </div>

      <ul className={s.griglia}>
        {progetti.map((progetto) => (
          <li key={progetto.id}>
            <SchedaProgetto progetto={progetto} />
          </li>
        ))}
        <li>
          <SchedaTua />
        </li>
      </ul>

      <Link className={s.tuttiSotto} to="/cantiere">
        {t('cantiere.tutti', { n: PROGETTI.length })}
      </Link>
    </section>
  )
}
