import {type Brief, type ChannelDraft, blank, channels, checks} from './relay.ts'

export const workspaceKey = 'campaign-relay:workspace:v1'
export type Workspace = { brief: Brief; snapshot: Brief | null; drafts: ChannelDraft[]; fictional: boolean; selected: number }
export const emptyWorkspace: Workspace = { brief: blank, snapshot: null, drafts: [], fictional: false, selected: 0 }

function validBrief(value: unknown): value is Brief {
  if (!value || typeof value !== 'object') return false
  const row = value as Brief
  return typeof row.brand === 'string' && row.brand.length <= 64 &&
    typeof row.audience === 'string' && row.audience.length <= 120 &&
    typeof row.offer === 'string' && row.offer.length <= 240 &&
    typeof row.action === 'string' && row.action.length <= 180 &&
    typeof row.destination === 'string' && row.destination.length <= 1800 &&
    (row.proof === undefined || (typeof row.proof === 'string' && row.proof.length <= 240))
}

export function readWorkspace(raw: string | null): Workspace {
  if (raw === null) return emptyWorkspace
  const result: Workspace = JSON.parse(raw)
  if (!result || !validBrief(result.brief) || (result.snapshot !== null && !validBrief(result.snapshot)) ||
    typeof result.fictional !== 'boolean' || !Number.isInteger(result.selected) ||
    result.selected < 0 || result.selected >= channels.length || !Array.isArray(result.drafts) ||
    result.drafts.length !== (result.snapshot ? channels.length : 0) ||
    !result.drafts.every(draft => draft && typeof draft.text === 'string' && draft.text.length <= 5000 &&
      Array.isArray(draft.reviewed) && draft.reviewed.length === checks.length && draft.reviewed.every(x => typeof x === 'boolean'))) {
    throw new Error('Invalid saved campaign')
  }
  return result
}

export function writeWorkspace(store: Pick<Storage, 'getItem' | 'setItem'>, current: Workspace, expected: string | null): string {
  if (store.getItem(workspaceKey) !== expected) throw new Error('conflict')
  const next = JSON.stringify(current)
  store.setItem(workspaceKey, next)
  return next
}
