export default function SiteFooter() {
  return (
    <footer className="siteFooter">
      <div className="siteFooterInner">
        <p className="footerText">
          © {new Date().getFullYear()} KID-PLATFORM Subsidiesysteem · Gemeente Den Haag
        </p>
      </div>
    </footer>
  )
}
