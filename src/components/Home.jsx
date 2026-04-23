import { Link } from 'react-router-dom'
import schoolLogoPlaceholder from '../assets/haagsebgremove.png'
import denHaagLogoPlaceholder from '../assets/dhbargemeente.png'

import { SiteFooter, SiteHeader } from './SiteChrome.jsx'

function PartnerLogoBar() {
  return (
    <section className="logoBar" aria-label="Partners">
      <div className="logoBarInner">
        <p className="logoBarLabel">     </p>
        <div className="logoBarRow">
          <img
            className="logoImage"
            src={schoolLogoPlaceholder}
            alt="School logo"
            loading="lazy"
          />
          <img
            className="logoImage"
            src={denHaagLogoPlaceholder}
            alt="Gemeente Den Haag logo"
            loading="lazy"
          />
        </div>
      </div>
    </section>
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
            <div className="heroStack">
              <h1>Subbi</h1>
              <p className="heroLead">
                Een AI-assistent die je helpt bij het vinden, aanvragen en volgen van subsidies. Eenvoudig, snel en overzichtelijk.
              </p>

              <div className="heroActions">
                <Link className="primaryButton" to="/stadsdelen">
                Bekijk stadsdelenkaart
                </Link>
                <Link className="secondaryButton" to="/chatpagina">
                  Begin met chatten
                </Link>
              </div>
            </div>

            <div className="heroShowcase" id="showcase" aria-label="Voorbeeldscherm">
              <div className="showcaseFrame">
                <div className="showcaseTopBar" aria-hidden="true">
                  <span className="showcaseDot" />
                  <span className="showcaseDot" />
                  <span className="showcaseDot" />
                </div>
                <div className="showcaseBody">
                  <div className="showcaseMockHeader" />
                  <div className="showcaseMockLine" />
                  <div className="showcaseMockLine" />
                  <div className="showcaseMockGrid" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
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
                  title="Subsidieoverzicht"
                  description="Vind subsidies in de map van Den Haag en de voorwaarden in één overzicht."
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
      <PartnerLogoBar />
      <SiteFooter />
    </>
  )
}

