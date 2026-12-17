import Header from './components/Header'
import Hero from './components/Hero'
import CampaignKit from './components/CampaignKit'
import Footer from './components/Footer'

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-950">
      <Header />
      <main>
        <Hero />
        <CampaignKit />
      </main>
      <Footer />
    </div>
  )
}
