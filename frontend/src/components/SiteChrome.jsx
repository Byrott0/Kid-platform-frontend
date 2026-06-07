import { Link, useLocation } from 'react-router-dom'
import denHaagLogo from '../assets/gemeentebubblemessage.png'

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
        <div className="footerBrand">
          <p className="footerBrandTitle">Subbi — AI-subsidieassistent</p>
          <p className="footerBrandText">
            Een digitale assistent van de gemeente Den Haag die inwoners en
            organisaties helpt bij het vinden en aanvragen van subsidies.
          </p>
        </div>
        <div className="footerCol">
          <h4>Navigatie</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/chatpagina">Chatbot</Link></li>
            <li><Link to="/stadsdelen">Stadsdelen</Link></li>
          </ul>
        </div>
        <div className="footerCol">
          <h4>Gemeente Den Haag</h4>
          <ul>
            <li>
              <a href="https://www.denhaag.nl/" target="_blank" rel="noreferrer">
                denhaag.nl
              </a>
            </li>
            <li>
              <a href="https://www.denhaag.nl/subsidies" target="_blank" rel="noreferrer">
                Subsidieloket
              </a>
            </li>
            <li>
              <a href="https://den-haag-opendata.opendatasoft.com" target="_blank" rel="noreferrer">
                Open Data
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footerBottom">
        <p className="footerText">
          © {new Date().getFullYear()} KID-Platform: Subbi-AI · Groep-D van{' '}
          <a href="https://www.dehaagsehogeschool.nl/" target="_blank" rel="noreferrer" className="footerLink">
            De Haagse Hogeschool
          </a>
          . Alle rechten voorbehouden.
        </p>
      </div>
    </footer>
  )
}
