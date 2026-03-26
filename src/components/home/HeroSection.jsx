export default function HeroSection() {
  return (
    <section className="heroSection" aria-label="Introductie">
      <div className="heroInner">
        <h1>KID-PLATFORM Subsidiesysteem</h1>
        <p className="heroLead">
          Een overzichtelijk platform voor subsidieaanvragen en statusupdates binnen
          de Gemeente Den Haag.
        </p>

        <div className="heroActions">
          <a className="primaryButton" href="#stappen">
            Zo werkt het
          </a>
          <a className="secondaryButton" href="#hoogtepunten">
            Wat je kunt doen
          </a>
        </div>
      </div>
    </section>
  )
}
