import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import Icona from './Icona.jsx'
import { etichettaRuolo } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { memberName, memberPath } from '../lib/members.jsx'

import s from './Persone.module.css'

/**
 * "Le persone di YET", sulla home: qualche faccia vera e il link alla vetrina.
 *
 * Sul computer sono quattro schede in fila. Sul telefono la stessa fila
 * scorre col dito e si ferma su ogni scheda, e i puntini sotto dicono a che
 * punto sei.
 *
 * NIENTE SCORRIMENTO AUTOMATICO. Prima la fila andava da sola: si finiva a
 * inseguirla con gli occhi invece di leggerla, ripartiva nel momento in cui
 * stavi per toccare una scheda, e per farla girare servivano duecento righe
 * di codice. Ferma, si legge.
 *
 * I PROFILI LI LEGGE LA HOME, una volta sola e insieme a quelli del contatore
 * in cima: qui arrivano gia' scelti. Una lettura in piu' costerebbe altre
 * fotografie, perche' le foto stanno dentro i documenti.
 *
 * SE NON C'E' NESSUNO, NON C'E' IL BLOCCO. Uno stato vuoto in mezzo alla home
 * farebbe sembrare il sito piu' vuoto di quanto e': il posto dove dire "non
 * ci sono profili" e' la vetrina, dove uno ci arriva cercandoli.
 *
 * @param {object[]}    persone i profili da mostrare.
 * @param {number|null} profili quanti profili ci sono in vetrina, per il link.
 *   Null finche' non si sa: il link resta, senza il numero.
 */
export default function Persone({ persone = [], profili = null }) {
  const { t } = useI18n()
  const pista = useRef(null)
  const [attiva, setAttiva] = useState(0)

  /* Quale scheda e' in vista, per il puntino acceso. Si misura sul DOM e non
     su un numero scritto qui, perche' la larghezza delle schede cambia con lo
     schermo. In fondo alla corsa vince l'ultima: l'ultima scheda non arriva
     mai al bordo sinistro, e senza questa regola il suo puntino non si
     accenderebbe mai. */
  const misura = useCallback(() => {
    const el = pista.current
    const prima = el?.firstElementChild
    if (!el || !prima) return
    const stacco = parseFloat(getComputedStyle(el).columnGap) || 0
    const passo = prima.getBoundingClientRect().width + stacco
    if (passo <= 0) return
    const ultima = el.children.length - 1
    const inFondo = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    const i = inFondo ? ultima : Math.round(el.scrollLeft / passo)
    setAttiva(Math.min(ultima, Math.max(0, i)))
  }, [])

  useEffect(() => {
    const el = pista.current
    if (!el) return undefined
    misura()
    el.addEventListener('scroll', misura, { passive: true })
    window.addEventListener('resize', misura)
    return () => {
      el.removeEventListener('scroll', misura)
      window.removeEventListener('resize', misura)
    }
  }, [misura, persone.length])

  if (persone.length === 0) return null

  const tutti = profili > 0 ? t('persone.tutti', { n: profili }) : t('persone.apriVetrina')

  return (
    <section className={`${s.sezione} container`} aria-labelledby="persone-titolo">
      <div className={s.testata}>
        <div>
          <h2 className={s.titolo} id="persone-titolo">
            {t('persone.titolo')}
          </h2>
          <p className={s.lead}>
            <span className={s.soloLargo}>{t('home.personeTesto')}</span>
            {persone.length > 1 && <span className={s.soloStretto}>{t('home.personeScorri')}</span>}
          </p>
        </div>
        <Link className={s.tutteSopra} to="/vetrina">
          {tutti}
          <Icona nome="freccia-dx" size={18} />
        </Link>
      </div>

      <ul className={s.pista} ref={pista} aria-label={t('persone.regione')}>
        {persone.map((persona) => (
          <li className={s.voce} key={persona.uid}>
            <Scheda persona={persona} />
          </li>
        ))}
      </ul>

      {persone.length > 1 && (
        /* I puntini sono solo un segno per chi guarda: chi usa la tastiera
           passa da una scheda all'altra col tasto Tab, e la fila lo segue. */
        <div className={s.puntini} aria-hidden="true">
          {persone.map((persona, i) => (
            <span
              key={persona.uid}
              className={`${s.puntino} ${i === attiva ? s.puntinoAcceso : ''}`.trim()}
            />
          ))}
        </div>
      )}

      <Link className={s.tutteSotto} to="/vetrina">
        {tutti}
      </Link>
    </section>
  )
}

function Scheda({ persona }) {
  const { t } = useI18n()
  const nome = memberName(persona)
  const ruolo = etichettaRuolo(persona, t)
  const dove = String(persona.location ?? '').trim()
  const bio = String(persona.bio ?? '').trim()

  return (
    <Link className={s.scheda} to={memberPath(persona)}>
      <span className={s.foto}>
        <Avatar src={persona.photoURL} name={nome} fill />
      </span>

      <span className={s.testo}>
        <h3 className={s.nome}>{nome}</h3>
        {dove && <span className={s.dove}>{dove}</span>}
        {ruolo && <span className={s.ruolo}>{ruolo}</span>}
        {bio && <span className={s.bio}>{bio}</span>}
      </span>
    </Link>
  )
}
