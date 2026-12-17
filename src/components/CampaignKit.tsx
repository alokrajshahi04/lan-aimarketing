import { type FormEvent, useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Check, Copy, FlaskConical, Link2, ShieldCheck } from 'lucide-react'
import { type Brief, channels, channelReady, checks, handoff, makeDrafts, releaseText, sample, trackedLink } from '../lib/relay'
import { emptyWorkspace, readWorkspace, type Workspace, workspaceKey, writeWorkspace } from '../lib/storage'

const fields = [
  ['brand', 'Campaign name', 64, 'Saturday preorder', true],
  ['audience', 'Audience', 120, 'Neighbors planning Saturday brunch', true],
  ['offer', 'Offer', 240, 'A box of six rosemary rolls', true],
  ['action', 'Next action', 180, 'Reserve before Friday at 6 pm', true],
  ['proof', 'Proof or visual to show', 240, 'Photo of the rolls and a screenshot of pickup slots', false],
  ['destination', 'Public destination link', 1800, 'https://example.com/order', false],
] as const

const fieldKey = (brief: Brief, key: keyof Brief) => (brief[key] ?? '').trim()
const fieldBase = 'mt-1 block min-w-0 w-full rounded-lg border border-[#a7b3cc] bg-white px-3 py-2.5 text-sm font-normal leading-relaxed text-[#1a2440] placeholder:text-[#657495] focus:border-[#253fd8] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#253fd8]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#253fd8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1f33af] disabled:cursor-not-allowed disabled:bg-[#d9dff0] disabled:text-[#566788]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#a7b3cc] bg-white px-3 py-2.5 text-sm font-bold text-[#253a76] hover:border-[#253fd8] hover:bg-[#f2f5ff] disabled:cursor-not-allowed disabled:opacity-50'
const panel = 'min-w-0 rounded-2xl border border-[#dce3f0] bg-white p-4 shadow-sm sm:p-6'

