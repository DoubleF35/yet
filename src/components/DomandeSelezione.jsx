import { useId } from 'react'

import Icona from './Icona.jsx'
import {
  FONTI,
  N_EVENTI,
  N_PITCH,
  OCCUPAZIONI,
  RUOLI,
  STADI_PROGETTO,
  anniCompiuti,
  chiaveOpzione,
  ETA_MASSIMA,
  ETA_MINIMA,
} from '../config/candidatura.js'
import { useI18n } from '../lib/i18n.jsx'

import s from './DomandeSelezione.module.css'

/* =========================================================================
   LE DOMANDE DI SELEZIONE, la scheda "Due parole su dove sei".

   Stanno in un componente a parte e non dentro Join.jsx per un confine
   netto: QUESTE RISPOSTE NON SI VEDONO MAI in vetrina, mentre tutto il resto
   del modulo e' roba pubblica. Due destini diversi, due file diversi.

   Il componente non parla con Firestore e non valida niente da solo: riceve
   i valori e li rimanda su. Chi lo usa decide cosa farne.

   I consensi non stanno qui ma nell'ultima scheda di Join, accanto al
   bottone che manda: e' li' che si decide di mandare.
   ========================================================================= */

/* La motivazione: due righe, non una lettera. Lo stesso limite delle regole. */
const MOTIVAZIONE_MAX = 200

/** aria-describedby vuole id separati da spazi, oppure niente attributo. */
function descritto(...id) {
  const valore = id.filter(Boolean).join(' ')
  return valore || undefined
}

/**
 * Una domanda a scelta singola: le risposte sono pillole da toccare, non un
 * menu a tendina, perche' sono poche e devono vedersi tutte. Sotto ogni
 * pillola c'e' un radio vero, nascosto: tastiera e screen reader lo usano
 * come un radio qualunque.
 *
 * <fieldset> e <legend>, e non un <div> con un <p>: per chi naviga con uno
 * screen reader e' quello che lega la domanda alle risposte.
 */
function Scelta({
  nome,
  gruppo,
  opzioni,
  valore,
  onCambia,
  obbligatoria = true,
  errore,
  /* Di norma la domanda ha la stessa chiave del gruppo. `stadio` e' l'unico
     caso in cui non combaciano: il gruppo si chiama cosi' per via dei nomi
     delle opzioni (stadioNessuno, stadioIdea), ma la domanda e' "a che punto
     e' il progetto". */
  chiaveDomanda,
}) {
  const { t } = useI18n()
  const id = useId()
  const idErrore = `${id}-err`

  return (
    <fieldset
      className={s.scelta}
      role="radiogroup"
      aria-required={obbligatoria ? 'true' : undefined}
      aria-invalid={errore ? 'true' : undefined}
      aria-describedby={errore ? idErrore : undefined}
    >
      <legend className={s.domanda}>{t(chiaveDomanda ?? `candidatura.${gruppo}`)}</legend>

      <div className={s.opzioni}>
        {opzioni.map((o) => {
          const scelta = valore === o
          return (
            <label className={scelta ? `${s.opzione} ${s.opzioneScelta}` : s.opzione} key={o}>
              <input
                className={s.radio}
                type="radio"
                name={nome}
                value={o}
                checked={scelta}
                onChange={() => onCambia(nome, o)}
              />
              {scelta && <Icona nome="spunta" size={16} className={s.spunta} />}
              <span>{t(chiaveOpzione(gruppo, o))}</span>
            </label>
          )
        })}
      </div>

      {errore && (
        <p className={s.errore} id={idErrore}>
          {errore}
        </p>
      )}
    </fieldset>
  )
}

/**
 * @param fid          il prefisso degli id, lo stesso del resto del modulo:
 *                     Join porta il fuoco sul primo campo sbagliato per id.
 * @param valori       lo stato del modulo.
 * @param onCambia     riceve (campo, valore).
 * @param errori       gli errori per campo, gia' tradotti.
 * @param facoltative  true quando chi compila ha gia' un profilo e lo sta
 *                     modificando: in quel caso Join non le pretende.
 * @param className    la cornice della scheda, che decide Join.
 */
