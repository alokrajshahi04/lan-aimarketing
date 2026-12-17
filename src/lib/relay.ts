export const channels = [
  { id: 'instagram', name: 'Instagram', placement: 'bio' },
  { id: 'video', name: 'Short video', placement: 'end-card' },
  { id: 'email', name: 'Email', placement: 'body' },
] as const
export type Channel = typeof channels[number]
export type Brief = { brand: string; audience: string; offer: string; action: string; destination: string }
export const blank: Brief = { brand: '', audience: '', offer: '', action: '', destination: '' }
export const sample: Brief = {
  brand: 'Kitebench Bakehouse (fictional)',
  audience: 'People planning Saturday brunch',
  offer: 'A Saturday-only batch of six rosemary rolls.',
  action: 'Reserve a box before Friday at 6 pm.',
  destination: 'https://bakehouse.example.invalid/saturday',
}
export const checks = ['Offer matches the brief', 'Next step and destination checked', 'Claims and rights reviewed'] as const
export type ChannelDraft = { text: string; reviewed: boolean[] }

export function trackedLink(raw: string, channel: Channel, campaign: string) {
  if (!raw.trim()) return ''
  const url = new URL(raw.trim())
  if (url.protocol !== 'https:' || url.username || url.password || !url.hostname.includes('.')) {
    throw new Error('Use a full HTTPS link without embedded login details.')
  }
  for (const name of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(name)) url.searchParams.delete(name)
  }
  const slug = campaign.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 56)
  url.searchParams.set('utm_source', channel.id)
  url.searchParams.set('utm_medium', channel.id === 'email' ? 'email' : 'social')
  url.searchParams.set('utm_campaign', slug || 'launch')
  url.searchParams.set('utm_content', channel.placement)
  return url.toString()
}

export function makeDrafts(brief: Brief): ChannelDraft[] {
  const { brand, audience, offer, action } = brief
  return [
    [offer, 'For ' + audience + '.', action, brand].join('\n\n'),
    ['00:00–00:03 · Open on a real detail; show who it is for.', 'On-screen: For ' + audience, '', '00:03–00:10 · Show the offer.', 'Read: ' + offer, '', '00:10–00:15 · Hold on the next step.', 'Read: ' + action, 'On-screen: ' + brand].join('\n'),
    ['Subject: ' + brand + ' | ' + offer, '', 'Hi,', '', offer, 'For ' + audience + '.', '', action, '', brand].join('\n'),
  ].map(text => ({ text, reviewed: checks.map(() => false) }))
}

export function channelReady(draft: ChannelDraft | undefined) {
  return !!draft?.text.trim() && draft.reviewed.length === checks.length && draft.reviewed.every(Boolean)
}

export function handoff(brief: Brief, drafts: ChannelDraft[], fictional: boolean) {
  if (drafts.length !== channels.length || !drafts.every(channelReady)) throw new Error('Review all three drafts before exporting.')
  return [
    'CAMPAIGN RELAY · ' + (fictional ? 'FICTIONAL EXAMPLE' : 'MANUAL HANDOFF'),
    'BRIEF',
    'Brand: ' + brief.brand,
    'Audience: ' + brief.audience,
    'Offer: ' + brief.offer,
    'Next action: ' + brief.action,
    'Reviewer confirmed the checklist; Relay did not fact-check, test destination reachability, send, or publish.',
    ...channels.map((channel, i) => [
      channel.name.toUpperCase(),
      trackedLink(brief.destination, channel, brief.brand) || 'No web destination supplied.',
      drafts[i].text,
    ].join('\n\n')),
  ].join('\n\n')
}
