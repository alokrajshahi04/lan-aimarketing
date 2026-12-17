import test from 'node:test'
import assert from 'node:assert/strict'
import { readWorkspace, emptyWorkspace, writeWorkspace, workspaceKey } from '../src/lib/storage.ts'
import { channels, makeDrafts, releaseText, sample } from '../src/lib/relay.ts'

test('recover a reviewed channel and edited text without trusting malformed storage', () => {
  const drafts = makeDrafts(sample)
  drafts[0] = { text: 'Creator-written copy', reviewed: [true,true,true] }
  assert.deepEqual(readWorkspace(JSON.stringify({ ...emptyWorkspace, brief:sample, snapshot:sample, drafts } )).drafts[0], drafts[0])
  assert.throws(() => readWorkspace('{"selected":999}'))
  assert.throws(() => readWorkspace(JSON.stringify({ ...emptyWorkspace, snapshot:sample, drafts:[] })))
})
test('another tab cannot overwrite the newer workspace when the raw saved value changed', () => {
  const store = new Map()
  const adapter = { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  const first = writeWorkspace(adapter, emptyWorkspace, null)
  const second = writeWorkspace(adapter, {...emptyWorkspace, brief:sample}, first)
  assert.notEqual(first, second)
  assert.throws(() => writeWorkspace(adapter, emptyWorkspace, first), /conflict/)
  assert.equal(store.get(workspaceKey), second)
})
test('a reviewed channel carries its own usable copy and tagged link, independent of other channels', () => {
  const drafts = makeDrafts(sample)
  assert.throws(() => releaseText(sample, drafts[1], channels[1]), /Review/)
  drafts[1].reviewed.fill(true)
  const out = releaseText(sample, drafts[1], channels[1])
  assert.match(out, /a wire rack/)
  assert.match(out, /POST LINK: .*utm_source=video/)
  assert.doesNotMatch(out, /utm_source=(instagram|email)/)
})
