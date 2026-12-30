import { Routes, Route, Navigate } from 'react-router-dom'

import AdminLayout from './components/AdminLayout.jsx'
import Layout from './components/Layout.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

import Intro from './pages/Intro.jsx'
import Home from './pages/Home.jsx'
import Cantiere from './pages/Cantiere.jsx'
import Citta from './pages/Citta.jsx'
import Vetrina from './pages/Membri.jsx'
import Profilo from './pages/Profilo.jsx'
import Eventi from './pages/Eventi.jsx'
import Evento from './pages/Evento.jsx'
import Brand from './pages/Brand.jsx'
import Sponsor from './pages/Sponsor.jsx'
import Join from './pages/Join.jsx'
import Richieste from './pages/Richieste.jsx'
import Candidature from './pages/Candidature.jsx'
import Candidatura from './pages/Candidatura.jsx'
import Contatti from './pages/Contatti.jsx'
import Privacy from './pages/Privacy.jsx'
import Cookie from './pages/Cookie.jsx'
import Admin from './pages/Admin.jsx'
import { PannelloEventi, PannelloMembri, PannelloOspiti, PannelloPartner } from './pages/Pannello.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* L'intro sta fuori dal Layout: è full-screen e non ha navbar. */}
        <Route path="/" element={<Intro />} />

        <Route element={<Layout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/vetrina" element={<Vetrina />} />
          {/* La pagina di un singolo membro. Annidata sotto /vetrina e non a
              parte, perche' l'indirizzo dice da dove si arriva e dove si
              torna. Pubblica come la vetrina: chi puo' essere letto lo
              decidono le regole del database, non questa rotta. */}
          <Route path="/vetrina/:uid" element={<Profilo />} />
          <Route path="/cantiere" element={<Cantiere />} />
          {/* Una pagina per citta'. L'elenco di tutte sta nella fascia scura
              della home: /citta da solo porta li'. */}
          <Route path="/citta" element={<Navigate to="/home#citta" replace />} />
          <Route path="/citta/:slug" element={<Citta />} />
          <Route path="/eventi" element={<Eventi />} />
          {/* Il resoconto di una serata gia' fatta, con le sue foto.
              Annidata sotto /eventi per la stessa ragione per cui il profilo
              sta sotto /vetrina: l'indirizzo dice da dove si arriva.
              Lo slug e' il nome della cartella delle foto, e le due cose
              devono restare uguali: vedi src/config/eventi.js. */}
          <Route path="/eventi/:slug" element={<Evento />} />
          <Route path="/brand" element={<Brand />} />
          {/* La pagina si chiamava Sponsor; da quando ci sono anche le
              partnership si chiama Partner. Il vecchio indirizzo resta e
              rimanda qui, perche' e' gia' stato condiviso. Chi arriva da fuori
              su /sponsor lo recupera public/404.html. */}
          <Route path="/partner" element={<Sponsor />} />
          <Route path="/sponsor" element={<Navigate to="/partner" replace />} />

          {/* La sezione si chiamava "Membri" e i link condivisi in giro
              puntano ancora li'. `replace` per non lasciare il vecchio
              indirizzo nella cronologia: chi preme Indietro deve tornare da
              dove veniva, non rimbalzare di nuovo qui. */}
          <Route path="/membri" element={<Navigate to="/vetrina" replace />} />
          <Route path="/join" element={<Join />} />
          <Route path="/contatti" element={<Contatti />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookie" element={<Cookie />} />
          {/* Una 404 vera al posto del redirect silenzioso alla home.
              Il redirect sembrava gentile ed era dannoso: chi cliccava un link
              rotto non sapeva di averlo fatto, `replace` cancellava
              l'indirizzo sbagliato dalla cronologia, e per un motore di
              ricerca qualunque indirizzo inventato risultava esistente. */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* IL PANNELLO, con un guscio suo: la barra laterale al posto della
            barra del sito, e una pagina per sezione. AdminLayout fa anche
            da cancello: chi non e' admin vede la pagina di accesso dentro
            il guscio del sito, qualunque indirizzo del pannello abbia
            aperto. La protezione vera restano le regole del database.

            /admin da solo porta alle candidature, che sono la ragione per
            cui il pannello si apre. Lo stesso per un indirizzo che non c'e'
            piu': un segnalibro vecchio deve portare da qualche parte. */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="candidature" replace />} />
          <Route path="candidature" element={<Candidature />} />
          {/* La scheda di una, con il suo indirizzo: si manda a un altro
              admin e si riapre dov'eri rimasto. */}
          <Route path="candidature/:uid" element={<Candidatura />} />
          {/* I profili nati prima delle domande di selezione, che una
              candidatura non ce l'hanno. Ci si arriva dalle candidature. */}
          <Route path="richieste" element={<Richieste />} />
          <Route path="notizie" element={<Admin />} />
          <Route path="eventi" element={<PannelloEventi />} />
          <Route path="ospiti" element={<PannelloOspiti />} />
          <Route path="partner" element={<PannelloPartner />} />
          <Route path="membri" element={<PannelloMembri />} />
          <Route path="*" element={<Navigate to="/admin/candidature" replace />} />
        </Route>
      </Routes>
    </>
  )
}
