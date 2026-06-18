import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import denHaagLogo from '../assets/gemeentebubblemessage.png'
import { ArrowRight } from './icons.jsx'
import { ThemeToggle } from '../theme.jsx'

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
  const isActive = matchPrefix
    ? location.pathname.startsWith(to)
    : location.pathname === to

  return (
    <Link className="navLink" to={to} aria-current={isActive ? 'page' : undefined}>
      {children}
    </Link>
  )
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        // Hysterese rond 40px zodat de class niet flikkert.
        setScrolled((prev) => {
          const y = window.scrollY
          if (!prev && y > 40) return true
          if (prev && y < 24) return false
          return prev
        })
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <header className={`siteHeader${scrolled ? ' isScrolled' : ''}`}>
      <div className="siteHeaderInner">
        <Link className="siteBrand" to="/">
          <img className="siteBrandLogo" src={denHaagLogo} alt="Gemeente Den Haag" />
          <span className="siteBrandText">
          </span>
        </Link>

        <nav className="siteNav" aria-label="Hoofdnavigatie">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/chatpagina">Chatbot</NavLink>
          <div className="navDropdown">
            <NavLink to="/stadsdelen" matchPrefix>Stadsdelen Overzicht</NavLink>
            <div className="districtNavMenu" role="menu" aria-label="Stadsdelen subpagina's">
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
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="siteFooter">
      <div className="siteFooterInner">
        <div className="footerGrid">
          <div className="footerBrand">
            <img className="footerLogo" src={denHaagLogo} alt="Gemeente Den Haag" />
            <p className="footerBrandText">
              Subbi helpt inwoners en organisaties bij het vinden, aanvragen en
              volgen van subsidies van de gemeente Den Haag.
            </p>
          </div>

          <nav className="footerCol" aria-label="Navigatie">
            <h4>Navigatie</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/chatpagina">Chatbot</Link></li>
              <li><Link to="/stadsdelen">Stadsdelen</Link></li>
            </ul>
          </nav>

          <nav className="footerCol" aria-label="Gemeente Den Haag">
            <h4>Gemeente Den Haag</h4>
            <ul>
              <li>
                <a href="https://www.denhaag.nl/" target="_blank" rel="noreferrer">
                  denhaag.nl
                </a>
              </li>
              <li>
                <a href="https://www.denhaag.nl/nl/subsidies/" target="_blank" rel="noreferrer">
                  Subsidieloket
                </a>
              </li>
              <li>
                <a href="https://den-haag-opendata.opendatasoft.com" target="_blank" rel="noreferrer">
                  Open Data Den Haag
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footerBottom">
          <p className="footerDisclaimer">
            Proof of concept — Innovative Data Visualisation
          </p>
          <p className="footerCopy">
            © {new Date().getFullYear()} KID-Platform: Subbi · Groep-D &amp;{' '}
            <a href="https://www.dehaagsehogeschool.nl/" target="_blank" rel="noreferrer" className="footerLink">
              De Haagse Hogeschool
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
