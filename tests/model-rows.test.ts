import { describe, expect, it } from 'vitest'
import { choiceKey, flattenChoices, FREE_LANE_PROVIDER_ID } from '../src/client/model.ts'
import { buildModelRows, countChatModels, groupRows, type RowOptions } from '../src/client/model-rows.ts'
import type { CatalogGroup } from '../src/client/types.ts'

const reasoning = { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] }
const groups: CatalogGroup[] = [
  { id: 'bankofai', name: 'BankOfAI', models: [
    { id: 'claude-sonnet-5', name: 'claude-sonnet-5', reasoning },
    { id: 'gpt-5.6-sol', name: 'gpt-5.6-sol', reasoning },
    { id: 'gpt-image-2', name: 'gpt-image-2' },
    { id: 'kimi-k3', name: 'kimi-k3' },
    { id: 'kimi-k3', name: 'kimi-k3' },
  ] },
  { id: 'bailsb', name: 'bailsb', models: [{ id: 'gpt-5.6-sol', name: 'gpt-5.6-sol', reasoning }, { id: 'glm-5.2', name: 'glm-5.2' }] },
  { id: 'openrouter', name: 'openrouter', models: [
    { id: 'openai/gpt-5.6-sol', name: 'OpenAI: GPT-5.6 Sol', reasoning },
    { id: 'anthropic/claude-sonnet-5:free', name: 'Anthropic: Claude Sonnet 5 (free)' },
  ] },
  { id: FREE_LANE_PROVIDER_ID, name: 'Free Models', models: [{ id: 'big-pickle', name: 'Big Pickle' }, { id: 'kimi-k3', name: 'Kimi K3' }] },
]
const choices = flattenChoices(groups)
const base: RowOptions = {
  query: '', providerId: null, favorites: [], recents: [], current: { provider: 'bankofai', model: 'claude-sonnet-5' },
}
const titles = (options: Partial<RowOptions>) => buildModelRows(choices, { ...base, ...options }).map(row => row.title)

