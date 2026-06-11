import { Link } from 'react-router-dom'
import '../Home.css'
import subbiLogo from '../assets/ooievaarbot.png'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'
import Reveal from './Reveal.jsx'
import {
  ArrowRight,
  Search,
  FileText,
  Bell,
  MapPin,
  Check,
  Sparkles,
} from './icons.jsx'

const DISTRICTS = [
  { id: 'centrum', name: 'Centrum' },
  { id: 'escamp', name: 'Escamp' },
  { id: 'scheveningen', name: 'Scheveningen' },
  { id: 'segbroek', name: 'Segbroek' },
  { id: 'haagse-hout', name: 'Haagse Hout' },
  { id: 'laak', name: 'Laak' },
  { id: 'loosduinen', name: 'Loosduinen' },
  { id: 'leidschenveen-ypenburg', name: 'Leidschenveen-Ypenburg' },
]

const STATS = [
  { value: '50+', label: 'Subsidieregelingen' },
  { value: '8', label: 'Stadsdelen' },
  { value: '100%', label: 'Digitaal aanvragen' },
]

const AI_FEATURES = [
  { Icon: Search, text: 'Doorzoekt regelingen op stadsdeel, doelgroep en activiteit' },
  { Icon: FileText, text: 'Controleert welke voorwaarden en bijlagen je nodig hebt' },
  { Icon: Bell, text: 'Geeft de status van je aanvraag overzichtelijk weer' },
]

const MAP_FEATURES = [
  'Administratieve grenzen rechtstreeks uit Open Data Den Haag',
  'Aanvragen per jaar en per categorie inzichtelijk',
  'Toekenningspercentages en cijfers per stadsdeel',
]

const STEPS = [
  {
    n: '01',
    title: 'Kies een subsidie',
    text: 'Bekijk de regeling en controleer met Subbi of jouw aanvraag bij de voorwaarden past.',
  },
  {
    n: '02',
    title: 'Vul je aanvraag in',
    text: 'Voeg de benodigde gegevens toe en upload je documenten — stap voor stap begeleid.',
  },
  {
    n: '03',
    title: 'Verstuur en volg',
    text: 'Dien digitaal in en volg de statusupdates tot het besluit genomen is.',
  },
]

/* ── Zwevende chat-card in de hero ─────────────────────────────────────── */
function HeroChatCard() {
  return (
    <div className="heroChat" aria-hidden="true">
      <div className="heroChatGlow" />
      <div className="heroChatCard">
        <div className="heroChatHeader">
          <span className="heroChatAvatar">
            <img src={subbiLogo} alt="" />
          </span>
          <span className="heroChatId">
            <span className="heroChatName">Subbi</span>
            <span className="heroChatStatus">
              <span className="statusDot" /> Online · AI-assistent
            </span>
          </span>
        </div>

        <div className="heroChatBody">
          <div className="bubble bubbleBot">
            Goedemiddag! Ik ben Subbi. Waarmee kan ik je helpen?
          </div>
          <div className="bubble bubbleUser">
            Welke subsidies zijn er voor een jongerenproject in Escamp?
          </div>
          <div className="bubble bubbleBot bubbleTyping">
            <span className="typingDots"><i /><i /><i /></span>
          </div>
        </div>

        <div className="heroChatInput">
          <span>Stel een vraag over subsidies…</span>
          <span className="heroChatSend"><ArrowRight size={16} /></span>
        </div>
      </div>
    </div>
  )
}

