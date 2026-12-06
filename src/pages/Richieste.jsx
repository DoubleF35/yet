import { Link } from 'react-router-dom'

import Icona from '../components/Icona.jsx'
import PendingRequests from '../components/PendingRequests.jsx'
import TestataPannello from '../components/TestataPannello.jsx'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './Richieste.module.css'

/**
 * SOLO LE RICHIESTE DI ISCRIZIONE.
 *
 * Nasce da una cosa detta da Greta, che il sito vecchio lo aveva fatto lei:
 * del pannello di prima si trovava bene perche' faceva una cosa sola. Qui
 * /admin fa cinque cose (notizie, incontri, sponsor, profili, richieste) ed e'
 * una pagina lunghissima in cui le richieste sono un pezzo in mezzo.
 *
 * Quindi: stesso componente, stessi dati, stessi permessi, ma da solo.
 * Non e' una copia del pannello, e' lo stesso componente montato su un
 * indirizzo suo. Se un domani cambia come si approva qualcuno, cambia in un
 * posto solo e tutte e due le pagine lo seguono.
 *
 * SULLE MAIL. Adesso una mail arriva: quando qualcuno si candida ne partono
 * due, una a info e una a chi si e' iscritto. A mandarle non e' il sito ma uno
 * script su Google Apps Script (scripts/posta.gs), perche' una chiave di posta
 * messa qui dentro la leggerebbe chiunque apra il codice. Dentro quella mail
 * c'e' solo il nome e l'indirizzo: le risposte restano qui, dietro l'accesso,
 * perche' una casella di posta e' il posto sbagliato per una data di nascita.
 */
export default function Richieste() {
  const { t } = useI18n()

  return (
    <div className={s.pagina}>
      <nav className={s.navigazione} aria-label={t('schedaCandidatura.navigazione')}>
        <Link className={s.indietro} to="/admin/candidature">
          <Icona nome="freccia-sx" size={18} />
          {t('pannello.voci.candidature')}
        </Link>
      </nav>

      <TestataPannello titolo={t('richiestePagina.titolo')} lead={t('richiestePagina.intro')} />

      {/* Niente mail automatiche senza un server: detto qui e non nascosto nel
          README, perche' chi apre questa pagina e' esattamente la persona che
          si sta chiedendo perche' non gli e' arrivato niente. */}
      <p className={s.nota}>{t('richiestePagina.nota')}</p>

      {isFirebaseConfigured ? (
        <PendingRequests />
      ) : (
        <p className={s.nota}>{t('richiestePagina.spento')}</p>
      )}
    </div>
  )
}
