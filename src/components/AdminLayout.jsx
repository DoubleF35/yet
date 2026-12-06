import { Link, NavLink, Outlet } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import CookieBanner from './CookieBanner.jsx'
import Icona from './Icona.jsx'
import Layout from './Layout.jsx'
import RequireAdmin from './RequireAdmin.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { LOGO, LOGO_H, LOGO_W } from '../lib/marchio.js'

import s from './AdminLayout.module.css'

/* =========================================================================
   Il guscio del pannello, come "Admin/Barra laterale" nel file Figma.

   Il pannello non e' una pagina del sito con un menu in piu': e' uno
   strumento, e si comporta come tale. Niente barra del sito e niente piede,
   una colonna a sinistra con le sezioni e il contenuto a destra. Ogni
   sezione ha il suo indirizzo, cosi' si manda a un altro admin e si
   ricarica senza perdere il punto.

   Sul telefono la colonna diventa una testata con le sezioni in fila, da
   scorrere col dito.

   CHI NON E' ADMIN non vede niente di tutto questo: vede il cancello di
   sempre, dentro il guscio del sito, con la sua barra per tornare indietro.
   La protezione vera resta nelle regole del database, come sempre.
   ========================================================================= */

/* Le sezioni, nell'ordine della barra. Le parole stanno nel catalogo
   (pannello.voci). Le richieste senza candidatura non hanno una voce: ci si
   arriva dall'elenco delle candidature, perche' sono un'eccezione. */
const VOCI = [
  { a: '/admin/candidature', chiave: 'candidature', icona: 'posta-in-arrivo' },
  { a: '/admin/notizie', chiave: 'notizie', icona: 'notizie' },
  { a: '/admin/eventi', chiave: 'eventi', icona: 'foto' },
  { a: '/admin/ospiti', chiave: 'ospiti', icona: 'microfono' },
  { a: '/admin/partner', chiave: 'partner', icona: 'edificio' },
  { a: '/admin/membri', chiave: 'membri', icona: 'persone' },
]

export default function AdminLayout() {
  const { user, loading, isAdmin } = useAuth()

  /* Il cancello sta nel guscio del sito: chi arriva qui senza i permessi
     deve avere la barra di sempre per tornare da dove veniva. */
  if (loading || !user || !isAdmin) {
    return (
      <Layout>
        <RequireAdmin />
      </Layout>
    )
  }

  return <Guscio user={user} />
}

function Guscio({ user }) {
  const { t } = useI18n()
  const { profile, signOutUser } = useAuth()
  const nome = profile?.displayName || user.displayName || user.email || ''
  const foto = profile?.photoURL || user.photoURL || ''

  return (
    <div className={s.guscio}>
      <a className="skip-link" href="#main">
        {t('nav.vaiAlContenuto')}
      </a>

      <header className={s.barra}>
        <div className={s.testa}>
          <Link className={s.marchio} to="/admin/candidature">
            <img className={s.logo} src={LOGO} alt="YET" width={LOGO_W} height={LOGO_H} />
            <span className={s.nomePannello}>{t('pannello.nome')}</span>
          </Link>

          {/* Sul telefono l'uscita e il ritorno al sito stanno qui in alto,
              come icone: in fondo alla colonna non c'e' una colonna. */}
          <div className={s.testaAzioni}>
            <Link className={s.iconaBottone} to="/home" aria-label={t('pannello.vaiAlSito')}>
              <Icona nome="freccia-esterna" size={20} />
            </Link>
            <button
              type="button"
              className={s.iconaBottone}
              onClick={() => signOutUser()}
              aria-label={t('nav.esci')}
            >
              <Icona nome="esci" size={20} />
            </button>
          </div>
        </div>

        <nav className={s.sezioni} aria-label={t('pannello.sezioni')}>
          <ul className={s.voci}>
            {VOCI.map((v) => (
              <li key={v.chiave}>
                <NavLink className={s.voce} to={v.a}>
                  <Icona nome={v.icona} size={20} />
                  <span>{t(`pannello.voci.${v.chiave}`)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.piede}>
          <Link className={s.voce} to="/home">
            <Icona nome="freccia-esterna" size={20} />
            <span>{t('pannello.vaiAlSito')}</span>
          </Link>
          <div className={s.utente}>
            <Avatar src={foto} name={nome} size={32} />
            <span className={s.utenteNome}>{nome}</span>
            {/* L'uscita resta a portata di mano: e' un pannello con i dati
                di altre persone, aperto spesso su un computer non suo. */}
            <button
              type="button"
              className={s.iconaBottone}
              onClick={() => signOutUser()}
              aria-label={t('nav.esci')}
              title={t('nav.esci')}
            >
              <Icona nome="esci" size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* tabIndex={-1}: lo skip-link deve poterci spostare il fuoco. */}
      <main id="main" className={s.contenuto} tabIndex={-1}>
        <Outlet />
      </main>

      <CookieBanner />
    </div>
  )
}
