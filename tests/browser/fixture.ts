/**
 * In-memory host doubles shared by the browser fixtures: a settings namespace
 * pair, a model directory, and the plugin's remote surface. Nothing leaves the
 * page: no model request is sent and no credential is read.
 */
import z from '@deepseek-ai/schemastery'
import type { SettingsNamespaceView } from '@deepseek-ai/dsh-api-remotes/client'
import { humanizeModelId } from '../../src/client/model-identity.ts'
import { BUNDLED_PRESET_REGISTRY } from '../../src/client/model-presets.ts'
import type { PaletteApi } from '../../src/client/remote-compat.ts'
import type { CatalogModel, CatalogGroup, DirectorySnapshot, DirectoryStore, Selection, SelectionOutcome } from '../../src/client/types.ts'

const efforts = (...ids: string[]) => ({ defaultEffort: ids[ids.length - 1], efforts: ids.map(id => ({ id, name: id.charAt(0).toUpperCase() + id.slice(1) })) })
const model = (id: string, extra: Partial<CatalogModel> = {}): CatalogModel => ({ id, name: humanizeModelId(id), ...extra })

/** One fictional provider: its directory group plus the settings it stores. */
interface FixtureProvider {
  id: string
  /** Display names that read naturally in either dictionary. */
  name: string | { zh: string; en: string }
  api: string
  baseURL: string
  apiKeyEnv: string
  models: CatalogModel[]
}

/**
 * A fictional catalog with the shape that makes the palette work hard: the
 * same model family offered by several routes, free variants, reasoning
 * ladders and a few media models. Provider ids are also setting keys.
 */
