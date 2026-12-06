import GalleriaAdmin from '../components/GalleriaAdmin.jsx'
import MeetupAdmin from '../components/MeetupAdmin.jsx'
import MembriAdmin from '../components/MembriAdmin.jsx'
import OspitiAdmin from '../components/OspitiAdmin.jsx'
import SponsorAdmin from '../components/SponsorAdmin.jsx'
import TestataPannello from '../components/TestataPannello.jsx'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './Pannello.module.css'

/* =========================================================================
   Le pagine del pannello che sono solo una cornice intorno a un componente
   che esisteva gia'. Prima stavano tutte una sotto l'altra in /admin, una
   pagina lunghissima da scorrere per arrivare al pezzo che serviva; adesso
   ognuna ha il suo indirizzo e la sua voce nella barra.

   Le candidature, le notizie e le richieste hanno pagine loro, piu' grandi:
   Candidature.jsx, Admin.jsx e Richieste.jsx.
   ========================================================================= */

/** Senza Firebase da qui non si legge e non si scrive niente: lo diciamo. */
function Spento() {
  const { t } = useI18n()
  return <p className={s.spento}>{t('pannello.spento')}</p>
}

/** Gli incontri in arrivo e le foto di quelli gia' fatti: la stessa cosa,
    prima e dopo. */
export function PannelloEventi() {
  const { t } = useI18n()

  return (
    <>
      <TestataPannello titolo={t('pannello.voci.eventi')} lead={t('pannello.eventiLead')} />
      {isFirebaseConfigured ? (
        <div className={s.sezioni}>
          <MeetupAdmin />
          <GalleriaAdmin />
        </div>
      ) : (
        <Spento />
      )}
    </>
  )
}

export function PannelloOspiti() {
  return isFirebaseConfigured ? <OspitiAdmin pagina /> : <Spento />
}

export function PannelloPartner() {
  return isFirebaseConfigured ? <SponsorAdmin pagina /> : <Spento />
}

export function PannelloMembri() {
  return isFirebaseConfigured ? <MembriAdmin pagina /> : <Spento />
}
