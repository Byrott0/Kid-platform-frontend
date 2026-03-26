function HighlightCard({ title, description }) {
  return (
    <article className="card">
      <h2 className="cardTitle">{title}</h2>
      <p className="cardText">{description}</p>
    </article>
  )
}

export default function HighlightsSection() {
  return (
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
  )
}
