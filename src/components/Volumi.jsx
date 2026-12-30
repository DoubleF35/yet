import { Link } from 'react-router-dom'

import Icona from './Icona.jsx'
import SchedaVolume, { ProssimoVolume } from './SchedaVolume.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { inLettere, maiuscola } from '../lib/numeri.js'
import { contoDeiVolumi, useVolumi } from '../lib/volumi.js'

import s from './Volumi.module.css'

/* Due righe piene sul computer, quattro sul telefono: il prossimo e gli
   ultimi sette. Gli altri stanno in /eventi. */
const IN_HOME = 7

/**
 * "I Volumi" nella home: gli incontri di YET, numerati come una rivista.
 *
 * Risponde alla domanda di chi arriva da fuori (questi le cose le fanno
 * davvero?) con dei numeri che crescono, e il prossimo e' gia' in fila.
 */
export default function Volumi() {
  const { t } = useI18n()
  const { stato, fatti, prossimo } = useVolumi()
  const conto = contoDeiVolumi(fatti)

  return (
    <section className={`${s.sezione} container`} aria-labelledby="volumi-titolo">
      <div className={s.testata}>
        <div>
          <h2 className={s.titolo} id="volumi-titolo">
            {t('volumi.titolo')}
          </h2>
          <p className={s.lead}>
            {conto.serate > 1
              ? t('volumi.conto', {
                  n: maiuscola(inLettere(conto.serate, t)),
                  mesi: inLettere(conto.mesi, t),
                  citta: inLettere(conto.citta, t),
                })
              : t('volumi.contoUna')}{' '}
            {t('volumi.regola')}
          </p>
        </div>
        <Link className={s.tuttiSopra} to="/eventi">
          {t('volumi.tutti')}
          <Icona nome="freccia-dx" size={18} />
        </Link>
      </div>

      <ul className={s.griglia}>
        <li>
          <ProssimoVolume volume={prossimo} saputo={stato === 'pronto'} />
        </li>
        {fatti.slice(0, IN_HOME).map((volume) => (
          <li key={volume.chiave}>
            <SchedaVolume volume={volume} />
          </li>
        ))}
      </ul>

      <Link className={s.tuttiSotto} to="/eventi">
        {t('volumi.tutti')}
      </Link>
    </section>
  )
}
