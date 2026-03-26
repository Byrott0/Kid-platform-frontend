import { Link } from 'react-router-dom'

export default function SiteHeader() {
  return (
    <header className="siteHeader">
      <div className="siteHeaderInner">
        <Link className="siteBrand" to="/">
          <span className="siteBrandTitle">KID-PLATFORM</span>
          <span className="siteBrandSub">Subsidiesysteem · Gemeente Den Haag</span>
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