function downloadText(text: string, filename: string) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.href = url; link.download = filename; link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function CampaignKit() {
  const [workspace, setWorkspace] = useState<Workspace>(emptyWorkspace)
  const { brief, snapshot, drafts, fictional, selected } = workspace
  const [save, setSave] = useState<'loading' | 'ready' | 'saved' | 'blocked' | 'conflict' | 'read-error'>('loading')
  const [notice, setNotice] = useState('')
  const [linkError, setLinkError] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const result = useRef<HTMLHeadingElement>(null)
  const fallback = useRef<HTMLTextAreaElement>(null)
  const persisted = useRef<string | null>(null)
  const loaded = useRef(false)
  const frozen = useRef(false)
  const valid = fields.every(([key, , , , required]) => !required || fieldKey(brief, key))
  const pending = !!snapshot && fields.some(([key]) => fieldKey(snapshot, key) !== fieldKey(brief, key))
  const channel = channels[selected]
  const ready = drafts.filter(channelReady).length
  const current = drafts[selected]
  const destination = (() => {
    if (!snapshot) return ''
    try { return trackedLink(snapshot.destination, channel, snapshot.brand) }
    catch { return null }
  })()
  const selectedReady = destination !== null && !pending && channelReady(current)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(workspaceKey)
      setWorkspace(readWorkspace(raw))
      persisted.current = raw
      loaded.current = true
      setSave(raw ? 'saved' : 'ready')
    } catch {
      setSave('read-error')
      frozen.current = true
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== workspaceKey && event.key !== null) return
      if (event.newValue === persisted.current) return
      frozen.current = true
      setSave('conflict')
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function change(next: Workspace) {
    setWorkspace(next)
    setManualCopy('')
    if (!loaded.current || frozen.current) return
    try {
      persisted.current = writeWorkspace(localStorage, next, persisted.current)
      setSave('saved')
    } catch (error) {
      if (error instanceof Error && error.message === 'conflict') {
        frozen.current = true
        setSave('conflict')
      } else {
        setSave('blocked')
      }
    }
  }

  function editBrief(key: keyof Brief, value: string) {
    setNotice(''); setLinkError('')
    change({ ...workspace, brief: { ...brief, [key]: value } })
  }

  function build(event: FormEvent) {
    event.preventDefault()
    if (!valid) return
    const clean = Object.fromEntries(fields.map(([key]) => [key, fieldKey(brief, key)])) as Brief
    try { trackedLink(clean.destination, channels[0], clean.brand) }
    catch { setLinkError('Use a full HTTPS destination without login details, or leave it empty.'); return }
    if (snapshot && drafts.some(d => d.reviewed.some(Boolean)) &&
      !window.confirm('Rebuild the campaign? This will replace the current channel drafts and their approvals.')) return
    if (snapshot && drafts.some((d, i) => d.text !== makeDrafts(snapshot)[i].text) &&
      !drafts.some(d => d.reviewed.some(Boolean)) &&
      !window.confirm('Rebuild the campaign? This will replace your hand-edited copy.')) return
    const isExample = fields.every(([key]) => fieldKey(clean, key) === fieldKey(sample, key))
    change({ brief: clean, snapshot: clean, drafts: makeDrafts(clean), selected: 0, fictional: isExample })
    setNotice('Drafts built. Check a channel to copy or export it.')
    requestAnimationFrame(() => result.current?.focus())
  }

  function edit(text: string) {
    change({ ...workspace, drafts: drafts.map((item, i) => selected === i ? { text, reviewed: checks.map(() => false) } : item) })
    if (current?.reviewed.some(Boolean)) setNotice('Copy changed. This channel’s checks were cleared.')
  }

  function check(index: number, value: boolean) {
    const next = drafts.map((draft, i) => i === selected ? { ...draft, reviewed: draft.reviewed.map((done, j) => j === index ? value : done) } : draft)
    change({ ...workspace, drafts: next })
    setNotice(channelReady(next[selected]) ? channel.name + ' is ready to copy or export.' : '')
  }

  async function copyDraft() {
    if (!snapshot || !current || !selectedReady) return
    const copy = releaseText(snapshot, current, channel)
    try { await navigator.clipboard.writeText(copy); setNotice(channel.name + ' handoff copied.') }
    catch {
      setManualCopy(copy)
      setNotice('Clipboard unavailable. The complete release copy is selected below.')
      requestAnimationFrame(() => { fallback.current?.focus(); fallback.current?.select() })
    }
  }

  function downloadOne() {
    if (!snapshot || !current || !selectedReady) return
    downloadText(releaseText(snapshot, current, channel), 'campaign-relay-' + channel.id + '.txt')
    setNotice(channel.name + ' handoff downloaded.')
  }

  function downloadAll() {
    if (!snapshot || pending || ready !== channels.length || destination === null) return
    downloadText(handoff(snapshot, drafts, fictional), 'campaign-relay-handoff.txt')
    setNotice('All approved channels downloaded.')
  }

  return <section id="brief" aria-label="Campaign workspace" className="mx-auto max-w-7xl px-4 pb-5 sm:px-7">
    {save !== 'loading' && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce3f0] bg-[#e9eeff] px-4 py-2.5 text-sm text-[#253a76]">
      <span className="inline-flex items-center gap-2"><ShieldCheck size={16} aria-hidden />
      {save === 'saved' ? 'Saved on this browser' : save === 'ready' ? 'Changes will be saved on this browser' :
        save === 'conflict' ? 'Another tab saved a different version. This tab will not overwrite it.' :
        save === 'read-error' ? 'Saved data could not be read. Your existing data will not be overwritten.' :
        'Could not save on this browser. Your edits are still here; download a backup before leaving.'}</span>
      {(save === 'blocked' || save === 'read-error' || save === 'conflict') && <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={secondary} onClick={() => downloadText(JSON.stringify(workspace, null, 2), 'campaign-relay-backup.json')}>Download local copy</button>
        {save === 'blocked' && <button type="button" className={secondary} onClick={() => change(workspace)}>Retry save</button>}
      </div>}
    </div>}
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]">
    <form onSubmit={build} aria-label="Campaign brief" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#253fd8]">01 / Source brief</p><h2 className="mt-1 text-xl font-black">What are you shipping?</h2></div>
        <button type="button" disabled={save === 'loading'} className={secondary} onClick={() => {
          if (fields.some(([key]) => fieldKey(brief, key)) && !window.confirm('Replace this brief with the fictional example? Your channel edits stay until you rebuild.')) return
          change({ ...workspace, brief: sample }); setLinkError(''); setNotice('Fictional brief loaded. Select ' + (snapshot ? 'Rebuild drafts.' : 'Build drafts.'))
        }}><FlaskConical size={15} aria-hidden /> Try an example</button>
      </div>
      {fields.map(([key, label, max, placeholder, required]) => <label className="mt-3 block text-sm font-bold" key={key}>{label}{!required && <span className="ml-1 text-xs font-normal text-[#566788]"> optional</span>}
        {key === 'proof' || key === 'offer'
          ? <textarea rows={2} disabled={save === 'loading'} className={fieldBase} value={brief[key] ?? ''} maxLength={max} required={required} placeholder={placeholder} onChange={event => editBrief(key, event.target.value)} />
          : <input disabled={save === 'loading'} className={fieldBase} value={brief[key] ?? ''} maxLength={max} required={required} placeholder={placeholder}
              type={key === 'destination' ? 'url' : 'text'} inputMode={key === 'destination' ? 'url' : undefined}
              autoCapitalize={key === 'destination' ? 'none' : undefined}
              onChange={event => editBrief(key, event.target.value)} />}
      </label>)}
      {linkError && <p role="alert" className="my-2 text-sm font-semibold text-[#9a251b]">{linkError}</p>}
      <button type="submit" disabled={save === 'loading' || !valid} className={primary + ' mt-4 w-full'}>
        {snapshot ? 'Rebuild drafts' : 'Build drafts'} <ArrowRight size={17} aria-hidden />
      </button>
    </form>

    <section aria-label="Channel editor" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#253fd8]">02 / Channel review</p>
          <h2 ref={result} tabIndex={-1} className="mt-1 text-xl font-black">Ready to hand off</h2></div>
        <span className="rounded-full bg-[#e9eeff] px-3 py-1 text-sm font-bold text-[#253a76]">{ready} of 3 checked</span>
      </div>
      {pending && <p role="alert" className="mt-3 rounded-lg bg-amber-100 p-3 text-sm text-amber-950">The brief changed. Rebuild before approving or exporting a new version.</p>}
      {current && snapshot ? <>
        {fictional && <p className="mt-3 text-xs font-semibold text-[#566788]">Fictional campaign. The example link is not a live destination.</p>}
        <div role="group" aria-label="Channels" className="my-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {channels.map(({ id, name }, i) => <button type="button" key={id} aria-pressed={selected === i}
            onClick={() => { change({ ...workspace, selected: i }); setNotice('') }}
            className={secondary + ' justify-between aria-pressed:border-[#253fd8] aria-pressed:bg-[#edf0ff] aria-pressed:text-[#253fd8]'}>
            <span>{name}</span>{channelReady(drafts[i]) ? <Check aria-label="Checked" size={16}/> : <span className="text-xs text-[#637397]">Review</span>}
          </button>)}
        </div>
        <label className="block text-sm font-bold">Edit {channel.name} draft
          <textarea value={current.text} rows={channel.id === 'video' ? 10 : 7} maxLength={5000} onChange={event => edit(event.target.value)} className={fieldBase} />
        </label>
        <p className="mt-1 text-xs text-[#566788]">{current.text.length.toLocaleString()} characters · the text below is included in the handoff</p>
        <div className="mt-3 rounded-lg border border-[#dce3f0] bg-[#f3f6fd] p-3 text-sm">
          <p className="flex items-center gap-2 font-bold"><Link2 size={16} aria-hidden /> {channel.id === 'instagram' ? 'Bio link' : channel.id === 'video' ? 'Link for the post' : 'Link in email'}</p>
          <p className="mt-1 break-all text-[#465476]">{destination === null ? 'Invalid saved destination. Rebuild the brief to fix it.' : destination || 'No web destination supplied.'}</p>
        </div>
        <fieldset className="mt-4 grid gap-1" disabled={!current.text.trim() || pending}>
          <legend className="text-sm font-bold">Approval checklist</legend>
          {checks.map((label, i) => <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-1 text-sm font-medium" key={label}>
            <input type="checkbox" checked={current.reviewed[i]} onChange={event => check(i, event.target.checked)} className="h-4 w-4 accent-[#253fd8]" />{label}
          </label>)}
        </fieldset>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={primary} disabled={!selectedReady} onClick={copyDraft}><Copy size={16} aria-hidden />Copy {channel.name} handoff</button>
          <button type="button" className={secondary} disabled={!selectedReady} onClick={downloadOne}><ArrowDownToLine size={16} aria-hidden />Download this channel</button>
        </div>
        {manualCopy && <label className="mt-4 block text-sm font-bold">Copy-ready handoff<textarea ref={fallback} readOnly value={manualCopy} rows={6} className={fieldBase} /></label>}
        <button type="button" className={secondary + ' mt-3'} disabled={ready !== channels.length || pending || destination === null} onClick={downloadAll}>Download all approved channels</button>
      </> : <div className="mt-4 rounded-xl border border-dashed border-[#adbbd8] bg-[#f6f8ff] p-5">
        <p className="text-sm font-bold">Your channel drafts will appear here.</p>
        <p className="mt-1 text-sm leading-relaxed text-[#465476]">Complete the brief or try the example. You can hand off an approved channel without waiting for the others.</p>
      </div>}
      <p role="status" className="mt-3 text-sm font-semibold text-[#253a76]">{notice}</p>
    </section>
    </div>
  </section>
}