describe('merged model rows', () => {
  it('lists each model once and carries every route to it', () => {
    const rows = buildModelRows(choices, base)
    // Recommended order: the current model, then catalog order of each model's first route.
    expect(titles({})).toEqual(['Claude Sonnet 5', 'GPT-5.6 Sol', 'Kimi K3', 'GLM 5.2', 'Big Pickle'])
    const gpt = rows.find(row => row.family === 'gpt-5.6-sol')!
    expect(gpt.routes.map(route => route.choice.provider.id).sort()).toEqual(['bailsb', 'bankofai', 'openrouter'])
    expect(gpt.vendor.id).toBe('openai')
    expect(rows.every(row => row.key.startsWith('family:'))).toBe(true)
  })

  it('keeps image, video and audio models out of the chat list until asked for', () => {
    expect(buildModelRows(choices, base).some(row => row.kind !== 'chat')).toBe(false)
    const media = buildModelRows(choices, { ...base, capability: 'media' })
    expect(media.map(row => row.primary.model.id)).toEqual(['gpt-image-2'])
    expect(media[0]!.kind).toBe('image')
  })

  it('prefers the current selection, then the pinned route, then favorites and recents', () => {
    const gpt = (options: Partial<RowOptions>) => buildModelRows(choices, { ...base, ...options }).find(row => row.family === 'gpt-5.6-sol')!
    // The provider already in use wins when nothing else pins the route.
    expect(gpt({}).primary.provider.id).toBe('bankofai')
    expect(gpt({ routePreference: new Map([['gpt-5.6-sol', 'openrouter']]) }).primary.provider.id).toBe('openrouter')
    expect(gpt({ current: null, favorites: [choiceKey('bailsb', 'gpt-5.6-sol')] }).primary.provider.id).toBe('bailsb')
    expect(gpt({ current: null, favorites: [choiceKey('bailsb', 'gpt-5.6-sol')], recents: [choiceKey('openrouter', 'openai/gpt-5.6-sol')] }).primary.provider.id).toBe('bailsb')
    expect(gpt({ current: null, recents: [choiceKey('openrouter', 'openai/gpt-5.6-sol')] }).primary.provider.id).toBe('openrouter')
    expect(buildModelRows(choices, base).find(row => row.family === 'claude-sonnet-5')!.primary.provider.id).toBe('bankofai')
  })

  it('narrows a merged row to the routes a query allows', () => {
    const rows = buildModelRows(choices, { ...base, query: '@openrouter gpt' })
    expect(rows).toHaveLength(1)
    expect(rows[0]!.routes.map(route => route.choice.provider.id)).toEqual(['openrouter'])
    expect(buildModelRows(choices, { ...base, query: '免费' }).map(row => [row.title, row.routes.map(route => route.choice.provider.id)])).toEqual([
      ['Claude Sonnet 5', ['openrouter']],
      ['Big Pickle', [FREE_LANE_PROVIDER_ID]],
      ['Kimi K3', [FREE_LANE_PROVIDER_ID]],
    ])
  })

  it('filters by reasoning support, quick filters and provider scope', () => {
    expect(titles({ capability: 'reasoning' })).toEqual(['Claude Sonnet 5', 'GPT-5.6 Sol'])
    expect(titles({ quickFilter: 'favorites', favorites: [choiceKey('bailsb', 'glm-5.2')] })).toEqual(['GLM 5.2'])
    expect(titles({ quickFilter: 'recents', recents: [choiceKey('openrouter', 'openai/gpt-5.6-sol')] })).toEqual(['GPT-5.6 Sol'])
    // A provider-scoped list is one route per model: no merging across providers.
    const scoped = buildModelRows(choices, { ...base, providerId: 'bankofai' })
    expect(scoped.map(row => [row.title, row.routes.length, row.key])).toEqual([
      ['Claude Sonnet 5', 1, `choice:${choiceKey('bankofai', 'claude-sonnet-5')}`],
      ['GPT-5.6 Sol', 1, `choice:${choiceKey('bankofai', 'gpt-5.6-sol')}`],
      ['Kimi K3', 1, `choice:${choiceKey('bankofai', 'kimi-k3')}`],
    ])
  })

  it('sorts by name or provider and keeps plain per-route rows when merging is off', () => {
    expect(titles({ sort: 'name' })).toEqual(['Big Pickle', 'Claude Sonnet 5', 'GLM 5.2', 'GPT-5.6 Sol', 'Kimi K3'])
    expect(titles({ sort: 'provider' })).toEqual(['GLM 5.2', 'Claude Sonnet 5', 'GPT-5.6 Sol', 'Kimi K3', 'Big Pickle'])
    const split = buildModelRows(choices, { ...base, merge: false })
    // 10 routes minus the image model; media stays hidden without the media filter.
    expect(split).toHaveLength(9)
    // The same id listed twice by one provider is still a single row.
    expect(split.filter(row => row.primary.provider.id === 'bankofai' && row.family === 'kimi-k3')).toHaveLength(1)
    expect(split.every(row => row.routes.length === 1)).toBe(true)
  })
})

describe('row grouping', () => {
  it('groups merged rows by vendor, popular vendors first and unknown last', () => {
    const rows = buildModelRows(choices, base)
    const grouped = groupRows(rows, 'vendor')
    expect(grouped.map(group => group.key)).toEqual(['anthropic', 'openai', 'zhipu', 'moonshot', 'other'])
    expect(grouped.find(group => group.key === 'openai')!.rows.map(row => row.title)).toEqual(['GPT-5.6 Sol'])
    expect(grouped.find(group => group.key === 'other')!.icon).toBe('generic')
  })

  it('keeps provider order for per-route rows: current provider first, then alphabetical, with brand icons', () => {
    const grouped = groupRows(buildModelRows(choices, { ...base, merge: false }), 'provider', 'bailsb')
    expect(grouped.map(group => group.key)).toEqual(['bailsb', 'bankofai', FREE_LANE_PROVIDER_ID, 'openrouter'])
    expect(grouped.find(group => group.key === 'openrouter')!.icon).toBe('openrouter')
    expect(grouped.find(group => group.key === FREE_LANE_PROVIDER_ID)!.icon).toBe('free')
    expect(grouped[1]!.rows.map(row => row.title)).toEqual(['Claude Sonnet 5', 'GPT-5.6 Sol', 'Kimi K3'])
  })
})

describe('chat model counts', () => {
  it('excludes media models from the selectable count', () => {
    expect(countChatModels(['gpt-5.6-sol', 'gpt-image-2', 'agnes-video-2.5-flash', 'claude-sonnet-5'])).toEqual({ chat: 2, media: 2 })
    expect(countChatModels([])).toEqual({ chat: 0, media: 0 })
  })
})
