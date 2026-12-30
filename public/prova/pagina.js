/* Piano per il sito YET: i tre pezzi che si muovono.
   1. le frasi che girano nello schizzo della home
   2. la prova della frase
   3. la tessera che si riempie mentre scrivi */
(function () {
  'use strict';

  var $ = function (id) {
    return document.getElementById(id);
  };

  var SEGNO =
    '<svg class="segno" viewBox="0 0 162 292" aria-hidden="true">' +
    '<polygon points="76,1 75,183 118,128 160,163 58,291 21,274 21,39"/></svg>';

  var menoMovimento = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function ridotto() {
    return !!(menoMovimento && menoMovimento.matches);
  }

  function parola(classe, testo) {
    var s = document.createElement('span');
    s.className = classe;
    s.textContent = testo;
    return s;
  }

  function oggi() {
    var d = new Date();
    var due = function (n) {
      return (n < 10 ? '0' : '') + n;
    };
    return due(d.getDate()) + '.' + due(d.getMonth() + 1) + '.' + String(d.getFullYear()).slice(2);
  }

  /* Toglie spazi e il punto finale: il punto lo mette la pagina. */
  function pulisci(testo) {
    return String(testo || '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[.!?]+$/, '');
  }

  /* ---------- 1. Le frasi della home ---------- */

  /* Scritte da me partendo dai profili pubblici, solo per far vedere
     l'effetto. Sul sito le scrive chi quelle cose le ha fatte. */
  var FRASI = [
    { aus: 'abbiamo', resto: "vinto un hackathon dell'ESA.", firma: 'Federico e Lorenzo, Torino · IceRoute' },
    { aus: 'ho', resto: 'portato BookFlow in 450 scuole.', firma: 'Giulio, Milano · BookFlow' },
    { aus: 'abbiamo', resto: 'messo ResellStone sugli store.', firma: 'Alessandro e Manuel, Torino · ResellStone' },
    { aus: 'ho', resto: 'vinto HackRome.', firma: 'Diego, Roma' },
    { aus: 'ho', resto: null, firma: 'Tu' },
  ];

  var frase = $('frase-home');
  var firma = $('firma-home');
  var conta = $('conta');
  var tastoFerma = $('ferma');
  var tastoProssima = $('prossima');
  var palco = frase ? frase.parentNode : null;

  var indice = 0;
  var orologio = null;
  var fermo = false;

  function scrivi(k) {
    var f = FRASI[k];
    frase.classList.remove('posa', 'fatta');
    frase.textContent = '';
    frase.append(parola('no', 'Non'), ' ' + f.aus + ' ', parola('no poi', 'ancora'), ' ');
    if (f.resto) {
      frase.append(f.resto);
      frase.insertAdjacentHTML('beforeend', SEGNO);
    } else {
      frase.append(parola('vuoto', ''), '.');
    }
    firma.textContent = f.firma;
    conta.textContent = k + 1 + ' di ' + FRASI.length;
  }

  function aspetta(ms, poi) {
    window.clearTimeout(orologio);
    orologio = window.setTimeout(poi, ms);
  }

  function cancella() {
    /* Leggere una misura obbliga il browser a disegnare la frase intera
       prima di cancellarla: senza, la barra comparirebbe gia' tirata. */
    void frase.offsetWidth;
    frase.classList.add('fatta');
  }

  function avanti() {
    palco.classList.add('via');
    aspetta(260, function () {
      indice = (indice + 1) % FRASI.length;
      scrivi(indice);
      palco.classList.remove('via');
      if (FRASI[indice].resto) {
        aspetta(1300, function () {
          cancella();
          aspetta(3200, avanti);
        });
      } else {
        aspetta(3800, avanti);
      }
    });
  }

  function parti() {
    fermo = false;
    tastoFerma.textContent = 'Ferma';
    tastoFerma.setAttribute('aria-pressed', 'false');
    aspetta(2600, avanti);
  }

  function ferma() {
    fermo = true;
    window.clearTimeout(orologio);
    palco.classList.remove('via');
    /* Una frase fermata a meta' resta com'e': se aveva il resto, la finisco. */
    if (FRASI[indice].resto) frase.classList.add('fatta');
    tastoFerma.textContent = 'Riparti';
    tastoFerma.setAttribute('aria-pressed', 'true');
  }

  if (frase && firma && conta && tastoFerma && tastoProssima) {
    tastoFerma.addEventListener('click', function () {
      if (fermo) parti();
      else ferma();
    });

    tastoProssima.addEventListener('click', function () {
      window.clearTimeout(orologio);
      palco.classList.remove('via');
      indice = (indice + 1) % FRASI.length;
      scrivi(indice);
      if (FRASI[indice].resto) {
        if (ridotto()) frase.classList.add('fatta');
        else aspetta(500, cancella);
      }
      if (!fermo) aspetta(4200, avanti);
    });

    /* Chi ha chiesto meno movimento trova la prima frase gia' cancellata e
       ferma. Le altre le scorre a mano. */
    if (ridotto()) ferma();
    else parti();

    if (menoMovimento && menoMovimento.addEventListener) {
      menoMovimento.addEventListener('change', function () {
        if (ridotto()) ferma();
      });
    }
  }

  /* ---------- 2. La prova ---------- */

  var data = oggi();
  var puntiData = document.querySelectorAll('.oggi');
  for (var i = 0; i < puntiData.length; i++) puntiData[i].textContent = data;
  if ($('prova-data')) $('prova-data').textContent = data;

  var moduloProva = $('prova');
  if (moduloProva) {
    var pInizio = $('prova-inizio');
    var pResto = $('prova-resto');
    var pFrase = $('prova-frase');
    var pFatto = $('prova-fatto');
    var pTimbro = $('prova-timbro');

    var aggiornaProva = function () {
      $('prova-aus').textContent = pInizio.value;
      $('prova-testo').textContent = pulisci(pResto.value) || '…';
    };

    moduloProva.addEventListener('submit', function (e) {
      e.preventDefault();
    });
    pInizio.addEventListener('change', aggiornaProva);
    pInizio.addEventListener('input', aggiornaProva);
    pResto.addEventListener('input', aggiornaProva);
    pResto.addEventListener('change', aggiornaProva);

    pFatto.addEventListener('click', function () {
      var fatta = pFrase.classList.toggle('fatta');
      pFatto.textContent = fatta ? "Rimetti com'era" : 'Fatto';
      pTimbro.hidden = !fatta;
    });

    aggiornaProva();
  }

  /* ---------- 3. La tessera ---------- */

  var moduloTessera = $('tessera-modulo');
  if (moduloTessera) {
    var tessera = $('tessera');
    var tFrase = $('t-frase');
    var tStato = $('t-stato');

    var aggiornaTessera = function () {
      $('t-nome-out').textContent = pulisci($('t-nome').value) || 'Il tuo nome';
      $('t-citta-out').textContent = pulisci($('t-citta').value) || 'La tua città';
      $('t-aus').textContent = $('t-inizio').value;
      $('t-testo').textContent = pulisci($('t-resto').value) || '…';

      var fatta = $('t-fatta').checked;
      tFrase.classList.toggle('fatta', fatta);
      tessera.classList.toggle('e-fatta', fatta);
      tStato.textContent = (fatta ? 'Fatto il ' : 'Dentro dal ') + data;
    };

    moduloTessera.addEventListener('submit', function (e) {
      e.preventDefault();
    });
    moduloTessera.addEventListener('input', aggiornaTessera);
    moduloTessera.addEventListener('change', aggiornaTessera);

    aggiornaTessera();
  }
})();
