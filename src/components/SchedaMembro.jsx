import { Link } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import Icona from './Icona.jsx'
import { etichettaRuolo } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { memberName, memberPath } from '../lib/members.jsx'

import s from './SchedaMembro.module.css'

/**
 * La scheda di una persona, come "Scheda membro" in Figma: la foto quadrata,
 * il nome, la citta', il ruolo se organizza, due righe di presentazione.
 * Tutta la scheda e' un link al profilo.
 *
 * La usano la vetrina e la fila sulla home: una scheda sola, cosi' le due non
 * possono smettere di somigliarsi.
 *
 * NIENTE LINK SOCIAL QUI. Stavano sulla tessera, e la rendevano un groviglio
 * di bersagli piccoli dentro un bersaglio grande. Ora la scheda porta al
 * profilo, e i contatti stanno li', in "Dove trovarmi".
 *
 * @param {object}  persona il profilo.
 * @param {boolean} riga    sul telefono diventa una riga (bollino, testo,
 *   freccia) invece di una scheda: per gli elenchi lunghi, che a righe si
 *   scorrono piu' in fretta. Dal tablet in su torna scheda.
 * @param {boolean} tuo     e' il profilo di chi sta guardando.
 * @param {string}  a       dove porta, se non alla pagina del profilo per
 *   nome. Serve all'anteprima della candidatura: un profilo in attesa non e'
 *   nell'elenco pubblico, e il suo indirizzo per nome non si risolverebbe.
 */
export default function SchedaMembro({ persona, riga = false, tuo = false, a = null }) {
  const { t } = useI18n()
  const nome = memberName(persona, t('vetrina.nomeRipiego'))
  const ruolo = tuo ? t('vetrina.tuoProfilo') : etichettaRuolo(persona, t)
  const dove = String(persona.location ?? '').trim()
  const bio = String(persona.bio ?? '').trim()

  return (
    <Link className={`${s.scheda} ${riga ? s.riga : ''}`.trim()} to={a ?? memberPath(persona)}>
      <span className={s.foto}>
        <Avatar src={persona.photoURL} name={nome} fill />
      </span>

      <span className={s.testo}>
        <span className={s.intestazione}>
          <h3 className={s.nome}>{nome}</h3>
          {ruolo && (
            <span className={`${s.etichetta} ${tuo ? s.etichettaTua : ''}`.trim()}>{ruolo}</span>
          )}
        </span>
        {dove && <span className={s.dove}>{dove}</span>}
        {bio && <span className={s.bio}>{bio}</span>}
      </span>

      {riga && <Icona nome="freccia-dx" size={18} className={s.freccia} />}
    </Link>
  )
}
