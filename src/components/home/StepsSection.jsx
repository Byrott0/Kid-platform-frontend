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

export default function StepsSection() {
  return (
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
  )
}
