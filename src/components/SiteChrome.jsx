import { Link, useLocation } from 'react-router-dom'

function NavLink({ to, children }) {
  const location = useLocation()
  const isActive = location.pathname === to

  return (
    <Link className="navLink" to={to} aria-current={isActive ? 'page' : undefined}>
      {children}
    </Link>
  )
}

export function SiteHeader() {
  return (
    <header className="siteHeader">
      <div className="siteHeaderInner">
        <Link className="siteBrand" to="/">
          <span className="siteBrandTitle">Subbi - Jouw AI-subsidieassistent</span>
          <span className="siteBrandSub">KID-Platform · Gemeente Den Haag</span>
        </Link>

        <nav className="siteNav" aria-label="Hoofdnavigatie">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/chatpagina">Chatbot</NavLink>
          <NavLink to="/stadsdelen">Stadsdelen</NavLink> 
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="siteFooter">
      <div className="siteFooterInner">
        <p className="footerText">
          © {new Date().getFullYear()} KID-Platform: Subbi · Groep-D &{' '}
          <a
            href="https://www.denhaag.nl/"
            target="_blank"
            rel="noreferrer"
            className="footerLink"
          >
            Gemeente Den Haag
          </a>
          . Alle rechten voorbehouden.
        </p>
      </div>
    </footer>
  )
}
