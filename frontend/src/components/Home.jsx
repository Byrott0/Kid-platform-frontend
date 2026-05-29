import { Link } from 'react-router-dom'
import subbiLogo from '../assets/subbi_ai_logo.png'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'

// ── Chat-preview (decoratief, niet interactief) ───────────────────────────────
function ChatVisual() {
  return (
    <div className="chatVisual">
      <div className="chatVisualHeader">
        <img src={subbiLogo} alt="" className="chatVisualAvatar" />
        <div>
          <p className="chatVisualName">Subbi</p>
          <p className="chatVisualSub">AI-subsidieassistent</p>
        </div>
      </div>
      <div className="chatVisualMessages">
        <div className="chatVisualBubble chatVisualBot">
          Goedemiddag! Ik ben Subbi. Waarmee kan ik je helpen met subsidies in Den Haag?
        </div>
        <div className="chatVisualBubble chatVisualUser">
          Welke subsidies zijn er voor een jongerenproject in Escamp?
        </div>
        <div className="chatVisualBubble chatVisualBot">
          Voor jongerenprojecten in Escamp zijn er meerdere regelingen beschikbaar. Ik zoek ze voor je op…
        </div>
      </div>
      <div className="chatVisualInput">
        <span>Stel een vraag over subsidies…</span>
        <div className="chatVisualSend" aria-hidden="true">↑</div>
      </div>
    </div>
  )
}

// ── Kaart-visual (decoratief) ─────────────────────────────────────────────────
function MapVisual() {
  const DISTRICTS = [
    'Centrum', 'Escamp', 'Scheveningen', 'Segbroek',
    'Haagse Hout', 'Laak', 'Loosduinen', 'Leidschenveen-Ypenburg',
  ]
  return (
    <div className="mapVisualCard">
      <p className="mapVisualLabel">8 stadsdelen</p>
      <div className="mapVisualGrid">
        {DISTRICTS.map(d => (
          <span key={d} className="mapVisualDistrict">{d}</span>
        ))}
      </div>
      <p className="mapVisualSub">Bekijk subsidiedata per wijk op de interactieve kaart</p>
    </div>
  )
}

// ── Pagina ────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>

        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="homeHero" aria-label="Introductie">
          <div className="homeHeroText">
            <p className="homeEyebrow">Gemeente Den Haag · KID-Platform</p>
            <h1 className="homeHeroTitle">Vind subsidies voor jouw project</h1>
            <p className="homeHeroLead">
              Subbi is de AI-assistent van de gemeente Den Haag. Stel vragen,
              ontdek beschikbare regelingen en dien digitaal in — alles in één plek.
            </p>
            <div className="homeCtas">
              <Link className="homeBtnPrimary" to="/chatpagina">Begin met chatten</Link>
              <Link className="homeBtnOutline" to="/stadsdelen">Bekijk de kaart</Link>
            </div>
          </div>
          <div className="homeHeroVisual" aria-hidden="true">
            <ChatVisual />
          </div>
        </section>

        {/* ── Feature 1: Chatbot ────────────────────────────────────── */}
        <section className="homeFeature" aria-label="AI-chatassistent">
          <div className="homeFeatureText">
            <p className="homeFeatureEyebrow">AI-assistent</p>
            <h2 className="homeFeatureTitle">Stel vragen, krijg direct antwoord</h2>
            <p className="homeFeatureLead">
              Subbi doorzoekt alle beschikbare regelingen van de gemeente Den Haag
              en geeft je een persoonlijk advies op basis van jouw stadsdeel,
              doelgroep en activiteit.
            </p>
            <ul className="homeFeatureList">
              <li>Subsidies zoeken op wijk en doelgroep</li>
              <li>Aanvraagvereisten en bijlagen checken</li>
              <li>Status van je aanvraag opvragen</li>
            </ul>
            <Link className="homeBtnPrimary" to="/chatpagina">Probeer Subbi →</Link>
          </div>
          <div className="homeFeatureVisual homeFeatureVisualGreen" aria-hidden="true">
            <div className="featureVisualInner">
              <div className="featureStatBlock">
                <span className="featureStatNumber">50+</span>
                <span className="featureStatLabel">Subsidieregelingen</span>
              </div>
              <div className="featureStatBlock">
                <span className="featureStatNumber">8</span>
                <span className="featureStatLabel">Stadsdelen</span>
              </div>
              <div className="featureStatBlock">
                <span className="featureStatNumber">100%</span>
                <span className="featureStatLabel">Digitaal aanvragen</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Feature 2: Kaart (omgekeerd) ─────────────────────────── */}
        <section className="homeFeature homeFeatureReversed homeFeatureTinted" aria-label="Stadsdelenkaart">
          <div className="homeFeatureVisual homeFeatureVisualLight" aria-hidden="true">
            <div className="featureVisualInner">
              <MapVisual />
            </div>
          </div>
          <div className="homeFeatureText">
            <p className="homeFeatureEyebrow">Interactieve kaart</p>
            <h2 className="homeFeatureTitle">Subsidies per stadsdeel in kaart</h2>
            <p className="homeFeatureLead">
              Bekijk op de kaart van Den Haag welke subsidies beschikbaar zijn
              in jouw wijk. Klik op een stadsdeel voor gedetailleerde statistieken
              en aanvraagcijfers.
            </p>
            <ul className="homeFeatureList">
              <li>Administratieve grenzen rechtstreeks van Open Data Den Haag</li>
              <li>Aanvragen per jaar en categorie inzichtelijk</li>
              <li>Toekenningspercentages per stadsdeel</li>
            </ul>
            <Link className="homeBtnPrimary" to="/stadsdelen">Bekijk de kaart →</Link>
          </div>
        </section>

        {/* ── Zo werkt het ──────────────────────────────────────────── */}
        <section className="homeSteps" aria-label="Stappen">
          <div className="homeStepsInner">
            <h2 className="homeStepsTitle">Zo werkt het</h2>
            <p className="homeStepsLead">Van aanvraag tot besluit in drie stappen.</p>
            <ol className="homeStepsList">
              {[
                { n: '1', t: 'Bekijk de stadsdelen', d: 'Vind alle informatie per stadsdeel van de gemeente Den Haag.' },
                { n: '2', t: 'Kies een subsidie', d: 'Begin met het vinden van je subsidie via ons interactieve keuzemenu.' },
                { n: '3', t: 'Selecteer en chat', d: 'Na je keuze ga naar de verwezen subsidieregeling van de keuzemenu en typ je daarna los met Subbi!' },
              ].map(({ n, t, d }) => (
                <li key={n} className="homeStep">
                  <span className="homeStepNumber">{n}</span>
                  <div>
                    <h3 className="homeStepTitle">{t}</h3>
                    <p className="homeStepText">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── CTA-banner ────────────────────────────────────────────── */}
        <section className="homeBanner" aria-label="Aan de slag">
          <div className="homeBannerInner">
            <h2 className="homeBannerTitle">Klaar om te beginnen?</h2>
            <p className="homeBannerLead">
              Subbi helpt je stap voor stap door het subsidieproces van de gemeente Den Haag.
              Gratis, direct beschikbaar, geen registratie nodig.
            </p>
            <Link className="homeBannerBtn" to="/chatpagina">Start nu met Subbi</Link>
          </div>
        </section>

      </main>
      <SiteFooter />
    </>
  )
}
