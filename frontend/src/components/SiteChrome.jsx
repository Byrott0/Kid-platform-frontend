import { Link, useLocation } from 'react-router-dom'
import denHaagLogo from '../assets/dhbargemeente.png'

const DISTRICTS = [
  { id: 'centrum', name: 'Centrum' },
  { id: 'escamp', name: 'Escamp' },
  { id: 'laak', name: 'Laak' },
  { id: 'scheveningen', name: 'Scheveningen' },
  { id: 'segbroek', name: 'Segbroek' },
  { id: 'haagse-hout', name: 'Haagse Hout' },
  { id: 'loosduinen', name: 'Loosduinen' },
  { id: 'leidschenveen-ypenburg', name: 'Leidschenveen-Ypenburg' },
]

function NavLink({ to, children, matchPrefix = false }) {
  const location = useLocation()
  const isActive = matchPrefix ? location.pathname.startsWith(to) : location.pathname === to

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
          <img
            className="siteBrandLogo"
            src={denHaagLogo}
            alt="Gemeente Den Haag"
          />
          <div className="siteBrandText">
            <span className="siteBrandTitle">Subbi — AI-subsidieassistent</span>
            <span className="siteBrandSub">KID-Platform · Gemeente Den Haag</span>
          </div>
        </Link>

        <nav className="siteNav" aria-label="Hoofdnavigatie">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/chatpagina">Chatbot</NavLink>
          <div className="navDropdown">
            <NavLink to="/stadsdelen" matchPrefix>
              Stadsdelen
            </NavLink>
            <div
              className="districtNavMenu"
              role="menu"
              aria-label="Stadsdelen subpagina's"
            >
              <div className="districtNavMenuHeader">
                <span className="districtNavEyebrow">Gemeente Den Haag</span>
                <strong>Ga direct naar een stadsdeel</strong>
              </div>
              <div className="districtNavGrid">
                {DISTRICTS.map((district) => (
                  <Link
                    key={district.id}
                    className="districtNavLink"
                    to={`/stadsdelen/${district.id}`}
                    role="menuitem"
                  >
                    <span>{district.name}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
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
