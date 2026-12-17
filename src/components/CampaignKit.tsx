import { type FormEvent, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Check, ClipboardCheck, FlaskConical, Link2 } from 'lucide-react'
import { blank, type Brief, type ChannelDraft, channels, channelReady, checks, handoff, makeDrafts, sample, trackedLink } from '../lib/relay'

const fields = [
  ['brand', 'Campaign name', 64],
  ['audience', 'Who is it for?', 120],
  ['offer', 'What are you offering?', 240],
  ['action', 'What should they do?', 180],
  ['destination', 'Destination URL (optional)', 1800],
] as const

const required = fields.filter(([key]) => key !== 'destination')

export default function CampaignKit() {
  const [brief, setBrief] = useState<Brief>(blank)
  const [snapshot, setSnapshot] = useState<Brief | null>(null)
  const [drafts, setDrafts] = useState<ChannelDraft[]>([])
  const [synthetic, setSynthetic] = useState(false)
  const [selected, setSelected] = useState(0)
  const [notice, setNotice] = useState('')
  const [hasEdits, setHasEdits] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const result = useRef<HTMLHeadingElement>(null)
  const valid = required.every(([key]) => brief[key].trim())
  const pending = !!snapshot && fields.some(([key]) => snapshot[key] !== brief[key].trim())
  const channel = channels[selected]
  const ready = drafts.filter(channelReady).length
  const current = drafts[selected]

  function build(next: Brief, fictional = false) {
    const clean = Object.fromEntries(fields.map(([key]) => [key, next[key].trim()])) as Brief
    try { trackedLink(clean.destination, channels[0], clean.brand) }
    catch { setNotice('Use a full HTTPS destination URL without login details, or leave it empty.'); return }
    if (hasEdits && !window.confirm('Replace your edited drafts and review checks?')) return
    setSnapshot(clean); setSynthetic(fictional); setDrafts(makeDrafts(clean)); setSelected(0); setHasEdits(false)
    setNotice(fictional ? 'Fictional example loaded. Review each channel before exporting.' : 'Drafts ready. Review each channel before exporting.')
    requestAnimationFrame(() => result.current?.focus())
  }

  function edit(text: string) {
    setDrafts(old => old.map((item, i) => selected === i ? { text, reviewed: checks.map(() => false) } : item))
    setNotice('Edited draft. Review checks were cleared for this channel.')
    setHasEdits(true)
  }

  function check(index: number, value: boolean) {
    setDrafts(old => old.map((draft, i) => i === selected ? { ...draft, reviewed: draft.reviewed.map((done, j) => j === index ? value : done) } : draft))
    setNotice('')
    setHasEdits(true)
  }

  async function copyDraft() {
    if (!current) return
    try { await navigator.clipboard.writeText(current.text); setNotice('Copied this draft.') }
    catch { area.current?.focus(); area.current?.select(); setNotice('Clipboard unavailable. Select Copy to copy the highlighted draft.') }
  }

  function download() {
    if (!snapshot || pending || ready !== channels.length) return
    const output = handoff(snapshot, drafts, synthetic)
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }))
    link.href = url; link.download = 'campaign-relay-handoff.txt'; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Campaign handoff downloaded.')
  }

  return <section id="brief" className="mx-auto grid max-w-6xl items-start gap-4 px-4 py-6 md:grid-cols-[0.8fr_1.2fr] sm:px-7">
    <form onSubmit={(event: FormEvent) => { event.preventDefault(); if (valid) build(brief, fields.every(([key]) => brief[key].trim() === sample[key])) }}
      className="min-w-0 rounded-3xl border border-[#c8d0bc] bg-[#fcfff7] p-5 shadow-sm">
      <p className="font-mono text-xs font-semibold tracking-widest text-[#40563b]">01 / ONE SOURCE OF TRUTH</p>
      <div className="mb-3 mt-1 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">Campaign brief</h2>
        <button type="button" className="inline-flex items-center gap-1 rounded-lg border border-[#4e683e] px-2 py-2 text-sm font-semibold text-[#345126]"
          onClick={() => {
            if (fields.some(([key]) => brief[key]) && !window.confirm('Replace the current brief with the fictional example?')) return
            setBrief(sample); setNotice('Fictional brief loaded. Select Build drafts.')
          }}><FlaskConical size={16} aria-hidden /> Load fictional brief</button>
      </div>
      {fields.map(([key, label, max]) => <label className="my-3 block text-sm font-semibold" key={key}>{label}
        <input className="mt-1 block w-full rounded-xl border border-[#a2ab99] bg-white p-3 font-normal" value={brief[key]} maxLength={max}
          placeholder={sample[key]} required={key !== 'destination'} onChange={event => { setBrief(old => ({ ...old, [key]: event.target.value })); setNotice('') }} />
      </label>)}
      <button type="submit" disabled={!valid} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1c2f1e] p-3 font-bold text-[#efffde] disabled:opacity-50">
        {snapshot ? 'Rebuild drafts' : 'Build drafts'} <ArrowRight size={17} aria-hidden />
      </button>
      <p className="mt-3 text-sm text-slate-600">No sign-in or requests. Work stays in this tab until you download it.</p>
    </form>

    <div className="min-w-0 rounded-3xl border border-[#c8d0bc] bg-[#fcfff7] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-mono text-xs font-semibold tracking-widest text-[#40563b]">02 / CHANNEL REVIEW</p>
          <h2 ref={result} tabIndex={-1} className="mt-1 text-2xl font-bold">Review desk</h2></div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#a2ab99] bg-[#e9f0dd] px-3 py-1 text-sm font-semibold">
          <ClipboardCheck size={16} aria-hidden /> {ready}/3 checked
        </span>
      </div>
      {pending && <p className="my-3 rounded-xl bg-amber-100 p-3 text-sm text-amber-950">The brief changed. Rebuild drafts to review this version before exporting.</p>}
      {current && snapshot ? <>
        {synthetic && <p className="my-3 border-l-4 border-lime-600 pl-3 text-sm text-slate-600">Fictional example. The example.invalid URL will not resolve.</p>}
        <div role="group" aria-label="Channels" className="my-4 flex flex-wrap gap-2">
          {channels.map(({ id, name }, i) => <button type="button" key={id} aria-pressed={selected === i} onClick={() => {setSelected(i);setNotice('')}}
            className="inline-flex items-center gap-1 rounded-xl border border-[#a2ab99] px-3 py-2 font-semibold aria-pressed:bg-[#1c2f1e] aria-pressed:text-[#efffde]">
            {name} {channelReady(drafts[i]) && <Check size={14} aria-label="Checked" />}
          </button>)}
        </div>
        <label className="block text-sm font-semibold">Edit {channel.name} draft
          <textarea value={current.text} ref={area} rows={7} maxLength={5000} onChange={event => edit(event.target.value)}
            className="mt-1 block w-full rounded-xl border border-[#a2ab99] bg-white p-3 font-normal" />
        </label>
        <button type="button" className="my-2 text-sm font-semibold text-[#345126] underline" onClick={copyDraft}>Copy draft</button>
        <div className="my-2 min-w-0 rounded-xl border border-[#a2ab99] bg-[#f1f5e8] p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold"><Link2 size={16} aria-hidden /> Suggested destination</p>
          <p className="mt-1 break-all">{trackedLink(snapshot.destination, channel, snapshot.brand) || 'No URL supplied. Hand off the exact next step from the brief.'}</p>
        </div>
        <fieldset className="my-4 grid gap-2" disabled={!current.text.trim() || pending}>
          <legend className="mb-2 text-sm font-semibold">Human review · {channel.name}</legend>
          {checks.map((label, i) => <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm" key={label}>
            <input type="checkbox" checked={current.reviewed[i]} onChange={event => check(i, event.target.checked)} className="h-4 w-4 accent-[#304a2a]" />
            {label}
          </label>)}
        </fieldset>
      </> : <p className="my-6 rounded-xl border border-[#c8d0bc] bg-[#f1f5e8] p-4 text-sm">Build a brief to open three editable drafts. Any edit resets that channel’s review checks.</p>}
      <button type="button" disabled={ready !== channels.length || pending} onClick={download}
        className="inline-flex items-center gap-2 rounded-xl bg-[#1c2f1e] px-4 py-3 font-bold text-[#efffde] disabled:opacity-50">
        <ArrowDownToLine size={17} aria-hidden /> Download reviewed handoff
      </button>
      <p role="status" className="mt-3 text-sm font-semibold text-[#345126]">{notice}</p>
    </div>
  </section>
}