const catalog: FixtureProvider[] = [
  {
    id: 'alpha', name: 'Alpha Relay', api: 'openai-responses', baseURL: 'https://alpha.invalid/v1', apiKeyEnv: 'ALPHA_API_KEY',
    models: [
      model('claude-sonnet-5', { reasoning: efforts('low', 'medium', 'high') }),
      model('claude-opus-5', { reasoning: efforts('low', 'medium', 'high') }),
      model('gpt-5.2', { reasoning: efforts('minimal', 'low', 'medium', 'high') }),
      model('deepseek-v4-flash'),
      model('glm-5.3', { reasoning: efforts('low', 'high', 'max') }),
      model('kimi-k2.6'),
      model('gemini-3.1-pro'),
    ],
  },
  {
    id: 'beta', name: 'Beta Relay', api: 'openai-completions', baseURL: 'https://beta.invalid/v1', apiKeyEnv: 'BETA_API_KEY',
    models: [
      model('claude-sonnet-5'),
      model('gpt-5.2'),
      model('gpt-5.6-sol', { reasoning: efforts('low', 'high') }),
      model('deepseek-v4-flash'),
      model('deepseek-v4-pro'),
      model('qwen3.8-max'),
    ],
  },
  {
    id: 'gamma', name: 'Gamma Relay', api: 'anthropic-messages', baseURL: 'https://gamma.invalid', apiKeyEnv: 'GAMMA_API_KEY',
    models: [
      model('claude-sonnet-5', { reasoning: efforts('low', 'medium', 'high') }),
      model('claude-haiku-4.5'),
      model('glm-5.3'),
    ],
  },
  {
    id: 'gemini-direct', name: 'Google GenAI', api: 'google-generative-ai', baseURL: 'https://generativelanguage.googleapis.com/v1beta', apiKeyEnv: 'GEMINI_API_KEY',
    models: [
      model('gemini-3.1-pro', { reasoning: efforts('low', 'medium', 'high') }),
      model('gemini-3.6-flash', { reasoning: efforts('minimal', 'low', 'medium', 'high') }),
    ],
  },
  {
    id: 'openrouter-free', name: { zh: 'OpenRouter 免费', en: 'OpenRouter Free' }, api: 'openai-completions', baseURL: 'https://openrouter.ai/api/v1', apiKeyEnv: 'OPENROUTER_API_KEY',
    models: [
      model('anthropic/claude-sonnet-5'),
      model('openai/gpt-5.2'),
      model('deepseek/deepseek-v4-flash:free'),
      model('google/gemini-3.1-flash-lite:free'),
    ],
  },
  {
    id: 'custom', name: { zh: '自定义供应商', en: 'Custom provider' }, api: 'openai-responses', baseURL: 'https://example.invalid/v1', apiKeyEnv: 'FIXTURE_API_KEY',
    models: [
      model('custom-model', { reasoning: { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }),
      model('custom-image-model'),
      model('custom-video-model'),
      ...Array.from({ length: 60 }, (_, i) => model(`fine-tune-${i}`)),
    ],
  },
]

/** What the host's resolver would report for a model, by family. */
const capacity = (id: string) => {
  const [contextWindow, maxTokens] = /claude-haiku-4\.5/u.test(id) ? [200000, 64000]
    : /claude/u.test(id) ? [1000000, 128000]
    : /gpt-5\.6/u.test(id) ? [1050000, 128000]
    : /gpt-5/u.test(id) ? [400000, 128000]
    : /gemini/u.test(id) ? [1048576, 65536]
    : /deepseek/u.test(id) ? [1000000, 393216]
    : /glm-5\.3/u.test(id) ? [1048576, 131072]
    : [262144, 32768]
  return { contextWindow, maxTokens, input: /claude|gpt-5|gemini/u.test(id) ? ['text', 'image'] : ['text'] }
}

const localize = (name: FixtureProvider['name']) => typeof name === 'string' ? name : name[locale]

type PathOp = { op: 'set' | 'unset'; path: string[]; value?: unknown }

export interface Fixture {
  /** The palette's own API surface, for mounting ModelPalette from source. */
  api: PaletteApi
  /** The host remote surface the plugin's client entry adapts through paletteApi(). */
  remote: object
  directory: {
    store: DirectoryStore
    load(): Promise<void>
    select(selection: Selection): Promise<SelectionOutcome | undefined>
  }
  descriptors: SettingsNamespaceView[]
  writes: unknown[]
  selectCalls: Selection[]
  controls: {
    failNext: boolean
    holdNext: boolean
    isLocked(): boolean
    onLockedChange(listener: () => void): void
    setLocked(value: boolean): void
    finishSelection(): void
  }
}

export function createFixture(): Fixture {
  const providers = Object.fromEntries(catalog.map(provider => [provider.id, {
    displayName: localize(provider.name),
    api: provider.api,
    baseURL: provider.baseURL,
    apiKeyEnv: provider.apiKeyEnv,
    models: provider.models.map(entry => ({ id: entry.id, ...capacity(entry.id) })),
  }]))
  const groups: CatalogGroup[] = catalog.map(({ id, name, models }) => ({ id, name: localize(name), models }))
  // Fixture literals are plain JSON shapes; the view type wants them narrowed to JsonValue.
  const descriptors = [
    { ns: 'llm-pi-ai', schema: z.object({ providers: z.dict(z.any()) }).toJSON(), revision: 1, value: { providers }, user: { providers }, applies: 'live', secrets: [] },
    { ns: 'dsh-model-palette', schema: z.object({ requestRetries: z.any(), freeSync: z.any() }).toJSON(), revision: 1,
      value: { requestRetries: { providers: { alpha: { enabled: true, maxRetries: 3, models: {} } } }, freeSync: { providers: { 'openrouter-free': { enabled: true, intervalHours: 6 } }, state: { 'openrouter-free': { lastSyncAt: '2026-12-08T20:00:00.000Z', total: 4, added: 1, removed: 0 } } } }, applies: 'live', secrets: [] },
  ] as unknown as SettingsNamespaceView[]
  let snapshot: DirectorySnapshot = {
    current: { provider: 'alpha', model: 'claude-sonnet-5', reasoningEffort: 'high' }, status: 'ready', failures: [], error: null, groups,
  }
  const listeners = new Set<() => void>()
  const lockedListeners = new Set<() => void>()
  const writes: unknown[] = []
  const selectCalls: Selection[] = []
  let locked = false
  let failNext = false
  let holdNext = false
  let resumeSelection: (() => void) | null = null

  const mutate = async (ns: string, ops: PathOp[], expectedRevision?: number) => {
    const entry = descriptors.find(row => row.ns === ns)
    if (entry === undefined || entry.revision !== expectedRevision) return { ok: false, error: { code: 'CONFLICT', message: 'Fixture revision conflict' } }
    const value = structuredClone(entry.user ?? entry.value) as Record<string, unknown>
    for (const op of ops) {
      let node = value
      for (const part of op.path.slice(0, -1)) {
        if (node[part] === undefined) node[part] = {}
        node = node[part] as Record<string, unknown>
      }
      const key = op.path.at(-1)!
      if (op.op === 'set') node[key] = structuredClone(op.value)
      else delete node[key]
    }
    const next = value as SettingsNamespaceView['value']
    entry.value = next
    entry.user = next
    entry.revision += 1
    writes.push(structuredClone({ ns, ops, expectedRevision }))
    return { ok: true, value: structuredClone(entry) }
  }
  // Every key is stored except Gamma's, so the provider list shows one "missing" dot.
  const storedRefs = new Set<string>(catalog.filter(provider => provider.id !== 'gamma').map(provider => provider.apiKeyEnv))
  const credentialState = (refs: string[]) => Object.fromEntries(refs.map(ref => [
    ref,
    storedRefs.has(ref) ? { configured: true, writable: true, source: 'credentials.yaml' } : { configured: false, writable: true },
  ]))

  // Mock results carry only the fields the palette reads, hence the cast.
  const api = {
    settings: {
      describe: async () => ({ result: { ok: true, value: { namespaces: structuredClone(descriptors) } } }),
      mutate: async (request: { ns: string; ops: PathOp[]; expectedRevision?: number }) => ({ result: await mutate(request.ns, request.ops, request.expectedRevision) }),
    },
    credentials: {
      describe: async ({ refs }: { refs: string[] }) => ({ result: { ok: true, value: { credentials: credentialState(refs) } } }),
      set: async ({ ref }: { ref: string; value: string }) => { storedRefs.add(ref); return { result: { ok: true, value: undefined } } },
    },
    llm: {
      models: async () => ({ result: { ok: true, value: { groups: snapshot.groups } } }),
      discoverModels: async () => ({ result: { ok: true, value: { models: [] } } }),
    },
  } as unknown as PaletteApi
  // Positional methods, the way the host's generated remotes expose them.
  const remote = {
    settings: {
      describe: async () => ({ ok: true, value: { namespaces: structuredClone(descriptors) } }),
      mutate,
    },
    credentials: {
      describe: async (refs: string[]) => ({ ok: true, value: credentialState(refs) }),
      set: async (ref: string) => { storedRefs.add(ref); return { ok: true, value: undefined } },
    },
    llm: { discoverModels: async () => ({ ok: true, value: [] }) },
    models: { catalog: async () => ({ ok: true, value: { groups: snapshot.groups } }) },
    session: { modelCatalog: async () => ({ ok: true, value: { groups: snapshot.groups } }) },
  }
  const store: DirectoryStore = {
    getSnapshot: () => snapshot,
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener) },
  }
  const directory = {
    store,
    load: async () => {},
    select: async (selection: Selection): Promise<SelectionOutcome | undefined> => {
      selectCalls.push({ ...selection })
      if (failNext) { failNext = false; return { ok: false, error: { message: 'Fixture selection failed' } } }
      if (holdNext) {
        holdNext = false
        await new Promise<void>(resolve => { resumeSelection = resolve })
      }
      snapshot = { ...snapshot, current: selection }
      listeners.forEach(listener => listener())
      return { ok: true }
    },
  }
  return {
    api,
    remote,
    directory,
    descriptors,
    writes,
    selectCalls,
    controls: {
      get failNext() { return failNext },
      set failNext(value: boolean) { failNext = value },
      get holdNext() { return holdNext },
      set holdNext(value: boolean) { holdNext = value },
      isLocked: () => locked,
      onLockedChange: listener => lockedListeners.add(listener),
      setLocked(value: boolean) { locked = value; lockedListeners.forEach(listener => listener()) },
      finishSelection() { resumeSelection?.(); resumeSelection = null },
    },
  }
}

