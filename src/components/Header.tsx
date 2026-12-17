import { Zap } from 'lucide-react'

export default function Header() {
  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex justify-between items-center flex-wrap gap-3">
        <a className="text-lg font-bold inline-flex items-center gap-1" href="#top">
          <Zap aria-hidden="true" className="text-indigo-700" /> Campaign Relay
        </a>
        <a href="#brief" className="text-indigo-700 font-semibold py-2">Open editor ↓</a>
      </div>
    </header>
  )
}
