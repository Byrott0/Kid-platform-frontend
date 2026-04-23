import { Link } from 'react-router-dom'

function SiteHeader() {
  return (
    <header className="siteHeader">
      <div className="siteHeaderInner">
        <Link className="siteBrand" to="/">
          <span className="siteBrandTitle">Subbi - Jouw AI-subsidieassistent</span>
          <span className="siteBrandSub">KID-Platform · Gemeente Den Haag</span>
        </Link>

        <nav className="siteNav" aria-label="Hoofdnavigatie">
          <Link className="navLink" to="/">
            Home
          </Link>
        </nav>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="siteFooter">
      <div className="siteFooterInner">
        <p className="footerText">
          © {new Date().getFullYear()} KID-Platform: Subbi · Groep-D & Gemeente Den Haag. Alle rechten voorbehouden.
        </p>
      </div>
    </footer>
  )
}

function HighlightCard({ title, description }) {
  return (
    <article className="card">
      <h2 className="cardTitle">{title}</h2>
      <p className="cardText">{description}</p>
    </article>
  )
}

function Step({ number, title, description }) {
  return (
    <li className="step">
      <div className="stepNumber" aria-hidden="true">
        {number}
      </div>
      <div className="stepBody">
        <h3 className="stepTitle">{title}</h3>
        <p className="stepText">{description}</p>
      </div>
    </li>
  )
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="appMain">
        <section className="heroSection" aria-label="Introductie">
          <div className="heroInner">
            <h1>Subbi</h1>
            <p className="heroLead">
              Een AI-assistent die je helpt bij het vinden, aanvragen en volgen van subsidies. Eenvoudig, snel en overzichtelijk.
            </p>

            <div className="heroActions">
              <a className="primaryButton" href="#stappen">
                Zo werkt het
              </a>
              <a className="secondaryButton" href="#hoogtepunten">
                Begin met chatten
              </a>
            </div>
          </div>
        </section>

        <section className="section" id="hoogtepunten" aria-label="Hoogtepunten">
          <div className="sectionInner">
            <div className="sectionHeader">
              <h2>In één plek geregeld</h2>
              <p>
                Alles wat je nodig hebt rondom subsidieaanvragen, overzichtelijk en
                transparant.
              </p>
            </div>

            <div className="cardGrid" role="list">
              <div role="listitem">
                <HighlightCard
                  title="Subsidies vinden"
                  description="Vind beschikbare subsidies en lees voorwaarden in één overzicht."
                />
              </div>
              <div role="listitem">
                <HighlightCard
                  title="Aanvragen indienen"
                  description="Start een aanvraag, upload bijlagen en verstuur alles digitaal."
                />
              </div>
              <div role="listitem">
                <HighlightCard
                  title="Status volgen"
                  description="Volg de voortgang en ontvang duidelijke updates over vervolgstappen."
                />
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="stappen" aria-label="Stappen">
          <div className="sectionInner">
            <div className="sectionHeader">
              <h2>Zo werkt het</h2>
              <p>Van aanvraag tot besluit, in duidelijke stappen.</p>
            </div>

            <ol className="steps">
              <Step
                number="1"
                title="Kies een subsidie"
                description="Bekijk de regeling en controleer of je aanvraag past bij de voorwaarden."
              />
              <Step
                number="2"
                title="Vul je aanvraag in"
                description="Voeg de benodigde gegevens toe en upload je documenten."
              />
              <Step
                number="3"
                title="Verstuur en volg"
                description="Dien in en volg de statusupdates tot het besluit is genomen."
              />
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

