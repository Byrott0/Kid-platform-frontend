import SiteFooter from '../components/layout/SiteFooter.jsx'
import SiteHeader from '../components/layout/SiteHeader.jsx'
import HeroSection from '../components/home/HeroSection.jsx'
import HighlightsSection from '../components/home/HighlightsSection.jsx'
import StepsSection from '../components/home/StepsSection.jsx'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="appMain">
        <HeroSection />
        <HighlightsSection />
        <StepsSection />
      </main>
      <SiteFooter />
    </>
  )
}
