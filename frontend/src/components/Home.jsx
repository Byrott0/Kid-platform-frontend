import { Link } from 'react-router-dom'
import schoolLogoPlaceholder from '../assets/haagsebgremove.png'
import denHaagLogoPlaceholder from '../assets/dhbargemeente.png'
import subbiLogo from '../assets/ooievaarbot.png'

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

function PromptPreview() {
  return (
    <div className="heroShowcase" id="showcase" aria-label="Voorbeeld van Subbi-chat">
      <div className="promptPreview">
        <div className="promptPreviewHeader">
          <img className="promptPreviewLogo" aria-hidden="true" src={subbiLogo} alt="Subbi logo" />
          <div>
            <p className="promptPreviewName">Subbi</p>
            <p className="promptPreviewStatus">AI-subsidieassistent</p>
          </div>
        </div>

        <div className="promptPreviewBody">
          <div className="previewMessage userPreview">
            Welke subsidie past bij een jongerenproject in Escamp?
          </div>
          <div className="previewMessage assistantPreview">
            Ik kan je helpen zoeken op stadsdeel, doelgroep en activiteit. Voor een
            jongerenproject kijk ik eerst naar lokale regelingen, voorwaarden en
            benodigde documenten.
          </div>
        </div>

        <div className="promptSuggestionGrid" aria-label="Voorbeeldprompts">
          <span>Vind subsidies in mijn wijk</span>
          <span>Check mijn aanvraag</span>
          <span>Welke bijlagen heb ik nodig?</span>
        </div>

        <div className="promptInputPreview">
          <span>Vraag Subbi iets over subsidies...</span>
          <div className="promptSendPreview" aria-hidden="true">
            ↑
          </div>
        </div>
      </div>
    </div>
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

            <PromptPreview />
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

