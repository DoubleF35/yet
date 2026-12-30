import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { cittaInLingua } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { CAMPI_PUNTINO, MAPPA, caricaComuni, luoghiDeiMembri, postoSullaMappa } from '../lib/mappa.js'
import s from './MappaItalia.module.css'

/* Il raggio dei puntini, in celle. Quelli di confine sono più piccoli: la
   fila di puntini ristretti è la linea fra due regioni (vedi scripts/mappa.mjs). */
const RAGGIO = 0.34
const RAGGIO_CONFINE = 0.16

/* cella -> regione, per sapere sopra quale regione sta il puntatore senza
   chiedere al DOM quale cerchio c'è sotto: le celle di mare non hanno un
   cerchio, e passarci sopra deve spegnere l'evidenziazione, non lasciarla
   accesa sull'ultima regione toccata. */
const REGIONE_DELLA_CELLA = new Map()
for (let i = 0; i < MAPPA.puntini.length; i += CAMPI_PUNTINO) {
  REGIONE_DELLA_CELLA.set(
    MAPPA.puntini[i] * 1000 + MAPPA.puntini[i + 1],
    MAPPA.puntini[i + 2],
  )
}

/** Quante sono le regioni: il "su 20" accanto al numero. */
export const REGIONI_IN_TUTTO = MAPPA.regioni.length

/* I puntini di ogni regione, disegnati UNA volta. Sono duemilacinquecento
   cerchi che non cambiano mai: quando cambia la regione evidenziata cambia
   solo la classe del <g> che li contiene, e React non li ripercorre. */
const Strati = memo(function Strati({ classeDi }) {
  const perRegione = useMemo(() => {
    const gruppi = MAPPA.regioni.map(() => [])
    for (let i = 0; i < MAPPA.puntini.length; i += CAMPI_PUNTINO) {
      const [c, r, regione, confine] = MAPPA.puntini.slice(i, i + CAMPI_PUNTINO)
      gruppi[regione].push(
        <circle key={i} cx={c + 0.5} cy={r + 0.5} r={confine ? RAGGIO_CONFINE : RAGGIO} />,
      )
    }
    return gruppi
  }, [])

  return MAPPA.regioni.map((nome, i) => (
    <g key={nome} className={classeDi(i)}>
      {perRegione[i]}
    </g>
  ))
})

/**
 * Dove stanno i membri sulla mappa: i posti, le persone per regione, quante
 * città e quante regioni.
 *
 * Sta fuori dal disegno perché i numeri servono anche alla pagina, che li
 * scrive in cima ("15 città, 10 regioni su 20"). Il dizionario dei comuni
 * arriva a parte e dopo: finché manca, il risultato è null.
 *
 * @param membri i profili caricati ([] finché non arrivano)
 * @param pronto se i profili sono arrivati
 * @param citta  tutte le città dei membri, per sapere quale filtro apre un posto
 * @param attivo se la mappa si vede: finché è falso il dizionario dei comuni
 *               (150 kB) non si scarica. La home lo usa, perché la mostra
 *               solo dal computer.
 */
