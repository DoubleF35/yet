import { Link } from 'react-router-dom'

import Avatar from './Avatar.jsx'
import Icona from './Icona.jsx'
import Lancetta from './Lancetta.jsx'
import Yet from './Yet.jsx'
import { nellaLingua } from '../config/cantiere.js'
import { safeUrl } from '../lib/attachments.js'
import { cittaInLingua, luoghiScritti } from '../lib/citta.js'
import { useI18n } from '../lib/i18n.jsx'
import { primoNome, useElencoNomi, useProfili, useVicino } from '../lib/letture.js'
import { memberPath } from '../lib/members.jsx'

import s from './SchedaProgetto.module.css'

/**
 * La scheda di un progetto del Cantiere: come si chiama, cosa fa, la cosa piu'
 * avanti a cui e' arrivato, chi ci lavora.
 *
 * DOVE PORTA. Alle persone, perche' un progetto qui non ha una pagina sua: e'
 * di qualcuno. Con una persona sola tutta la scheda e' il link al suo
 * profilo; con piu' di una ogni nome e' un link. Il sito del progetto, se
 * c'e', sta in alto a destra e apre una scheda nuova.
 *
 * @param {object} progetto un progetto di config/cantiere.js: `persone` e' null
 *   finche' i profili non sono arrivati, e la riga delle persone tiene il
 *   posto vuoto invece di far saltare la scheda quando arriva.
 * @param {'h2'|'h3'} titolo il livello del nome: h3 sotto il titolo di una
 *   sezione, h2 dove sopra c'e' gia' quello della pagina.
 * @param {boolean} conCitta falso nella pagina di una citta', dove sarebbe la
 *   stessa su ogni scheda.
 */
export default function SchedaProgetto({ progetto, titolo: Titolo = 'h3', conCitta = true }) {
  const { lang, t } = useI18n()
  const nome = nellaLingua(progetto.nome, lang)
  const fatto = nellaLingua(progetto.fatto, lang)
  const sito = safeUrl(progetto.sito ?? '')
  const uno = progetto.persone?.length === 1

  return (
    <article className={`${s.scheda} ${uno ? s.intera : ''}`.trim()} id={progetto.id}>
      <div className={s.testata}>
        <Titolo className={s.nome}>{nome}</Titolo>
        {sito && (
          <a
            className={s.sito}
            href={sito}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${nome}: ${t('cantiere.sito')}${t('stati.nuovaScheda')}`}
          >
            <Icona nome="freccia-esterna" size={18} />
          </a>
        )}
      </div>

      <p className={s.cosa}>{nellaLingua(progetto.cosa, lang)}</p>

      {fatto && (
        <p className={s.fatto}>
          <Lancetta className={s.lancetta} />
          <span>
            <span className="sr-only">{t('cantiere.fatto')} </span>
            {fatto}
          </span>
        </p>
      )}

      <div className={s.chi}>
        {progetto.persone?.length > 0 && (
          <Chi persone={progetto.persone} stesa={uno} conCitta={conCitta} />
        )}
      </div>
    </article>
  )
}

/** Le facce e i primi nomi, con la citta' quando e' una sola per tutti. */
function Chi({ persone, stesa, conCitta }) {
  const { lang, t } = useI18n()
  const inFila = useElencoNomi(lang)

  const citta = [...new Set(persone.map((p) => luoghiScritti(p.location)[0]?.scritta).filter(Boolean))]
  /* Un'etichetta sola per tutto l'elenco: i nomi separati da "e" si leggono
     come una frase, e ognuno resta un link. */
  const parti = inFila(persone.map((_, i) => `\u0000${i}\u0000`)).split('\u0000')

  return (
    <>
      <span className={s.facce} aria-hidden="true">
        {persone.map((p) => (
          <span className={s.faccia} key={p.uid}>
            <Avatar src={p.photoURL} name={primoNome(p) ? p.displayName : ''} size={28} />
          </span>
        ))}
      </span>
      <p className={s.nomi}>
        <span className="sr-only">{t('cantiere.chi')} </span>
        {parti.map((parte, i) =>
          i % 2 === 1 ? (
            <Link
              className={`${s.persona} ${stesa ? s.stesa : ''}`.trim()}
              to={memberPath(persone[Number(parte)])}
              key={persone[Number(parte)].uid}
            >
              {primoNome(persone[Number(parte)])}
            </Link>
          ) : (
            parte
          ),
        )}
        {conCitta && citta.length === 1 && (
          <span className={s.citta}> · {cittaInLingua(citta[0], lang)}</span>
        )}
      </p>
    </>
  )
}

/**
 * La stessa scheda dentro un elenco lungo: i nomi li ha gia', le facce se le
 * prende quando sta per vedersi. Una faccia pesa venti kilobyte, e i progetti
 * sono decine.
 */
export function VoceProgetto({ progetto, titolo, conCitta }) {
  const [ref, vicina] = useVicino('300px')
  const profili = useProfili(progetto.persone?.map((p) => p.uid) ?? [], vicina)

  return (
    <li ref={ref}>
      <SchedaProgetto
        titolo={titolo}
        conCitta={conCitta}
        progetto={{
          ...progetto,
          persone: progetto.persone?.map((p) => profili.get(p.uid) ?? p) ?? null,
        }}
      />
    </li>
  )
}

/** L'ultima scheda della fila: tratteggiata, vuota, di chi legge. */
export function SchedaTua({ titolo: Titolo = 'h3' }) {
  const { t } = useI18n()

  return (
    <article className={`${s.scheda} ${s.tua}`}>
      <Titolo className={s.nome}>{t('cantiere.tuo')}</Titolo>
      <Yet className={s.manca}>{t('cantiere.tuoManca')}</Yet>
      <p className={s.cosa}>{t('cantiere.tuoTesto')}</p>
      <div className={s.chi}>
        <Link className={s.azione} to="/join">
          {t('cantiere.tuoAzione')}
        </Link>
      </div>
    </article>
  )
}
