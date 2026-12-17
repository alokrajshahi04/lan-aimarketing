import { Send } from 'lucide-react'
import CampaignKit from './components/CampaignKit'

export default function App() {
  return <div className="min-h-screen bg-[#f3f6fd] text-[#1a2440]">
    <header className="border-b border-[#dce3f0] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-7">
        <div className="flex items-center gap-3 text-lg font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#253fd8] text-white"><Send size={17} aria-hidden /></span>
          Campaign Relay
        </div>
        <span className="rounded-full border border-[#dce3f0] px-3 py-1 text-xs font-semibold text-[#465476]">LOCAL WORKSPACE</span>
      </div>
    </header>
    <main>
      <section className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pb-5 pt-8 sm:px-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#253fd8]">Brief to handoff</p>
          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">Ship the right draft.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#465476] sm:text-base">Write one brief, check the copy and link for each channel, then hand off what’s ready.</p>
        </div>
        <p className="text-sm font-medium text-[#465476]">Instagram caption · short-video shot list · email</p>
      </section>
      <CampaignKit />
    </main>
    <footer className="mx-auto max-w-7xl px-4 pb-6 text-xs leading-relaxed text-[#465476] sm:px-7">Drafts are stored locally on this browser, not encrypted or synced. Use public links and material you can share. Relay does not publish posts.</footer>
  </div>
}