/* ── Chat-preview in browser-frame (AI-sectie) ─────────────────────────── */
function BrowserChatPreview() {
  return (
    <div className="browserFrame" aria-hidden="true">
      <div className="browserBar">
        <span className="browserDots"><i /><i /><i /></span>
        <span className="browserUrl">subbi.denhaag.nl/chat</span>
      </div>
      <div className="browserBody">
        <div className="bubble bubbleBot">
          Voor jongerenprojecten in Escamp vond ik 3 passende regelingen.
        </div>
        <div className="previewOptions">
          <button type="button" className="previewOption" tabIndex={-1}>
            Jeugd &amp; jongeren — buurtinitiatief
          </button>
          <button type="button" className="previewOption" tabIndex={-1}>
            Cultuur &amp; talentontwikkeling
          </button>
          <button type="button" className="previewOption" tabIndex={-1}>
            Sport in de wijk
          </button>
        </div>
        <div className="bubble bubbleUser bubbleUserSmall">
          Wat heb ik nodig voor de eerste?
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="homeMain">

        {/* ── 1. Hero ─────────────────────────────────────────────────── */}
        <section className="hero" aria-label="Introductie">
          <div className="heroInner">
            <Reveal className="heroText">
              <p className="eyebrow">Gemeente Den Haag · KID-Platform</p>
              <h1 className="heroTitle">Vind subsidies voor jouw project</h1>
              <p className="heroLead">
                Subbi is de AI-assistent van de gemeente Den Haag. Stel je vraag,
                ontdek welke regelingen bij jou passen en dien digitaal in —
                eenvoudig, snel en overzichtelijk.
              </p>
              <div className="heroActions">
                <Link className="btn btnPrimary" to="/chatpagina">
                  Begin met chatten <ArrowRight size={18} />
                </Link>
                <Link className="btn btnSecondary" to="/stadsdelen">
                  Bekijk de kaart
                </Link>
              </div>
            </Reveal>

            <Reveal className="heroVisual" delay={120}>
              <HeroChatCard />
            </Reveal>
          </div>
        </section>

        {/* ── 2. Stats-band ───────────────────────────────────────────── */}
        <section className="statsBand" aria-label="In cijfers">
          <div className="statsInner">
            {STATS.map(({ value, label }, i) => (
              <Reveal className="homeStatItem" key={label} delay={i * 90}>
                <span className="homeStatValue">{value}</span>
                <span className="homeStatLabel">{label}</span>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── 3. AI-assistent ─────────────────────────────────────────── */}
        <section className="split" aria-label="AI-assistent">
          <div className="splitInner">
            <Reveal className="splitText">
              <p className="eyebrow">
                <Sparkles size={15} /> AI-assistent
              </p>
              <h2 className="splitTitle">Stel een vraag, krijg direct antwoord</h2>
              <p className="splitLead">
                Subbi doorzoekt alle beschikbare regelingen van de gemeente Den Haag
                en geeft persoonlijk advies op basis van jouw stadsdeel, doelgroep
                en activiteit.
              </p>
              <ul className="featureList">
                {AI_FEATURES.map(({ Icon, text }) => (
                  <li key={text}>
                    <span className="featureIcon"><Icon size={18} /></span>
                    {text}
                  </li>
                ))}
              </ul>
              <Link className="textLink" to="/chatpagina">
                Probeer Subbi <ArrowRight size={17} />
              </Link>
            </Reveal>

            <Reveal className="splitVisual" delay={120}>
              <BrowserChatPreview />
            </Reveal>
          </div>
        </section>

        {/* ── 4. Stadsdelen + kaart ───────────────────────────────────── */}
        <section className="districts" aria-label="Stadsdelen">
          <div className="districtsInner">
            <Reveal className="districtsGridWrap">
              <p className="districtsLabel">
                <MapPin size={15} /> 8 stadsdelen
              </p>
              <div className="districtsGrid">
                {DISTRICTS.map(({ id, name }) => (
                  <Link key={id} to={`/stadsdelen/${id}`} className="districtTile">
                    <span className="districtTileName">{name}</span>
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </div>
            </Reveal>

            <Reveal className="districtsText" delay={120}>
              <p className="eyebrow">Interactieve kaart</p>
              <h2 className="splitTitle">Subsidies per stadsdeel in kaart</h2>
              <p className="splitLead">
                Bekijk op de kaart van Den Haag welke subsidies in jouw wijk
                beschikbaar zijn. Klik op een stadsdeel voor gedetailleerde
                statistieken en aanvraagcijfers.
              </p>
              <ul className="featureList featureListPlain">
                {MAP_FEATURES.map((text) => (
                  <li key={text}>
                    <span className="featureCheck"><Check size={16} /></span>
                    {text}
                  </li>
                ))}
              </ul>
              <Link className="btn btnPrimary" to="/stadsdelen">
                Bekijk de kaart <ArrowRight size={18} />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* ── 5. Zo werkt het ─────────────────────────────────────────── */}
        <section className="steps" aria-label="Zo werkt het">
          <div className="stepsInner">
            <Reveal className="stepsHead">
              <p className="eyebrow">In drie stappen</p>
              <h2 className="splitTitle">Zo werkt het</h2>
              <p className="splitLead">Van aanvraag tot besluit, helder begeleid door Subbi.</p>
            </Reveal>
            <div className="stepsGrid">
              {STEPS.map(({ n, title, text }, i) => (
                <Reveal className="stepCard" key={n} delay={i * 90}>
                  <span className="stepGhostNumber" aria-hidden="true">{n}</span>
                  <div className="stepCardBody">
                    <h3 className="stepCardTitle">{title}</h3>
                    <p className="stepCardText">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 6. CTA-banner ───────────────────────────────────────────── */}
        <section className="cta" aria-label="Aan de slag">
          <Reveal className="ctaInner">
            <h2 className="ctaTitle">Klaar om te beginnen?</h2>
            <p className="ctaLead">
              Subbi begeleidt je stap voor stap door het subsidieproces van de
              gemeente Den Haag. Gratis, direct beschikbaar, zonder registratie.
            </p>
            <Link className="btn ctaButton" to="/chatpagina">
              Start nu met Subbi <ArrowRight size={18} />
            </Link>
          </Reveal>
        </section>

      </main>
      <SiteFooter />
    </>
  )
}
