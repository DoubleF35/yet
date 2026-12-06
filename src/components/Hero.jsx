import { Link } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { memberName } from '../lib/members.jsx'

import s from './Hero.module.css'

/**
 * L'apertura della home, come la tavola "Home" in Figma.
 *
 * La frase, due righe su chi puo' entrare, i due bottoni. A destra, dal
 * computer, l'Italia a puntini con una luce dove c'e' qualcuno di YET, e
 * sotto il contatore: qualche faccia vera e quante persone ci sono.
 *
 * NIENTE FOTO SOTTO IL TITOLO. Prima l'apertura era una fotografia a tutto
 * schermo con un velo scuro sopra, e il titolo bianco. Ora le fotografie
 * stanno subito sotto, intere e senza velo: si vedono le facce, e il titolo
 * si legge su un foglio pulito invece che sopra un'immagine scurita apposta.
 *
 * LA MAPPA riempie il vuoto accanto al titolo con una cosa vera: da dove
 * viene la gente. Non e' un'illustrazione, ogni luce porta alla vetrina di
 * quella citta'. La legge e la disegna la pagina (vedi Home.jsx), che la
 * passa qui gia' pronta o non la passa affatto: sul telefono sotto il titolo
 * non c'e' posto, e se la lettura fallisce resta il contatore da solo.
 *
 * IL CONTATORE compare solo quando il numero e' arrivato: "0 persone" sulla
 * home di un club sarebbe una frase falsa. Le facce compaiono quando ci sono
 * i profili; prima resta il numero da solo.
 *
 * @param {number|null}     membri quante persone ci sono, o null se non si sa.
 * @param {object[]}        volti  qualche profilo con la foto, per il contatore.
 * @param {React.ReactNode} mappa  la mappa da mettere accanto al titolo, o null.
 */
export default function Hero({ membri = null, volti = [], mappa = null }) {
  const { t } = useI18n()

  const mostrati = volti.slice(0, 4)
  const altri = membri ? Math.max(0, membri - mostrati.length) : 0

  return (
    <section className={s.apertura} aria-labelledby="home-titolo">
      <div className={`container ${s.griglia}`}>
        <h1 className={s.titolo} id="home-titolo">
          {t('home.titolo')}
        </h1>

        <div className={s.testo}>
          <p className={s.lead}>{t('home.lead')}</p>
          <div className={s.azioni}>
            <Link className={s.primario} to="/join">
              {t('hero.entra')}
            </Link>
            <Link className={s.secondario} to="/eventi">
              {t('hero.eventi')}
            </Link>
          </div>
        </div>

        {(mappa || membri > 0) && (
          <div className={`${s.lato} ${mappa ? s.conMappa : ''}`.trim()}>
            {mappa}

            {membri > 0 && (
              <Link className={s.contatore} to="/vetrina">
                {mostrati.length > 0 && (
                  /* Le facce sono un di piu' per chi vede: il numero scritto
                     accanto dice gia' tutto. */
                  <span className={s.volti} aria-hidden="true">
                    {mostrati.map((persona) => (
                      <Avatar
                        key={persona.uid}
                        src={persona.photoURL}
                        name={memberName(persona)}
                        size={48}
                        className={s.volto}
                      />
                    ))}
                    {altri > 0 && <span className={s.altri}>+{altri}</span>}
                  </span>
                )}
                <span className={s.contatoreTesto}>
                  {membri} {t(membri === 1 ? 'home.contatorePersona' : 'home.contatorePersone')}
                </span>
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
