import { FormEvent, useRef, useState } from 'react'
import { Camera, Download, Mail, Video } from 'lucide-react'

const example = {
  brand: 'North Street Bakery',
  audience: 'Saturday brunch hosts',
  offer: 'Six rosemary rolls for the price of five this weekend.',
  action: 'Message us by Friday at 6 pm to reserve a box.',
}
const blank = { brand: '', audience: '', offer: '', action: '' }
const fields = [
  ['brand', 'Business name', 64],
  ['audience', 'Who is this for?', 120],
  ['offer', 'What are you offering?', 240],
  ['action', 'What should people do next?', 180],
] as const
const channels = [
  { title: 'Instagram', icon: Camera },
  { title: 'Short video', icon: Video },
  { title: 'Email', icon: Mail },
]

function draft(brief: typeof example) {
  const { brand, audience, offer, action } = brief
  return [
    [audience + ', this is for you.', offer, action, brand].join('\n\n'),
    ['0–3s • Show the product or service in use.', 'On screen: For ' + audience,
      '', '3–10s • Show one detail up close.', 'Voice: ' + offer,
      '', '10–15s • End on the name and next step.', 'On screen: ' + brand, 'Voice: ' + action].join('\n'),
    ['Subject: ' + brand + ' | ' + offer, '', 'Hello,', '',
      'A quick note for ' + audience + ':', offer, '', action, '', 'Thanks,', brand].join('\n'),
  ]
}

export default function CampaignKit() {
  const [brief, setBrief] = useState(blank)
  const [drafts, setDrafts] = useState<string[]>([])
  const [previous, setPrevious] = useState<typeof example | null>(null)
  const [selected, setSelected] = useState(0)
  const [edited, setEdited] = useState(false)
  const [message, setMessage] = useState('')
  const result = useRef<HTMLHeadingElement>(null)
  const text = useRef<HTMLTextAreaElement>(null)
  const valid = fields.every(([key]) => brief[key].trim())
  const changed = previous && fields.some(([key]) => previous[key] !== brief[key].trim())
  const ready = drafts.length === channels.length && drafts.every(item => item.trim().length > 0)

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return
    if (edited && !window.confirm('Replace all three edited drafts with new templates?')) return
    const clean = { brand: brief.brand.trim(), audience: brief.audience.trim(), offer: brief.offer.trim(), action: brief.action.trim() }
    setPrevious(clean)
    setDrafts(draft(clean))
    setSelected(0)
    setEdited(false)
    setMessage('Three drafts ready to review.')
    result.current?.focus()
  }

  function download() {
    const content = channels.map(({ title }, i) => title.toUpperCase() + '\n\n' + drafts[i]).join('\n\n---\n\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    link.download = 'campaign-kit.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1500)
    setMessage('Download requested for all three drafts.')
  }

  async function copy() {
    const snapshot = drafts[selected]
    try {
      await navigator.clipboard.writeText(snapshot)
      if (text.current?.value === snapshot) setMessage('Draft copied.')
    } catch {
      if (text.current?.value !== snapshot) return
      text.current.focus()
      text.current.select()
      setMessage('Select Copy on your device to copy the highlighted draft.')
    }
  }

  return (
    <section id="brief" className="max-w-6xl mx-auto px-4 sm:px-8 py-8 grid md:grid-cols-5 gap-5 items-start">
      <form onSubmit={generate} className="md:col-span-2 bg-white border shadow-sm rounded-2xl p-5 min-w-0">
        <div className="flex items-center flex-wrap gap-2 justify-between">
          <h2 className="font-bold text-xl">Your brief</h2>
          <button type="button" className="text-indigo-700 font-medium underline py-2"
            onClick={() => {
              if (fields.some(([key]) => brief[key]) && !window.confirm('Replace the form with a bakery example? Your existing drafts will stay.')) return
              setBrief(example)
              setMessage('Example loaded. Select Build drafts to continue.')
            }}>Try an example</button>
        </div>
        {fields.map(([key, label, max]) => (
          <label key={key} className="block font-medium my-4">{label}
            <input className="w-full p-3 mt-1 rounded-lg border border-slate-400 font-normal"
              name={key} maxLength={max} required value={brief[key]} placeholder={example[key]}
              onChange={event => { setBrief({ ...brief, [key]: event.target.value }); setMessage('') }} />
          </label>
        ))}
        <button disabled={!valid} className="w-full px-4 py-3 bg-indigo-700 disabled:bg-slate-500 rounded-lg font-semibold text-white">
          {previous ? 'Rebuild drafts' : 'Build drafts'}
        </button>
        <p className="mt-3 text-sm text-slate-600">Everything stays in this tab. Download your work before reloading.</p>
      </form>

      <div className="md:col-span-3 bg-white border shadow-sm rounded-2xl p-5 min-w-0">
        <h2 ref={result} tabIndex={-1} className="text-xl font-bold">Campaign kit</h2>
        {changed && <p className="my-3 bg-amber-50 border border-amber-300 rounded-lg p-3">Your brief changed. The drafts below still use the previous brief.</p>}
        {!drafts.length ? (
          <div className="py-4 text-slate-600">
            <p>Fill in all four fields, then select Build drafts.</p>
            {channels.map(({ title, icon: Icon }) => (
              <div key={title} className="flex gap-3 items-center p-4 mt-3 rounded-xl bg-indigo-50 text-indigo-900">
                <Icon size={20} aria-hidden="true" /> {title}
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap my-4 gap-2">
              {channels.map(({ title, icon: Icon }, index) => (
                <button key={title} aria-pressed={selected === index}
                  className="flex gap-2 items-center px-3 py-3 rounded-lg border aria-pressed:bg-indigo-950 aria-pressed:text-white"
                  onClick={() => { setSelected(index); setMessage('') }}>
                  <Icon size={17} aria-hidden="true" /> {title}
                </button>
              ))}
            </div>
            <label className="font-medium">Edit {channels[selected].title} draft
              <textarea ref={text} rows={10} className="w-full rounded-xl p-4 mt-2 border border-slate-400 font-normal"
                value={drafts[selected]} onChange={event => {
                  setDrafts(drafts.map((item, index) => selected === index ? event.target.value : item))
                  setEdited(true)
                  setMessage('')
                }} />
            </label>
            <p className="text-sm text-slate-600 mb-4">{drafts[selected].length} characters. Check prices and dates before posting.</p>
            <div className="flex gap-3 flex-wrap">
              <button disabled={!drafts[selected].trim()} className="px-4 py-3 border rounded-lg disabled:opacity-50" onClick={copy}>Copy draft</button>
              <button disabled={!ready} className="px-4 py-3 flex items-center gap-2 bg-indigo-700 rounded-lg text-white disabled:bg-slate-500" onClick={download}>
                <Download aria-hidden="true" size={18} /> Download all
              </button>
            </div>
            {!ready && <p className="mt-3">Fill every draft before exporting the kit.</p>}
          </>
        )}
        <p role="status" className="mt-3 text-indigo-900">{message}</p>
      </div>
    </section>
  )
}
