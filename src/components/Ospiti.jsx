import { useEffect, useState } from 'react'

import { getOspiti } from '../lib/db.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './Ospiti.module.css'

/**
 * Chi ci ha ospitato e chi e' salito a parlare: i nomi in fila, fermi.
 *
 * DA DOVE VENGONO I NOMI. Se gli admin hanno salvato un elenco dal pannello,
 * e' quello, nell'ordine in cui l'hanno scritto. Altrimenti si usano i nomi
 * che stanno nei resoconti (config/eventi.js), che la home passa come
 * `predefiniti`: cosi' la riga c'e' anche prima che qualcuno la compili.
 *
 * Un elenco SALVATO VUOTO fa sparire la riga, ed e' voluto: e' il modo di
 * toglierla senza toccare il codice.
 *
 * PERCHE' FERMI. Prima scorrevano in un nastro senza fine. Sono pochi nomi,
 * e un nastro che gira e' la cosa che fa sembrare un sito fatto con lo
 * stampino: fermi si leggono tutti insieme e vanno a capo da soli.
 *
 * @param {string[]} predefiniti i nomi da usare se non c'e' un elenco salvato.
 */
export default function Ospiti({ predefiniti = [] }) {
  const { t } = useI18n()
  const salvati = useOspitiSalvati()
  const nomi = salvati ?? predefiniti

  if (nomi.length === 0) return null

  return (
    <section className={`${s.sezione} container`} aria-labelledby="ospiti-titolo">
      <h2 className={s.titolo} id="ospiti-titolo">
        {t('prova.ospiti')}
      </h2>
      <ul className={s.nomi}>
        {nomi.map((nome) => (
          <li className={s.nome} key={nome}>
            {nome}
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * L'elenco salvato dal pannello, o null se non ne esiste uno.
 *
 * In silenzio quando non arriva: restano i nomi dei resoconti. Una riga di
 * nomi non vale un messaggio di errore sulla home.
 */
function useOspitiSalvati() {
  const [nomi, setNomi] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined
    let vivo = true

    getOspiti()
      .then((elenco) => {
        if (vivo && elenco) setNomi(elenco)
      })
      .catch((e) => console.warn('[YET] Non riesco a leggere gli ospiti.', e))

    return () => {
      vivo = false
    }
  }, [])

  return nomi
}