/** Answers the plugin's loopback endpoints from memory; anything else is refused. */
export function installFetchMocks(): void {
  window.fetch = async (input, init) => {
    const url = String(input)
    if (url.endsWith('/assets/model-presets.json')) {
      // The template gallery normally reads the GitHub registry; serve the copy the plugin bundles.
      return Response.json(BUNDLED_PRESET_REGISTRY)
    }
    if (url.endsWith('/model-palette/api/free-sync')) {
      return Response.json({ ok: true, value: { total: 2, added: 0, removed: 0, checkedAt: new Date().toISOString() } })
    }
    if (url.endsWith('/free-models/snapshot')) {
      return Response.json({ ok: true, value: {
        provider: 'dsh-free-models',
        models: [
          { id: 'deepseek-v4.1-flash-free', name: 'DeepSeek V4.1 Flash', contextWindow: 1048576, maxOutput: 384000, input: ['text'], efforts: ['off', 'low', 'medium', 'high'], canDisableReasoning: true, channel: 'opencode' },
          { id: 'big-pickle', name: 'Big Pickle', contextWindow: 200000, maxOutput: 32000, input: ['text'], efforts: [], canDisableReasoning: false, channel: 'opencode' },
          { id: 'kilo-auto/free', name: 'Auto Free', contextWindow: 256000, maxOutput: 32768, input: ['text', 'image'], efforts: ['low', 'medium', 'high'], canDisableReasoning: false, channel: 'kilo' },
        ],
        verdicts: {},
      } })
    }
    if (url.endsWith('/free-models/refresh')) {
      return Response.json({ ok: true, value: {
        total: 4, available: 3, added: 0, removed: 0, checkedAt: new Date().toISOString(),
        missing: ['gone-lane-model'], unsupported: ['refused-lane-model'],
        filteredStale: 2, filteredNonReasoning: 1,
      } })
    }
    if (url.endsWith('/free-models/prune')) {
      return Response.json({ ok: true, value: { pruned: ['gone-lane-model', 'refused-lane-model'], total: 2 } })
    }
    if (url.endsWith('/media/agnes/models')) {
      return Response.json({ ok: true, value: {
        provider: 'agnes', free: true, credential_ready: true,
        images: [
          { id: 'fixture-agnes-image-flash', free: true, supported_sizes: ['1K', '2K'], supported_ratios: ['1:1', '16:9', '9:16'] },
        ],
        videos: [
          { id: 'fixture-agnes-video-flash', free: true, supported_durations: [4, 6, 8], supported_aspect_ratios: ['16:9', '9:16'] },
        ],
      } })
    }
    if (url.endsWith('/media/pollinations/models')) {
      return Response.json({ ok: true, value: { provider: 'pollinations', free: true, models: [{ id: 'sana', free: true }, { id: 'flux', free: true }] } })
    }
    if (url.endsWith('/media/pollinations/images/generate')) {
      return Response.json({ ok: true, value: { provider: 'pollinations', model: 'sana', free_endpoint: true, manual_paid_override: false, files: [{ path: 'C:/mock/pollinations-out.jpg', media_type: 'image/jpeg', bytes: 12345 }] } })
    }
    if (url.endsWith('/media/models')) {
      return Response.json({ ok: true, value: {
        images: [
          { id: 'fixture/flux-schnell', name: 'Flux Schnell', preferred: true, free: true, supported_aspect_ratios: ['1:1', '16:9', '9:16'] },
          { id: 'fixture/flux-dev', name: 'Flux Dev', preferred: true, free: false, supported_aspect_ratios: ['1:1', '16:9', '9:16'] },
          { id: 'fixture/imagen-4', name: 'Imagen 4', preferred: false, free: false },
        ],
        videos: [
          { id: 'fixture/veo-3-fast', name: 'Veo 3 Fast', preferred: true, free: false, supported_durations: [4, 6, 8], supported_aspect_ratios: ['16:9'] },
          { id: 'fixture/stable-video', name: 'Stable Video', preferred: false, free: true, supported_durations: [4] },
        ],
        paid_images_enabled: false,
        paid_videos_enabled: false,
      } })
    }
    if (url.endsWith('/models/openrouter/free')) {
      return Response.json({ ok: true, value: {
        checkedAt: new Date().toISOString(),
        models: [
          // The two ids the fixture's free route already lists, plus fresh ones.
          { id: 'deepseek/deepseek-v4-flash:free', name: 'DeepSeek V4 Flash', contextWindow: 131072, maxTokens: 32768, input: ['text'], reasoning: true },
          { id: 'google/gemini-3.1-flash-lite:free', name: 'Gemini 3.1 Flash Lite', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], reasoning: false },
          { id: 'acme/reasoner:free', name: 'Acme Reasoner', contextWindow: 262144, maxTokens: 16384, input: ['text'], reasoning: true },
          { id: 'acme/scout:free', name: 'Acme Scout', contextWindow: 131072, maxTokens: 8192, input: ['text', 'image'], reasoning: false },
        ],
      } })
    }
    if (url.endsWith('/protocols/probe')) {
      const body = JSON.parse(String(init?.body)) as { model?: string; models?: string[]; protocols?: string[] }
      if (Array.isArray(body.models)) {
        return Response.json({ ok: true, value: { results: body.models.map((id, idx) => ({
          model: id,
          responses: { protocol: 'openai-responses', available: idx % 4 === 0 || idx % 4 === 1, latencyMs: 142 },
          completions: { protocol: 'openai-completions', available: idx % 4 === 0, latencyMs: 118 },
          anthropic: { protocol: 'anthropic-messages', available: idx % 4 === 2 || /claude/iu.test(id), latencyMs: 165 },
          google: { protocol: 'google-generative-ai', available: idx % 4 === 3 || /gemini/iu.test(id), latencyMs: 129 },
          classification: idx % 4 === 0 ? 'both' : idx % 4 === 1 ? 'responses-preferred' : idx % 4 === 2 ? 'anthropic-only' : 'google-only',
        })) } })
      }
      const list = body.protocols ?? ['openai-responses', 'openai-completions', 'anthropic-messages', 'google-generative-ai']
      return Response.json({ ok: true, value: { results: list.map(protocol => (
        protocol === 'openai-completions'
          ? { protocol, available: true, latencyMs: 112 }
          : protocol === 'openai-responses'
            ? { protocol, available: true, latencyMs: 138 }
            : protocol === 'anthropic-messages'
              ? { protocol, available: true, latencyMs: 154 }
              : { protocol, available: true, latencyMs: 124 }
      )) } })
    }
    if (url.endsWith('/reasoning/probe')) {
      const body = JSON.parse(String(init?.body)) as { mode?: string; protocol?: string; model?: string; thinkingFormat?: string }
      if (body.mode === 'formats') {
        return Response.json({ ok: true, value: {
          mode: 'formats',
          protocol: 'openai-completions',
          model: body.model ?? 'gpt-5',
          recommendedFormat: 'deepseek',
          results: [
            { format: 'openai', wireSummary: 'reasoning_effort=high', accepted: true, emittedReasoning: false, emittedText: true, httpStatus: 200, latencyMs: 145 },
            { format: 'deepseek', wireSummary: 'thinking.type=enabled, reasoning_effort=high', accepted: true, emittedReasoning: true, emittedText: true, reasoningField: 'reasoning_content', httpStatus: 200, latencyMs: 162 },
            { format: 'openrouter', wireSummary: 'reasoning.effort=high', accepted: false, emittedReasoning: false, emittedText: false, httpStatus: 400, error: 'HTTP 400: unsupported reasoning field', latencyMs: 98 },
            { format: 'zai', wireSummary: 'thinking=enabled+keep, reasoning_effort=high', accepted: true, emittedReasoning: true, emittedText: true, reasoningField: 'reasoning_content', httpStatus: 200, latencyMs: 170 },
            { format: 'qwen', wireSummary: 'enable_thinking=true, reasoning_effort=high', accepted: false, emittedReasoning: false, emittedText: false, httpStatus: 400, error: 'HTTP 400: unknown parameter', latencyMs: 92 },
            { format: 'qwen-chat-template', wireSummary: 'chat_template_kwargs.enable_thinking=true', accepted: false, emittedReasoning: false, emittedText: false, httpStatus: 400, error: 'HTTP 400: unknown parameter', latencyMs: 88 },
          ],
        } })
      }
      return Response.json({ ok: true, value: {
        mode: 'levels',
        protocol: body.protocol ?? 'openai-responses',
        model: body.model ?? 'gpt-5',
        ...(body.thinkingFormat ? { thinkingFormat: body.thinkingFormat } : {}),
        canDisable: true,
        supportedLevels: ['minimal', 'low', 'medium', 'high'],
        reasoningObservedLevels: ['low', 'medium', 'high'],
        recommendedEfforts: { off: null, minimal: 'minimal', low: 'low', medium: 'medium', high: 'high' },
        results: [
          { level: 'off', wireSummary: 'reasoning.effort=none', accepted: true, emittedReasoning: false, emittedText: true, httpStatus: 200, latencyMs: 112 },
          { level: 'minimal', wireSummary: 'reasoning.effort=minimal', accepted: true, emittedReasoning: false, emittedText: true, httpStatus: 200, latencyMs: 138 },
          { level: 'low', wireSummary: 'reasoning.effort=low', accepted: true, emittedReasoning: true, emittedText: true, reasoningField: 'reasoning_summary', httpStatus: 200, latencyMs: 164 },
          { level: 'medium', wireSummary: 'reasoning.effort=medium', accepted: true, emittedReasoning: true, emittedText: true, reasoningField: 'reasoning_summary', httpStatus: 200, latencyMs: 185 },
          { level: 'high', wireSummary: 'reasoning.effort=high', accepted: true, emittedReasoning: true, emittedText: true, reasoningField: 'reasoning_summary', httpStatus: 200, latencyMs: 221 },
          { level: 'xhigh', wireSummary: 'reasoning.effort=xhigh', accepted: false, emittedReasoning: false, emittedText: false, httpStatus: 400, error: 'HTTP 400: invalid reasoning effort', latencyMs: 91 },
          { level: 'max', wireSummary: 'reasoning.effort=max', accepted: false, emittedReasoning: false, emittedText: false, httpStatus: 400, error: 'HTTP 400: invalid reasoning effort', latencyMs: 89 },
        ],
      } })
    }
    if (url.endsWith('/credentials/validate')) {
      const body = JSON.parse(String(init?.body)) as { protocol?: string; model?: string }
      return Response.json({ ok: true, value: {
        protocol: body.protocol ?? 'openai-responses',
        model: body.model ?? 'gpt-5',
        status: 'valid',
        checkedBy: 'request',
        httpStatus: 200,
        latencyMs: 156,
        message: 'HTTP 200: minimal model request succeeded',
        credentialTarget: 'runtime',
        runtimeConfigured: true,
        credentialSource: 'credentials.yaml',
      } })
    }
    if (url.endsWith('/models/resolve')) {
      const body = JSON.parse(String(init?.body)) as { models: string[] }
      return Response.json({ ok: true, value: { models: body.models.map(id => ({ id, ...capacity(id) })) } })
    }
    return Response.json({ ok: false, error: { message: 'External requests disabled in the fixture' } }, { status: 404 })
  }
}

let locale: 'zh' | 'en' = 'zh'

/** Choose the dictionary the host translator resolves first. */
export function setLocale(next: 'zh' | 'en'): void {
  locale = next
}

/** Minimal stand-in for the host's translator: the chosen locale, then zh, then en, then the key. */
export function translate(dictionaries: Record<string, Record<string, string>>, key: string, params?: Record<string, unknown>): string {
  const template = dictionaries[locale]?.[key] ?? dictionaries.zh[key] ?? dictionaries.en[key] ?? key
  return Object.entries(params ?? {}).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), template)
}
