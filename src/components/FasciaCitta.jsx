import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import MappaItalia, { useLuoghi } from './MappaItalia.jsx'
import { conChiStaSoloSullaMappa } from '../config/gruppo.js'
import { volumiFatti } from '../config/volumi.js'
import { cittaInLingua, tutteLeCitta } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { useMembri, useVicino } from '../lib/letture.js'
import { useLargo } from '../lib/largo.js'
import { eUnaRegione } from '../lib/mappa.js'
import { normalizza } from '../lib/slug.js'

import s from './FasciaCitta.module.css'

/* Un elenco vuoto che resta lo stesso fra un disegno e l'altro. */
const NESSUNO = []

/* Dove c'e' gia' stata una serata: quei nomi sono accesi, gli altri no. */
const VISITATE = new Set(volumiFatti().map((v) => normalizza(v.citta)))

/**
 * La fascia scura della home: da dove viene la gente di YET.
 *
 * Tutte le citta', scritte grandi, e ognuna porta alla sua pagina. Accanto,
 * dal computer in su, la mappa: passando su un nome si accende il suo punto.
 * Sul telefono la mappa non si scarica, i nomi bastano.
 *
 * Si legge quando sta per entrare nello schermo. Se la lettura non riesce la
 * fascia non c'e': vuota direbbe che non c'e' nessuno.
 *
 * @param {number|null} persone quante persone ci sono in tutto, anche senza un
 *   profilo. Null finche' non si sa.
 */
export default function FasciaCitta({ persone = null }) {
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const largo = useLargo()
  const [ref, vicina] = useVicino()
  const { membri, errore } = useMembri(vicina)
  const [sopra, setSopra] = useState(null)

  /* Chi sta sulla mappa senza un profilo conta anche qui: Pescara c'e'. */
  const tutti = useMemo(() => (membri ? conChiStaSoloSullaMappa(membri) : NESSUNO), [membri])
  const citta = useMemo(() => tutteLeCitta(tutti), [tutti])
  const quante = citta.filter((c) => !eUnaRegione(c.chiave)).length

  const letti = membri !== null
  const lette = useLuoghi(tutti, letti, citta, largo && letti)
  const luoghi = useMemo(
    () =>
      lette && {
        ...lette,
        punti: lette.punti.map((p) => ({ ...p, etichetta: cittaInLingua(p.etichetta, lang) })),
      },
    [lette, lang],
  )

  if (errore) return null

  return (
    <section className={s.fascia} id="citta" aria-labelledby="citta-titolo" ref={ref}>
      <div className={`${s.dentro} container`}>
        <div className={s.testi}>
          <h2 className={s.titolo} id="citta-titolo">
            {letti && persone > 0
              ? t('citta.fasciaTitolo', { persone, n: quante })
              : t('citta.fasciaSenza')}
          </h2>
          <p className={s.lead}>{t('citta.fasciaTesto')}</p>

          <ul className={s.nomi} onPointerLeave={() => setSopra(null)}>
            {citta.map((c) => (
              <li key={c.chiave}>
                <Link
                  className={`${s.nome} ${VISITATE.has(c.chiave) ? s.visitata : ''}`.trim()}
                  to={`/citta/${c.chiave}`}
                  onPointerEnter={() => setSopra(c.chiave)}
                  onFocus={() => setSopra(c.chiave)}
                  onBlur={() => setSopra(null)}
                >
                  {cittaInLingua(c.etichetta, lang)}
                  <span className={s.conto} aria-hidden="true">
                    {c.conteggio}
                  </span>
                  <span className="sr-only">
                    , {t(c.conteggio === 1 ? 'mappa.personaUna' : 'mappa.personeTante', { n: c.conteggio })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className={s.sotto}>
            <span>{t('citta.fasciaLegenda')}</span>{' '}
            <span>
              {t('citta.nonCe')}{' '}
              <Link className={s.portala} to="/contatti">
                {t('citta.nonCeAzione')}
              </Link>
            </span>
          </p>
        </div>

        {largo && (
          <div className={s.mappa}>
            <MappaItalia
              luoghi={luoghi}
              cittaScelta={null}
              onScegli={(chiave) => chiave && navigate(`/citta/${chiave}`)}
              legenda={false}
              invito={t('citta.apri')}
              evidenza={sopra}
            />
          </div>
        )}
      </div>
    </section>
  )
}
