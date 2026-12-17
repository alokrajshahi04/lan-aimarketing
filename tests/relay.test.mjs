import test from 'node:test'
import assert from 'node:assert/strict'
import { channels, trackedLink, handoff, makeDrafts, sample } from '../src/lib/relay.ts'

test('channel tags replace only UTM names and preserve the original path, fragment and non-UTM query', () => {
  const result = new URL(trackedLink('https://example.invalid/p?size=small&UTM_SOURCE=old#reserve', channels[2], 'Café time'))
  assert.equal(result.pathname, '/p')
  assert.equal(result.hash, '#reserve')
  assert.equal(result.searchParams.get('size'), 'small')
  assert.equal(result.searchParams.has('UTM_SOURCE'), false)
  assert.equal(result.searchParams.get('utm_source'), 'email')
  assert.equal(result.searchParams.get('utm_campaign'), 'cafe-time')
})
test('invalid or credential-bearing destinations cannot enter a handoff', () => {
  for (const input of ['http://example.invalid', 'https://secret:pass@example.invalid', 'file:///tmp/p', 'bad']) {
    assert.throws(() => trackedLink(input, channels[0], sample.brand))
  }
})
test('handoff requires human checks across all three drafts and is accurately labeled', () => {
  const drafts = makeDrafts(sample)
  assert.throws(() => handoff(sample, drafts, true), /Review all three/)
  for (const draft of drafts) draft.reviewed.fill(true)
  const exportText = handoff(sample, drafts, true)
  assert.match(exportText, /FICTIONAL EXAMPLE/)
  for (const channel of channels) assert.match(exportText, new RegExp('utm_source=' + channel.id))
  assert.match(exportText, /did not fact-check/)
  draftBlank(drafts)
  assert.throws(() => handoff(sample, drafts, false))
  function draftBlank(items) { items[1].text = '   ' }
})
