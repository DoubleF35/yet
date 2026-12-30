import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import Icona from './Icona.jsx'
import LangSwitch from './LangSwitch.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { PROVA } from '../lib/base.js'
import { LOGO } from '../lib/marchio.js'

import s from './Navbar.module.css'

/* Le cinque pagine della barra. La home e' il logo, la
   candidatura e' il bottone coral, Brand e le informative stanno nel fondo
   pagina: in alto resta solo quello che si cerca davvero.

   Le voci portano la CHIAVE e non l'etichetta: la risolve t() al momento del
   render, cosi' cambiando lingua la barra si riscrive da sola. */
const LINKS = [
  { to: '/vetrina', chiave: 'nav.vetrina' },
  { to: '/cantiere', chiave: 'nav.cantiere' },
  { to: '/eventi', chiave: 'nav.eventi' },
  { to: '/partner', chiave: 'nav.sponsor' },
  { to: '/contatti', chiave: 'nav.contatti' },
]

/* La soglia fra barra intera e panino. La stessa della media query in fondo
   a Navbar.module.css: se cambia una, cambia l'altra. */
const DESKTOP = '(min-width: 60rem)'

export default function Navbar() {
  const { user, profile, profileLoading, loading, isAdmin, signIn, signOutUser } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { t } = useI18n()

  const [menuOpen, setMenuOpen] = useState(false) // il panino, sul telefono
  const [userOpen, setUserOpen] = useState(false) // il menu dell'utente
  const [signingIn, setSigningIn] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const menuId = useId()
  const userMenuId = useId()

  const userButtonRef = useRef(null)
  const userMenuRef = useRef(null)
  const headerRef = useRef(null)

  const displayName =
    profile?.displayName || user?.displayName || user?.email || t('nav.ilTuoProfilo')

  /* Il bottone coral serve a chi non e' ancora dentro: chi non ha fatto
     l'accesso e chi l'ha fatto ma non ha ancora mandato la candidatura. Per
     un membro sarebbe un invito a fare una cosa gia' fatta. Mentre il profilo
     arriva resta dov'e', per non far saltare la barra. */
  const mostraEntra = !user || profileLoading || !profile

  /* Il filo sotto la barra compare appena la pagina scorre: in cima la barra
     e il foglio sono la stessa cosa, sotto serve un bordo che li separi. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    /* passive: il browser non aspetta il gestore per scorrere. */
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Cambio pagina: si chiude tutto. Senza, si tocca un link dal panino e il
     pannello resta aperto sopra la pagina nuova. */
  useEffect(() => {
    setMenuOpen(false)
    setUserOpen(false)
  }, [pathname])

  /* Il pannello copre lo schermo: la pagina sotto non deve scorrere. Il
     ripristino nel cleanup e' la meta' che si dimentica, e che lascia il sito
     bloccato se il componente si smonta col menu aperto. */
  useEffect(() => {
    if (!menuOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  /* Il pannello esiste solo sotto la soglia. Girando il telefono in
     orizzontale lo STATO resterebbe aperto, con il blocco dello scroll, e
     senza niente da chiudere. */
  useEffect(() => {
    if (!menuOpen) return undefined
    const desktop = window.matchMedia(DESKTOP)
    if (desktop.matches) {
      setMenuOpen(false)
      return undefined
    }
    const onChange = (event) => {
      if (event.matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [menuOpen])

  /* Esc chiude quello che e' aperto e restituisce il focus a chi l'ha
     aperto: senza, chi usa la tastiera ripartirebbe dall'inizio. */
  useEffect(() => {
    if (!menuOpen && !userOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      if (userOpen) {
        setUserOpen(false)
        userButtonRef.current?.focus()
      } else if (menuOpen) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, userOpen])

  /* Click fuori. `pointerdown` e non `click`: arriva prima dell'evento di
     React, cosi' il menu non si riapre da solo quando si clicca di nuovo sul
     bottone che l'ha aperto. */
  useEffect(() => {
    if (!userOpen && !menuOpen) return undefined
    const onPointerDown = (event) => {
      if (
        userOpen &&
        !userMenuRef.current?.contains(event.target) &&
        !userButtonRef.current?.contains(event.target)
      ) {
        setUserOpen(false)
      }
      if (menuOpen && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [userOpen, menuOpen])

  /* I due pannelli si escludono a vicenda: aperti insieme, quello del
     panino copriva il menu dell'utente. */
  const toggleMenu = useCallback(() => {
    setUserOpen(false)
    setMenuOpen((open) => !open)
  }, [])

  const toggleUser = useCallback(() => {
    setMenuOpen(false)
    setUserOpen((open) => !open)
  }, [])

  const handleSignIn = useCallback(async () => {
    setSigningIn(true)
    try {
      /* Se l'accesso non riesce si va su /join, che l'errore lo spiega.
         Chiudere la finestra di Google invece e' una decisione, non un
         guasto: chi ha appena annullato resta dov'e'. */
      const { ok, code } = await signIn()
      const annullato =
        code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
      if (!ok && !annullato) navigate('/join')
    } finally {
      setSigningIn(false)
    }
  }, [signIn, navigate])

  const handleSignOut = useCallback(async () => {
    setUserOpen(false)
    setMenuOpen(false)
    await signOutUser()
  }, [signOutUser])

  const linkClass = ({ isActive }) => `${s.link} ${isActive ? s.linkActive : ''}`.trim()
  const panelLinkClass = ({ isActive }) =>
    `${s.panelLink} ${isActive ? s.panelLinkActive : ''}`.trim()

  return (
    <header className={`${s.header} ${scrolled ? s.scrolled : ''}`.trim()} ref={headerRef}>
      <nav className={s.bar} aria-label={t('nav.principale')}>
        <Link to="/home" className={s.brand} aria-label={t('nav.vaiAllaHome')}>
          <img className={s.logo} src={LOGO} alt="YET" width="486" height="291" />
        </Link>
        {PROVA && <span className={s.prova}>{t('versione.etichetta')}</span>}

        <ul className={s.links}>
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} className={linkClass}>
                {t(link.chiave)}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={s.right}>
          <span className={s.soloDesktop}>
            <LangSwitch compatta />
          </span>

          {loading ? (
            /* Un segnaposto della stessa misura: senza, la barra si
               allarga di colpo quando Firebase risponde. */
            <span className={`${s.authPlaceholder} ${s.soloDesktop}`} aria-hidden="true" />
          ) : user ? (
            <div className={`${s.user} ${s.soloDesktop}`}>
              <button
                type="button"
                ref={userButtonRef}
                className={s.userButton}
                onClick={toggleUser}
                aria-expanded={userOpen}
                aria-haspopup="menu"
                aria-controls={userMenuId}
                aria-label={t('nav.menuUtente', { nome: displayName })}
              >
                <Avatar src={profile?.photoURL || user.photoURL} name={displayName} size={36} />
                <Icona nome="giu" size={16} />
              </button>

              {userOpen && (
                <div className={s.userMenu} id={userMenuId} role="menu" ref={userMenuRef}>
                  <p className={s.userName} role="presentation">
                    {displayName}
                  </p>
                  <Link
                    to="/join"
                    className={s.userItem}
                    role="menuitem"
                    onClick={() => setUserOpen(false)}
                  >
                    {t('nav.ilTuoProfilo')}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className={s.userItem}
                      role="menuitem"
                      onClick={() => setUserOpen(false)}
                    >
                      {t('nav.pannello')}
                    </Link>
                  )}
                  <button
                    type="button"
                    className={s.userItem}
                    role="menuitem"
                    onClick={handleSignOut}
                  >
                    {t('nav.esci')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className={`${s.signIn} ${s.soloDesktop}`}
              onClick={handleSignIn}
              disabled={signingIn}
            >
              {signingIn ? t('nav.attendi') : t('nav.accedi')}
            </button>
          )}

          {mostraEntra && (
            <Link to="/join" className={s.entra}>
              {t('nav.entra')}
            </Link>
          )}

          <button
            type="button"
            className={s.burger}
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? t('nav.chiudiMenu') : t('nav.apriMenu')}
          >
            <Icona nome={menuOpen ? 'chiudi' : 'menu'} size={24} />
          </button>
        </div>
      </nav>

      {/* Fuori dal <nav>, per non annidare due navigazioni con lo stesso
          ruolo. Montato solo quando serve: chiuso, i suoi link non si
          raggiungono col tab. */}
      {menuOpen && (
        <div className={s.panel} id={menuId}>
          <ul className={s.panelLinks}>
            <li>
              <NavLink to="/home" className={panelLinkClass}>
                {t('nav.home')}
              </NavLink>
            </li>
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={panelLinkClass}>
                  {t(link.chiave)}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className={s.panelAccount}>
            {loading ? null : user ? (
              <>
                <div className={s.panelUser}>
                  <Avatar src={profile?.photoURL || user.photoURL} name={displayName} size={40} />
                  <span className={s.panelUserName}>{displayName}</span>
                </div>
                <ul className={s.panelUserLinks}>
                  <li>
                    <Link to="/join" className={s.panelUserLink}>
                      {t('nav.ilTuoProfilo')}
                    </Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link to="/admin" className={s.panelUserLink}>
                        {t('nav.pannello')}
                      </Link>
                    </li>
                  )}
                  <li>
                    <button type="button" className={s.panelUserLink} onClick={handleSignOut}>
                      {t('nav.esci')}
                    </button>
                  </li>
                </ul>
              </>
            ) : (
              <button
                type="button"
                className={s.panelSignIn}
                onClick={handleSignIn}
                disabled={signingIn}
              >
                <Icona nome="google" size={18} />
                {signingIn ? t('nav.attendi') : t('nav.accediGoogle')}
              </button>
            )}
          </div>

          {/* In fondo e non in cima: chi apre il panino cerca una pagina,
              non la lingua. Con l'etichetta scritta, perche' "IT EN" da solo
              in mezzo a un elenco di pagine non si capisce cosa sia. */}
          <div className={s.panelLang}>
            <p className={s.panelLangLabel}>{t('lingua.etichetta')}</p>
            <LangSwitch />
          </div>
        </div>
      )}
    </header>
  )
}
