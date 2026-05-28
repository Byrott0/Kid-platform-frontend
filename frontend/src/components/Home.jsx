import { Link } from 'react-router-dom'
import { SiteFooter, SiteHeader } from './SiteChrome.jsx'

const HIGHLIGHTS = [
  {
    title: 'Subsidieoverzicht',
    description:
      'Bekijk alle beschikbare subsidies per stadsdeel op de interactieve kaart van Den Haag.',
  },
  {
    title: 'Aanvragen indienen',
    description:
      'Start een aanvraag, upload bijlagen en verstuur alles digitaal via de chatassistent.',
  },
  {
    title: 'Status volgen',
    description:
      'Ontvang duidelijke updates over vervolgstappen en de voortgang van je aanvraag.',
  },
]

const STEPS = [
  {
    number: '1',
    title: 'Kies een subsidie',
    description:
      'Bekijk de regeling en controleer of je aanvraag past bij de voorwaarden.',
  },
  {
    number: '2',
    title: 'Vul je aanvraag in',
    description:
      'Voeg de benodigde gegevens toe en upload je documenten.',
  },
  {
    number: '3',
    title: 'Verstuur en volg',
    description:
      'Dien in en volg de statusupdates tot het besluit is genomen.',
  },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="appMain">

        {/* Hero */}
        <section className="heroSection" aria-label="Introductie">
          <div className="heroInner">
            <p className="heroEyebrow">Gemeente Den Haag · KID-Platform</p>
            <h1>Vind en vraag subsidies aan</h1>
            <p className="heroLead">
              Subbi helpt inwoners en organisaties bij het vinden, aanvragen en volgen van
              subsidies — eenvoudig, snel en overzichtelijk.
            </p>
            <div className="heroActions">
              <Link className="primaryButton" to="/chatpagina">
                Begin met chatten
              </Link>
              <Link className="secondaryButton" to="/stadsdelen">
                Bekijk stadsdelenkaart
              </Link>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="section" id="hoogtepunten" aria-label="Mogelijkheden">
          <div className="sectionInner">
            <h2 className="sectionTitle">In één plek geregeld</h2>
            <p className="sectionLead">
              Alles wat je nodig hebt rondom subsidieaanvragen, overzichtelijk en transparant.
            </p>
            <div className="cardGrid">
              {HIGHLIGHTS.map(({ title, description }) => (
                <article key={title} className="card">
                  <h3 className="cardTitle">{title}</h3>
                  <p className="cardText">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="section sectionAlt" id="stappen" aria-label="Stappen">
          <div className="sectionInner">
            <h2 className="sectionTitle">Zo werkt het</h2>
            <p className="sectionLead">Van aanvraag tot besluit, in duidelijke stappen.</p>
            <ol className="steps">
              {STEPS.map(({ number, title, description }) => (
                <li key={number} className="step">
                  <span className="stepNumber" aria-hidden="true">{number}</span>
                  <div className="stepBody">
                    <h3 className="stepTitle">{title}</h3>
                    <p className="stepText">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

      </main>
      <SiteFooter />
    </>
  )
}
