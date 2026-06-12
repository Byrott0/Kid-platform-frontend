import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import '../Home.css'
import subbiLogo from '../assets/subbi_ai_logo.png'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'
import Reveal from './Reveal.jsx'
import InView from './InView.jsx'
import {
  usePrefersReducedMotion,
  useInView,
  useCountUp,
  useTilt,
  useParallax,
} from '../hooks/useMotion.js'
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

/* ── Scroll-progress indicator (onder de gele lijn) ────────────────────── */
function ScrollProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      bar.style.transform = `scaleX(${p.toFixed(4)})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="scrollProgress" aria-hidden="true">
      <div ref={barRef} className="scrollProgressBar" />
    </div>
  )
}

/* ── Zwevende chat-card in de hero (live sequence + tilt) ──────────────── */
const HERO_MESSAGES = [
  { role: 'bot', text: 'Goedemiddag! Ik ben Subbi. Waarmee kan ik je helpen?' },
  { role: 'user', text: 'Welke subsidies zijn er voor een jongerenproject in Escamp?' },
  { role: 'bot', text: 'Goede vraag — ik vond 3 passende regelingen voor jongeren in Escamp.' },
]

function HeroChatCard() {
  const reduced = usePrefersReducedMotion()
  const cardRef = useRef(null)
  useTilt(cardRef, { max: 4 })

  const [shown, setShown] = useState(reduced ? HERO_MESSAGES.length : 0)
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    if (reduced) { setShown(HERO_MESSAGES.length); setTyping(false); return }

    setShown(0)
    setTyping(false)
    const timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))

    at(450, () => setShown(1))            // bot-begroeting
    at(1150, () => setTyping(true))       // gebruiker "typt"
    at(2150, () => { setTyping(false); setShown(2) })
    at(2850, () => setTyping(true))       // Subbi "denkt na"
    at(3950, () => { setTyping(false); setShown(3) })

    return () => timers.forEach(clearTimeout)
  }, [reduced])

  return (
    <div className="heroChat">
      <div className="heroChatGlow" aria-hidden="true" />
      <div className="heroChatCard" ref={cardRef} aria-hidden="true">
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
          {HERO_MESSAGES.slice(0, shown).map((m, i) => (
            <div
              key={i}
              className={`bubble bubbleIn ${m.role === 'bot' ? 'bubbleBot' : 'bubbleUser'}`}
            >
              {m.text}
            </div>
          ))}
          {typing && (
            <div className="bubble bubbleBot bubbleTyping bubbleIn">
              <span className="typingDots"><i /><i /><i /></span>
            </div>
          )}
        </div>

        <div className="heroChatInput">
          <span>Stel een vraag over subsidies…</span>
          <span className="heroChatSend"><ArrowRight size={16} /></span>
        </div>
      </div>
    </div>
  )
}

/* ── Chat-preview in browser-frame (loopt wanneer in beeld) ────────────── */
const PREVIEW_CHIPS = [
  'Jeugd & jongeren — buurtinitiatief',
  'Cultuur & talentontwikkeling',
  'Sport in de wijk',
]

function BrowserChatPreview() {
  const reduced = usePrefersReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: false, threshold: 0.3 })

  const [typing, setTyping] = useState(false)
  const [chips, setChips] = useState(reduced ? PREVIEW_CHIPS.length : 0)

  useEffect(() => {
    if (reduced) { setChips(PREVIEW_CHIPS.length); setTyping(false); return }
    if (!inView) return

    let timers = []
    let stopped = false
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))

    const run = () => {
      if (stopped) return
      setChips(0)
      setTyping(true)
      at(1300, () => setTyping(false))
      PREVIEW_CHIPS.forEach((_, i) => at(1300 + i * 260, () => setChips(i + 1)))
      // herstart de loop zolang de sectie in beeld is
      at(1300 + PREVIEW_CHIPS.length * 260 + 3200, () => {
        if (!stopped) run()
      })
    }
    run()

    return () => { stopped = true; timers.forEach(clearTimeout) }
  }, [inView, reduced])

  return (
    <div className="browserFrame" ref={ref} aria-hidden="true">
      <div className="browserBar">
        <span className="browserDots"><i /><i /><i /></span>
        <span className="browserUrl">subbi.denhaag.nl/chat</span>
      </div>
      <div className="browserBody">
        <div className="bubble bubbleBot">
          Voor jongerenprojecten in Escamp vond ik 3 passende regelingen.
        </div>
        {typing && (
          <div className="bubble bubbleBot bubbleTyping bubbleIn">
            <span className="typingDots"><i /><i /><i /></span>
          </div>
        )}
        <div className="previewOptions">
          {PREVIEW_CHIPS.slice(0, chips).map((chip) => (
            <span key={chip} className="previewOption bubbleIn">{chip}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Eén stat met count-up ─────────────────────────────────────────────── */
function StatCounter({ value, label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.4 })
  const match = String(value).match(/^(\d+)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : ''
  const display = useCountUp(target, { start: inView, duration: 1200 })

  return (
    <div className="homeStatItem" ref={ref}>
      <span className="homeStatValue">{display}{suffix}</span>
      <span className="homeStatLabel">{label}</span>
    </div>
  )
}

/* ── Sier-nummer met parallax-offset ───────────────────────────────────── */
function GhostNumber({ value, speed }) {
  const ref = useParallax(speed)
  return (
    <span className="stepGhostNumber" ref={ref} aria-hidden="true">{value}</span>
  )
}

export default function Home() {
  const patternRef = useParallax(0.05)

  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main className="homeMain">

        {/* ── 1. Hero ─────────────────────────────────────────────────── */}
        <section className="hero" aria-label="Introductie">
          <div className="heroPattern" ref={patternRef} aria-hidden="true" />
          <div className="heroInner">
            <InView className="heroText stagger">
              <p className="eyebrow">Gemeente Den Haag · KID-Platform</p>
              <h1 className="heroTitle">Vind subsidies voor jouw project</h1>
              <p className="heroLead">
                Subbi is de AI-assistent van de gemeente Den Haag. Stel je vraag en
                ontdek welke regelingen bij jou passen en dien digitaal in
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
            </InView>

            <Reveal className="heroVisual" delay={360}>
              <HeroChatCard />
            </Reveal>
          </div>
        </section>

        {/* ── 2. Stats-band ───────────────────────────────────────────── */}
        <section className="statsBand" aria-label="In cijfers">
          <InView className="statsInner stagger">
            {STATS.map(({ value, label }) => (
              <StatCounter key={label} value={value} label={label} />
            ))}
          </InView>
        </section>

        {/* ── 3. AI-assistent ─────────────────────────────────────────── */}
        <section className="split" aria-label="AI-assistent">
          <div className="splitInner">
            <InView className="splitText stagger">
              <p className="eyebrow">
                <Sparkles size={15} /> AI-assistent
              </p>
              <h2 className="splitTitle">Stel een vraag, krijg direct antwoord</h2>
              <p className="splitLead">
                Subbi doorzoekt alle beschikbare regelingen van de gemeente Den Haag
                en geeft persoonlijk advies op basis van jouw stadsdeel, doelgroep
                en activiteit.
              </p>
              <InView as="ul" className="featureList staggerFast">
                {AI_FEATURES.map(({ Icon, text }) => (
                  <li key={text}>
                    <span className="featureIcon"><Icon size={18} /></span>
                    {text}
                  </li>
                ))}
              </InView>
              <Link className="textLink" to="/chatpagina">
                Probeer Subbi <ArrowRight size={17} />
              </Link>
            </InView>

            <Reveal className="splitVisual" delay={120}>
              <BrowserChatPreview />
            </Reveal>
          </div>
        </section>

        {/* ── 4. Stadsdelen + kaart ───────────────────────────────────── */}
        <section className="districts" aria-label="Stadsdelen">
          <div className="districtsInner">
            <div className="districtsGridWrap">
              <p className="districtsLabel">
                <MapPin size={15} /> 8 stadsdelen
              </p>
              <InView className="districtsGrid staggerFast">
                {DISTRICTS.map(({ id, name }) => (
                  <Link key={id} to={`/stadsdelen/${id}`} className="districtTile">
                    <span className="districtTileName">{name}</span>
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </InView>
            </div>

            <InView className="districtsText stagger">
              <p className="eyebrow">Interactieve kaart</p>
              <h2 className="splitTitle">Subsidies per stadsdeel in kaart</h2>
              <p className="splitLead">
                Bekijk op de kaart van Den Haag welke subsidies in jouw wijk
                beschikbaar zijn. Klik op een stadsdeel voor gedetailleerde
                statistieken en aanvraagcijfers.
              </p>
              <InView as="ul" className="featureList featureListPlain staggerFast">
                {MAP_FEATURES.map((text) => (
                  <li key={text}>
                    <span className="featureCheck">
                      <Check size={16} className="drawIcon" />
                    </span>
                    {text}
                  </li>
                ))}
              </InView>
              <Link className="btn btnPrimary" to="/stadsdelen">
                Bekijk de kaart <ArrowRight size={18} />
              </Link>
            </InView>
          </div>
        </section>

        {/* ── 5. Zo werkt het ─────────────────────────────────────────── */}
        <section className="steps" aria-label="Zo werkt het">
          <div className="stepsInner">
            <InView className="stepsHead stagger">
              <p className="eyebrow">In drie stappen</p>
              <h2 className="splitTitle">Zo werkt het</h2>
              <p className="splitLead">Van aanvraag tot besluit, helder begeleid door Subbi.</p>
            </InView>
            <InView className="stepsGrid staggerFast">
              {STEPS.map(({ n, title, text }, i) => (
                <article className="stepCard" key={n}>
                  <GhostNumber value={n} speed={-0.05 - i * 0.015} />
                  <div className="stepCardBody">
                    <h3 className="stepCardTitle">{title}</h3>
                    <p className="stepCardText">{text}</p>
                  </div>
                </article>
              ))}
            </InView>
          </div>
        </section>

        {/* ── 6. CTA-banner ───────────────────────────────────────────── */}
        <section className="cta" aria-label="Aan de slag">
          <div className="ctaGlow" aria-hidden="true" />
          <div className="ctaGrid" aria-hidden="true" />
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
