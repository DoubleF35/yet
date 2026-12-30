import { Link } from 'react-router-dom'

import Icona from './Icona.jsx'
import { CONTACT_EMAIL } from '../config/socials.js'
import { PROVA, SITO_VERO } from '../lib/base.js'
import { useI18n } from '../lib/i18n.jsx'
import { LOGO_SU_FOTO } from '../lib/marchio.js'
import { useSocials } from '../lib/socials.jsx'

import s from './Footer.module.css'

/* Le pagine, con la chiave dell'etichetta. Le stesse della barra in alto
   piu' la candidatura: chi arriva in fondo alla pagina ha finito di leggere,
   ed e' il momento giusto per chiedergli di entrare. */
const PAGINE = [
  { to: '/vetrina', chiave: 'nav.vetrina' },
  { to: '/cantiere', chiave: 'nav.cantiere' },
  { to: '/eventi', chiave: 'nav.eventi' },
  { to: '/partner', chiave: 'nav.sponsor' },
  { to: '/contatti', chiave: 'nav.contatti' },
  { to: '/join', chiave: 'nav.entra' },
]

/* Privacy e cookie stanno qui e non fra le pagine principali: e' il posto
   dove la gente le cerca, e devono essere raggiungibili da OGNI pagina. */
const INFORMATIVE = [
  { to: '/privacy', chiave: 'footer.privacy' },
  { to: '/cookie', chiave: 'footer.cookie' },
  { to: '/brand', chiave: 'nav.brand' },
]

export default function Footer() {
  const { t } = useI18n()
  const socials = useSocials()
  const anno = new Date().getFullYear()

  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.sopra}>
          <div className={s.marchio}>
            <Link to="/home" className={s.brand} aria-label={t('nav.vaiAllaHome')}>
              {/* Il fondo e' scuro: serve il logo chiaro, lo stesso che sta
                  sopra le fotografie. */}
              <img className={s.logo} src={LOGO_SU_FOTO} alt="YET" width="486" height="291" />
            </Link>
            <p className={s.tagline}>{t('community.tagline')}</p>
            <p className={s.descrizione}>{t('footer.descrizione')}</p>
          </div>

          <div className={s.colonne}>
            <nav className={s.colonna} aria-label={t('footer.pagineDelSito')}>
              <h2 className={s.titolo}>{t('footer.ilSito')}</h2>
              <ul className={s.voci}>
                {PAGINE.map((pagina) => (
                  <li key={pagina.to}>
                    <Link className={s.voce} to={pagina.to}>
                      {t(pagina.chiave)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className={s.colonna} aria-label={t('footer.canaliSocial')}>
              <h2 className={s.titolo}>{t('footer.canali')}</h2>
              <ul className={s.voci}>
                {socials.map((canale) => {
                  const posta = canale.href.startsWith('mailto:')
                  return (
                    <li key={canale.id}>
                      <a
                        className={s.voce}
                        href={canale.href}
                        {...(posta ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      >
                        <Icona nome={canale.id} size={18} className={s.icona} />
                        {posta ? (
                          <>
                            {/* L'indirizzo intero sul computer; sul telefono
                                la colonna e' larga 80px e basta la parola. */}
                            <span className={s.soloLargo}>{CONTACT_EMAIL}</span>
                            <span className={s.soloStretto}>{t('footer.email')}</span>
                          </>
                        ) : (
                          canale.label
                        )}
                        {!posta && <span className="sr-only">{t('footer.nuovaScheda')}</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <nav className={s.colonna} aria-label={t('footer.informative')}>
              <h2 className={s.titolo}>{t('footer.informative')}</h2>
              <ul className={s.voci}>
                {INFORMATIVE.map((pagina) => (
                  <li key={pagina.to}>
                    <Link className={s.voce} to={pagina.to}>
                      {t(pagina.chiave)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        {PROVA && (
          <p className={s.prova}>
            {t('versione.riga')} <a href={SITO_VERO}>{t('versione.vero')}</a>.
          </p>
        )}

        <div className={s.sotto}>
          <p>{t('footer.copyright', { anno })}</p>
          <p className={s.soloLargo}>{t('footer.nati')}</p>
        </div>
      </div>
    </footer>
  )
}