export function useLuoghi(membri, pronto, citta, attivo = true) {
  const [comuni, setComuni] = useState(null)

  useEffect(() => {
    if (!attivo) return undefined
    let vivo = true
    caricaComuni()
      .then((dizionario) => vivo && setComuni(dizionario))
      /* Senza dizionario la mappa resta il disegno dell'Italia senza luci:
         peccato, ma la vetrina sotto funziona lo stesso, e un errore rosso
         in cima alla pagina per una decorazione sarebbe sproporzionato. */
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [attivo])

  return useMemo(
    () => (pronto && comuni ? luoghiDeiMembri(membri, comuni, citta) : null),
    [pronto, comuni, membri, citta],
  )
}

/**
 * L'Italia a puntini, con una luce dove c'è qualcuno di YET.
 *
 * Ogni puntino coral è un posto da cui viene almeno una persona, e toccarlo
 * filtra la vetrina su quel posto: la mappa è anche un modo di navigare, non
 * solo un'illustrazione. Le regioni con qualcuno dentro sono più scure.
 *
 * IL FUMETTO. Passando sopra un posto o una regione compare accanto un
 * fumetto scuro col nome e quante persone ci sono, come in Figma. Prima la
 * stessa cosa stava in una riga sotto la mappa, lontana da dove guardavi.
 * Il fumetto è solo per gli occhi: i posti sono bottoni col loro nome
 * completo, ed è quello che legge uno screen reader.
 *
 * @param luoghi       il risultato di useLuoghi, o null finché non c'è
 * @param cittaScelta  la chiave della città filtrata adesso, o ''. Null
 *                     quando la mappa non filtra niente ma porta altrove,
 *                     come nella home: lì accanto c'è l'elenco con gli stessi
 *                     posti, quindi la mappa è solo per chi la guarda e resta
 *                     fuori dal giro del Tab.
 * @param onScegli     riceve la chiave da filtrare, o '' per tornare a "Tutti"
 * @param legenda      se mostrare la legenda sotto (sul telefono non c'è posto)
 * @param evidenza     la chiave di una citta' da accendere adesso, perche' il
 *                     puntatore sta sul suo nome da un'altra parte (l'elenco
 *                     accanto alla mappa, nella home).
 * @param invito       cosa succede toccando un posto, scritto nel fumetto.
 *                     Di norma "tocca per filtrare"; la home, che porta alla
 *                     vetrina, dice un'altra cosa.
 */
export default function MappaItalia({
  luoghi,
  cittaScelta,
  onScegli,
  legenda = true,
  invito = null,
  evidenza = null,
}) {
  const { lang, t } = useI18n()
  const [sopra, setSopra] = useState(null)
  const svgRef = useRef(null)
  const soloPerGliOcchi = cittaScelta === null

  const regioneSopra = sopra?.tipo === 'regione' ? sopra.regione : sopra?.punto.regione ?? -1
  const regioneScelta = luoghi?.punti.find((p) => p.filtro && p.filtro === cittaScelta)?.regione ?? -1
  const inEvidenza = (evidenza && luoghi?.punti.find((p) => p.filtro === evidenza)) || null
  const regioneInEvidenza = inEvidenza?.regione ?? -1

  const classeDi = useCallback(
    (i) =>
      [
        s.regione,
        luoghi?.perRegione[i] > 0 && s.abitata,
        (i === regioneSopra || i === regioneScelta || i === regioneInEvidenza) && s.accesa,
      ]
        .filter(Boolean)
        .join(' '),
    [luoghi, regioneSopra, regioneScelta, regioneInEvidenza],
  )

  /* Sopra una regione il fumetto segue il puntatore, cella per cella. Sopra
     un posto no: lì comanda il posto (vedi i bottoni sotto), e il movimento
     del mouse non deve spostargli il fumetto da sotto il naso. */
  const muovi = useCallback((evento) => {
    const svg = svgRef.current
    if (!svg) return
    const box = svg.getBoundingClientRect()
    const c = Math.floor(((evento.clientX - box.left) / box.width) * MAPPA.colonne)
    const r = Math.floor(((evento.clientY - box.top) / box.height) * MAPPA.righe)
    const regione = REGIONE_DELLA_CELLA.get(c * 1000 + r)
    setSopra((prima) => {
      if (prima?.tipo === 'punto') return prima
      if (regione === undefined) return null
      if (prima?.regione === regione && prima.c === c && prima.r === r) return prima
      return { tipo: 'regione', regione, c, r }
    })
  }, [])

  const persone = (n) => t(n === 1 ? 'mappa.personaUna' : 'mappa.personeTante', { n })

  let fumetto = null
  if (sopra?.tipo === 'punto') {
    fumetto = {
      c: sopra.punto.c,
      r: sopra.punto.r,
      persone: sopra.punto.persone,
      titolo: cittaInLingua(sopra.punto.etichetta, lang),
      testo: sopra.punto.filtro
        ? `${persone(sopra.punto.persone)} · ${invito ?? t('mappa.toccaPerFiltrare')}`
        : persone(sopra.punto.persone),
    }
  } else if (sopra?.tipo === 'regione') {
    const n = luoghi?.perRegione[sopra.regione] ?? 0
    fumetto = {
      c: sopra.c,
      r: sopra.r,
      titolo: MAPPA.regioni[sopra.regione],
      testo: n > 0 ? persone(n) : t('mappa.ancoraNessuno'),
    }
  }

  return (
    <div className={s.mappa} aria-hidden={soloPerGliOcchi || undefined}>
      <div
        className={s.tela}
        style={{ aspectRatio: `${MAPPA.colonne} / ${MAPPA.righe}` }}
        onPointerLeave={() => setSopra(null)}
      >
        <svg
          ref={svgRef}
          className={s.puntini}
          viewBox={`0 0 ${MAPPA.colonne} ${MAPPA.righe}`}
          aria-hidden="true"
          focusable="false"
          onPointerMove={muovi}
        >
          <Strati classeDi={classeDi} />
        </svg>

        {/* I posti sono BOTTONI HTML sopra il disegno, non cerchi dentro l'SVG:
            così si raggiungono col tab, hanno un nome per gli screen reader e
            l'anello di focus del resto del sito, cose che un <circle> non sa
            fare da solo. */}
        {luoghi?.punti.map((punto) => {
          const scelto = punto.filtro !== null && punto.filtro === cittaScelta
          return (
            <button
              key={punto.indice}
              type="button"
              className={`${s.posto} ${punto === inEvidenza ? s.inEvidenza : ''}`.trim()}
              style={{
                left: `${((punto.c + 0.5) / MAPPA.colonne) * 100}%`,
                top: `${((punto.r + 0.5) / MAPPA.righe) * 100}%`,
                '--persone': punto.persone,
              }}
              tabIndex={soloPerGliOcchi ? -1 : undefined}
              aria-pressed={scelto}
              aria-label={t(scelto ? 'mappa.postoAriaScelto' : 'mappa.postoAria', {
                citta: cittaInLingua(punto.etichetta, lang),
                persone: persone(punto.persone),
              })}
              onPointerEnter={() => setSopra({ tipo: 'punto', punto })}
              onPointerLeave={() => setSopra(null)}
              onFocus={() => setSopra({ tipo: 'punto', punto })}
              onBlur={() => setSopra(null)}
              onClick={() => punto.filtro && onScegli(scelto ? '' : punto.filtro)}
            >
              {punto.persone > 1 ? <span aria-hidden="true">{punto.persone}</span> : null}
            </button>
          )
        })}

        {fumetto && (
          <div
            className={s.fumetto}
            /* A sinistra del punto se il punto sta nella meta' destra, e
               viceversa: cosi' non esce mai dal bordo della colonna. */
            data-lato={fumetto.c / MAPPA.colonne > 0.5 ? 'sinistra' : 'destra'}
            style={{
              left: `${((fumetto.c + 0.5) / MAPPA.colonne) * 100}%`,
              top: `${((fumetto.r + 0.5) / MAPPA.righe) * 100}%`,
              '--persone': fumetto.persone,
            }}
            aria-hidden="true"
          >
            <strong className={s.fumettoTitolo}>{fumetto.titolo}</strong>
            <span className={s.fumettoTesto}>{fumetto.testo}</span>
          </div>
        )}
      </div>

      {legenda && (
        <ul className={s.legenda}>
          <li>
            <span className={`${s.segno} ${s.segnoPosto}`} aria-hidden="true" />
            {t('mappa.legendaPosto')}
          </li>
          <li>
            <span className={`${s.segno} ${s.segnoAbitata}`} aria-hidden="true" />
            {t('mappa.legendaRegione')}
          </li>
          <li>
            <span className={`${s.segno} ${s.segnoVuota}`} aria-hidden="true" />
            {t('mappa.legendaVuota')}
          </li>
        </ul>
      )}
    </div>
  )
}

/**
 * La mappa con un posto solo acceso: quella della pagina Contatti, "Nati a
 * Torino", e quella in cima alla pagina di una citta'. Stesso disegno della
 * vetrina, ma e' una figura e non uno strumento: niente bottoni, niente
 * fumetti, e per uno screen reader non c'e' (il testo accanto dice gia'
 * tutto).
 *
 * Il puntino arriva col dizionario dei comuni, che si carica a parte: fino
 * ad allora si vede l'Italia senza luci. Chi e' gia' passato dalla vetrina
 * ce l'ha gia'. Una regione non ha un puntino: si accende tutta.
 *
 * @param citta     il posto da accendere, come si scrive in italiano
 * @param etichetta il nome da scriverci accanto, nella lingua della pagina.
 *                  Senza, il puntino e basta.
 * @param soloInItalia non disegna niente se il posto sulla mappa non c'e':
 *                  l'Italia spenta accanto a "Londra" non dice niente.
 */
export function MappaConUnPosto({ citta, etichetta = null, soloInItalia = false, className = '' }) {
  /* undefined finche' il dizionario non arriva, null se il posto non c'e'. */
  const [punto, setPunto] = useState(undefined)

  useEffect(() => {
    let vivo = true
    setPunto(undefined)
    caricaComuni()
      .then((comuni) => vivo && setPunto(postoSullaMappa(citta, comuni)))
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [citta])

  const classeDi = useCallback(
    (i) => [s.regione, punto && i === punto.regione && s.abitata].filter(Boolean).join(' '),
    [punto],
  )

  if (soloInItalia && punto === null) return null

  const dove = punto && !punto.intera && {
    left: `${((punto.c + 0.5) / MAPPA.colonne) * 100}%`,
    top: `${((punto.r + 0.5) / MAPPA.righe) * 100}%`,
  }

  return (
    <div className={`${s.mappa} ${s.figura} ${className}`.trim()} aria-hidden="true">
      <div className={s.tela} style={{ aspectRatio: `${MAPPA.colonne} / ${MAPPA.righe}` }}>
        <svg className={s.puntini} viewBox={`0 0 ${MAPPA.colonne} ${MAPPA.righe}`} focusable="false">
          <Strati classeDi={classeDi} />
        </svg>
        {dove && (
          <>
            <span className={s.posto} style={{ ...dove, '--persone': 1 }} />
            {etichetta && (
              <span className={s.etichettaFissa} style={dove}>
                {etichetta}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  )
}