export default function DomandeSelezione({
  fid,
  valori,
  onCambia,
  errori = {},
  facoltative = false,
  className = '',
}) {
  const { t } = useI18n()

  const anni = anniCompiuti(valori.dataNascita)
  const minorenne = anni !== null && anni < ETA_MINIMA
  const fuoriFascia = anni !== null && anni > ETA_MASSIMA

  const rimasti = MOTIVAZIONE_MAX - String(valori.motivazione ?? '').length
  const conProgetto = Boolean(valori.stadioProgetto) && valori.stadioProgetto !== 'nessuno'
  const conEventi = Boolean(valori.nEventi) && valori.nEventi !== 'zero'

  return (
    <section className={`${s.domande} ${className}`.trim()} aria-labelledby={`${fid}-domande`}>
      <div className={s.testa}>
        <div className={s.titoloRiga}>
          <h2 className={s.titolo} id={`${fid}-domande`}>
            {t('candidatura.titolo')}
          </h2>
          {/* Accanto al titolo e non in fondo: chi scrive un numero di
              telefono ha il diritto di sapere dove finisce PRIMA di
              scriverlo. */}
          <span className={s.privato}>{t('candidatura.privato')}</span>
        </div>
        <p className={s.lead}>{t('candidatura.lead')}</p>
      </div>

      <div className={s.coppia}>
        <div className={s.campo}>
          <label className={s.etichetta} htmlFor={`${fid}-nascita`}>
            {t('candidatura.dataNascita')}
          </label>
          <input
            className={s.input}
            id={`${fid}-nascita`}
            type="date"
            value={valori.dataNascita ?? ''}
            onChange={(e) => onCambia('dataNascita', e.target.value)}
            required={!facoltative}
            aria-invalid={errori.dataNascita ? 'true' : undefined}
            aria-describedby={descritto(
              `${fid}-nascita-hint`,
              (minorenne || fuoriFascia) && `${fid}-nascita-avviso`,
              errori.dataNascita && `${fid}-nascita-err`,
            )}
          />
          <p className={s.aiuto} id={`${fid}-nascita-hint`}>
            {t('candidatura.dataNascitaHint')}
          </p>
          {/* L'avviso compare mentre si scrive, non dopo aver mandato: dire a
              qualcuno che ha sbagliato quando ha gia' finito e' il modo piu'
              sicuro di fargli chiudere la pagina. */}
          {(minorenne || fuoriFascia) && (
            <p className={s.avviso} id={`${fid}-nascita-avviso`}>
              {t(minorenne ? 'candidatura.minorenne' : 'candidatura.fuoriFascia')}
            </p>
          )}
          {errori.dataNascita && (
            <p className={s.errore} id={`${fid}-nascita-err`}>
              {errori.dataNascita}
            </p>
          )}
        </div>

        <div className={s.campo}>
          <label className={s.etichetta} htmlFor={`${fid}-whatsapp`}>
            {t('candidatura.whatsapp')}
          </label>
          <input
            className={s.input}
            id={`${fid}-whatsapp`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="333 1234567"
            value={valori.whatsapp ?? ''}
            onChange={(e) => onCambia('whatsapp', e.target.value)}
            required={!facoltative}
            aria-invalid={errori.whatsapp ? 'true' : undefined}
            aria-describedby={descritto(
              `${fid}-whatsapp-hint`,
              errori.whatsapp && `${fid}-whatsapp-err`,
            )}
          />
          <p className={s.aiuto} id={`${fid}-whatsapp-hint`}>
            {t('candidatura.whatsappHint')}
          </p>
          {errori.whatsapp && (
            <p className={s.errore} id={`${fid}-whatsapp-err`}>
              {errori.whatsapp}
            </p>
          )}
        </div>
      </div>

      <Scelta
        nome="occupazione"
        gruppo="occupazione"
        opzioni={OCCUPAZIONI}
        valore={valori.occupazione}
        onCambia={onCambia}
        obbligatoria={!facoltative}
        errore={errori.occupazione}
      />

      <Scelta
        nome="ruolo"
        gruppo="ruolo"
        opzioni={RUOLI}
        valore={valori.ruolo}
        onCambia={onCambia}
        obbligatoria={!facoltative}
        errore={errori.ruolo}
      />

      <Scelta
        nome="stadioProgetto"
        gruppo="stadio"
        chiaveDomanda="candidatura.stadioProgetto"
        opzioni={STADI_PROGETTO}
        valore={valori.stadioProgetto}
        onCambia={onCambia}
        obbligatoria={!facoltative}
        errore={errori.stadioProgetto}
      />

      {/* Il link compare solo se c'e' qualcosa da linkare: chiederlo a chi ha
          appena detto "niente, per ora" e' una domanda che fa sentire
          indietro, e la risposta sarebbe comunque vuota. */}
      {conProgetto && (
        <div className={s.campo}>
          <label className={s.etichetta} htmlFor={`${fid}-progetto`}>
            {t('candidatura.progettoLink')}
          </label>
          <input
            className={s.input}
            id={`${fid}-progetto`}
            type="url"
            inputMode="url"
            placeholder="https://"
            maxLength={200}
            value={valori.progettoLink ?? ''}
            onChange={(e) => onCambia('progettoLink', e.target.value)}
            disabled={valori.nessunProgettoLink === true}
            aria-invalid={errori.progettoLink ? 'true' : undefined}
            aria-describedby={descritto(
              `${fid}-progetto-hint`,
              errori.progettoLink && `${fid}-progetto-err`,
            )}
          />
          <p className={s.aiuto} id={`${fid}-progetto-hint`}>
            {t('candidatura.progettoLinkHint')}
          </p>
          {/* Chi sta costruendo qualcosa puo' benissimo non avere ancora
              niente da far vedere, e dirlo e' una risposta. Senza questa
              spunta la domanda non avrebbe uscita. */}
          {!facoltative && (
            <label className={s.nessuno} htmlFor={`${fid}-progetto-no`}>
              <input
                className={s.casella}
                id={`${fid}-progetto-no`}
                type="checkbox"
                checked={valori.nessunProgettoLink === true}
                onChange={(e) => {
                  onCambia('nessunProgettoLink', e.target.checked)
                  if (e.target.checked) onCambia('progettoLink', '')
                }}
              />
              <span>{t('candidatura.progettoLinkNessuno')}</span>
            </label>
          )}
          {errori.progettoLink && (
            <p className={s.errore} id={`${fid}-progetto-err`}>
              {errori.progettoLink}
            </p>
          )}
        </div>
      )}

      <Scelta
        nome="nPitch"
        gruppo="nPitch"
        opzioni={N_PITCH}
        valore={valori.nPitch}
        onCambia={onCambia}
        obbligatoria={!facoltative}
        errore={errori.nPitch}
      />

      <div className={s.gruppoEventi}>
        <Scelta
          nome="nEventi"
          gruppo="nEventi"
          opzioni={N_EVENTI}
          valore={valori.nEventi}
          onCambia={onCambia}
          obbligatoria={!facoltative}
          errore={errori.nEventi}
        />

        {conEventi && (
          <div className={s.campo}>
            <label className={s.etichetta} htmlFor={`${fid}-quali`}>
              {t('candidatura.eventiQuali')}
            </label>
            <input
              className={s.input}
              id={`${fid}-quali`}
              type="text"
              maxLength={300}
              value={valori.eventiQuali ?? ''}
              onChange={(e) => onCambia('eventiQuali', e.target.value)}
              aria-invalid={errori.eventiQuali ? 'true' : undefined}
              aria-describedby={descritto(
                `${fid}-quali-hint`,
                errori.eventiQuali && `${fid}-quali-err`,
              )}
            />
            <p className={s.aiuto} id={`${fid}-quali-hint`}>
              {t('candidatura.eventiQualiHint')}
            </p>
            {errori.eventiQuali && (
              <p className={s.errore} id={`${fid}-quali-err`}>
                {errori.eventiQuali}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={s.campo}>
        <label className={s.etichetta} htmlFor={`${fid}-motivazione`}>
          {t('candidatura.motivazione')}
        </label>
        <textarea
          className={`${s.input} ${s.area}`}
          id={`${fid}-motivazione`}
          rows={3}
          maxLength={MOTIVAZIONE_MAX}
          value={valori.motivazione ?? ''}
          onChange={(e) => onCambia('motivazione', e.target.value)}
          required={!facoltative}
          aria-invalid={errori.motivazione ? 'true' : undefined}
          aria-describedby={descritto(
            `${fid}-motivazione-hint`,
            errori.motivazione && `${fid}-motivazione-err`,
          )}
        />
        {/* Il contatore e' dentro l'aiuto e non in un elemento a parte: un
            numero che cambia da solo, fuori da una frase, chi usa uno screen
            reader se lo sente leggere a ogni lettera battuta. */}
        <p className={s.aiuto} id={`${fid}-motivazione-hint`}>
          {t('candidatura.motivazioneHint', { rimasti })}
        </p>
        {errori.motivazione && (
          <p className={s.errore} id={`${fid}-motivazione-err`}>
            {errori.motivazione}
          </p>
        )}
      </div>

      <Scelta
        nome="fonte"
        gruppo="fonte"
        opzioni={FONTI}
        valore={valori.fonte}
        onCambia={onCambia}
        obbligatoria={!facoltative}
        errore={errori.fonte}
      />
    </section>
  )
}
