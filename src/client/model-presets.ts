import bundledRegistry from '../../assets/model-presets.json' with { type: 'json' }

export type PresetReasoningLevel = 'off' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'
export type PresetReasoningEfforts = Partial<Record<PresetReasoningLevel, string | null>>

const LEVELS: readonly PresetReasoningLevel[] = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']

export interface ModelPreset {
  id: string
  name: string
  aliases: string[]
  /** Vendor the model belongs to; decides the reasoning dialect a relay must speak. */
  vendor?: string
  contextWindow?: number
  maxTokens?: number
  input?: Array<'text' | 'image'>
  /** Thinking levels the model offers, in the vendor's own spelling. */
  levels?: PresetReasoningLevel[]
  /** How thinking is switched off: through the thinking switch, through effort `none`, or never. */
  off?: 'disabled' | 'none' | false
  /** Level map for OpenAI-chat-completions routes that speak the vendor's dialect. */
  reasoningEfforts?: PresetReasoningEfforts
  /** Level map for the same model served through OpenRouter, which normalizes efforts its own way. */
  routerEfforts?: PresetReasoningEfforts
  /** pi-ai compat switches of the vendor's OpenAI-compatible endpoint. */
  compat?: Record<string, unknown>
  sourceLabel: string
  sourceUrl: string
}

export interface ModelPresetRegistry {
  version: number
  updatedAt: string
  presets: ModelPreset[]
}

/** The route a preset is applied to; its protocol decides how "off" is spelled. */
export interface PresetContext {
  protocol?: string
  openRouter?: boolean
}

export const ONLINE_PRESET_URL = 'https://raw.githubusercontent.com/Jensen-Yao/dsh-model-palette/main/assets/model-presets.json'
export const BUNDLED_PRESET_REGISTRY = validateRegistry(bundledRegistry)

/** Normalize model aliases without guessing across different model families. */
export function normalizeModelAlias(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/^~+/u, '')
    .replace(/:(?:free|batch|tee|exacto|nitro|floor|online|thinking|extended)$/u, '')
    .replace(/[._\s]+/gu, '-')
    .replace(/-+/gu, '-')
}

/** Catalog routes name models `<host>.<model>`; the host is not part of the model's name. */
const KNOWN_HOSTS = new Set([
  'openrouter', 'anthropic', 'openai', 'google', 'google-vertex', 'deepseek', 'moonshotai', 'zhipu', 'zai', 'minimax', 'xiaomi',
  'qwen', 'qwen-token-plan', 'xai', 'mistral', 'nvidia', 'together', 'fireworks', 'groq', 'baseten', 'cerebras', 'huggingface',
  'ant-ling', 'opencode', 'vercel-ai-gateway', 'cloudflare-ai-gateway', 'cloudflare-workers-ai', 'amazon-bedrock',
  'azure-openai-responses', 'github-copilot', 'kimi-coding',
])

/** Find a trustworthy exact alias match, including the final segment of provider/model ids. */
export function matchModelPreset(modelId: string, presets: readonly ModelPreset[]): ModelPreset | undefined {
  const normalized = normalizeModelAlias(modelId)
  const tail = normalizeModelAlias(modelId.split('/').at(-1) ?? modelId)
  const dot = modelId.indexOf('.')
  const hosted = dot > 0 && KNOWN_HOSTS.has(modelId.slice(0, dot)) ? modelId.slice(dot + 1) : undefined
  const hostedTail = hosted === undefined ? undefined : normalizeModelAlias(hosted.split('/').at(-1) ?? hosted)
  return presets.find(preset => preset.aliases.some((alias) => {
    const candidate = normalizeModelAlias(alias)
    return candidate === normalized || candidate === tail || (hostedTail !== undefined && candidate === hostedTail)
  }))
}

/**
 * The level map a preset yields on one route. Chat-completions routes take the
 * vendor's map, or OpenRouter's when they are OpenRouter. Responses and Messages
 * routes spell "off" themselves, so any off switch but "never" becomes `off: null`.
 */
export function presetEffortsFor(preset: ModelPreset, context: PresetContext = {}): PresetReasoningEfforts | undefined {
  const protocol = context.protocol ?? 'openai-completions'
  if (protocol === 'openai-completions') {
    const map = context.openRouter === true && preset.routerEfforts !== undefined ? preset.routerEfforts : preset.reasoningEfforts
    return map === undefined ? undefined : structuredClone(map)
  }
  if (preset.levels === undefined || preset.levels.length === 0) return undefined
  const efforts: PresetReasoningEfforts = {}
  if (preset.off !== false) efforts.off = null
  for (const level of preset.levels) efforts[level] = level
  return efforts
}

/**
 * Apply a preset to one model while retaining every unrelated compatibility
 * field. Limits, levels, and the vendor's compat switches fill only what the
 * model leaves empty unless `overwrite` is set.
 */
export function applyModelPreset(
  model: Record<string, unknown>,
  preset: ModelPreset,
  overwrite: boolean,
  context: PresetContext = {},
): Record<string, unknown> {
  const next = structuredClone(model)
  if (preset.contextWindow !== undefined && (overwrite || positiveInteger(next.contextWindow) === undefined)) {
    next.contextWindow = preset.contextWindow
  }
  if (preset.maxTokens !== undefined && (overwrite || positiveInteger(next.maxTokens) === undefined)) {
    next.maxTokens = preset.maxTokens
  }
  if (preset.input !== undefined && (overwrite || !Array.isArray(next.input) || next.input.length === 0)) {
    const seen = new Set(preset.input)
    next.input = (['text', 'image'] as const).filter(modality => seen.has(modality))
  }
  const efforts = presetEffortsFor(preset, context)
  if (efforts !== undefined && (overwrite || next.reasoningEfforts === undefined)) {
    next.reasoningEfforts = efforts
  }
  // Compat switches belong to OpenAI-chat-completions routes only; a route through
  // OpenRouter is spoken to in OpenRouter's own dialect.
  const protocol = context.protocol ?? 'openai-completions'
  if (protocol === 'openai-completions' && efforts !== undefined) {
    const compat = isRecord(next.compat) ? structuredClone(next.compat) : {}
    const source = context.openRouter === true ? { ...preset.compat, thinkingFormat: 'openrouter' } : preset.compat ?? {}
    let changed = false
    for (const [key, value] of Object.entries(source)) {
      if (!overwrite && compat[key] !== undefined) continue
      if (JSON.stringify(compat[key]) !== JSON.stringify(value)) {
        compat[key] = structuredClone(value)
        changed = true
      }
    }
    if (changed) next.compat = compat
  }
  return next
}

/** Load the current GitHub registry, retaining the bundled registry as an offline fallback. */
export async function loadOnlinePresetRegistry(fetcher: typeof fetch = fetch): Promise<ModelPresetRegistry> {
  const response = await fetcher(ONLINE_PRESET_URL, { cache: 'no-store', signal: AbortSignal.timeout(8_000) })
  if (!response.ok) throw new Error(`preset registry returned HTTP ${response.status}`)
  return validateRegistry(await response.json())
}

export function validateRegistry(value: unknown): ModelPresetRegistry {
  if (!isRecord(value) || typeof value.version !== 'number' || !Number.isInteger(value.version) || typeof value.updatedAt !== 'string' || !Array.isArray(value.presets)) {
    throw new TypeError('invalid model preset registry')
  }
  const presets = value.presets.map((entry) => {
    if (!isRecord(entry)
      || typeof entry.id !== 'string'
      || typeof entry.name !== 'string'
      || !Array.isArray(entry.aliases)
      || entry.aliases.some(alias => typeof alias !== 'string')
      || typeof entry.sourceLabel !== 'string'
      || typeof entry.sourceUrl !== 'string') {
      throw new TypeError('invalid model preset entry')
    }
    const contextWindow = optionalPositiveInteger(entry.contextWindow, 'contextWindow')
    const maxTokens = optionalPositiveInteger(entry.maxTokens, 'maxTokens')
    const input = entry.input === undefined ? undefined : validateInput(entry.input)
    const reasoningEfforts = entry.reasoningEfforts === undefined ? undefined : validateReasoningEfforts(entry.reasoningEfforts)
    const routerEfforts = entry.routerEfforts === undefined ? undefined : validateReasoningEfforts(entry.routerEfforts)
    const levels = entry.levels === undefined ? undefined : validateLevels(entry.levels)
    const off = entry.off === undefined ? undefined : validateOff(entry.off)
    const compat = entry.compat === undefined ? undefined : validateCompat(entry.compat)
    const vendor = entry.vendor === undefined ? undefined : validateVendor(entry.vendor)
    return {
      id: entry.id,
      name: entry.name,
      aliases: [...entry.aliases] as string[],
      ...(vendor === undefined ? {} : { vendor }),
      ...(contextWindow === undefined ? {} : { contextWindow }),
      ...(maxTokens === undefined ? {} : { maxTokens }),
      ...(input === undefined ? {} : { input }),
      ...(levels === undefined ? {} : { levels }),
      ...(off === undefined ? {} : { off }),
      ...(reasoningEfforts === undefined ? {} : { reasoningEfforts }),
      ...(routerEfforts === undefined ? {} : { routerEfforts }),
      ...(compat === undefined ? {} : { compat }),
      sourceLabel: entry.sourceLabel,
      sourceUrl: entry.sourceUrl,
    }
  })
  return { version: value.version, updatedAt: value.updatedAt, presets }
}

function optionalPositiveInteger(value: unknown, label: string): number | undefined {
  if (value === undefined) return undefined
  const parsed = positiveInteger(value)
  if (parsed === undefined) throw new TypeError(`${label} must be a positive integer`)
  return parsed
}

function positiveInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : undefined
}

function validateInput(value: unknown): Array<'text' | 'image'> {
  if (!Array.isArray(value) || value.some(item => item !== 'text' && item !== 'image')) {
    throw new TypeError('input must contain only text or image')
  }
  return [...new Set(value)] as Array<'text' | 'image'>
}

function validateLevels(value: unknown): PresetReasoningLevel[] {
  if (!Array.isArray(value) || value.length === 0 || value.some(level => !LEVELS.includes(level) || level === 'off')) {
    throw new TypeError('levels must list at least one thinking level')
  }
  return [...new Set(value)] as PresetReasoningLevel[]
}

function validateOff(value: unknown): ModelPreset['off'] {
  if (value !== false && value !== 'none' && value !== 'disabled') throw new TypeError('off must be "none", "disabled", or false')
  return value
}

function validateVendor(value: unknown): string {
  if (typeof value !== 'string' || value === '') throw new TypeError('vendor must be a non-empty string')
  return value
}

/** Compat switches must sit under pi-ai field names. */
function validateCompat(value: unknown): Record<string, unknown> {
  if (!isRecord(value) || Object.keys(value).some(key => !/^[a-zA-Z][a-zA-Z0-9]*$/u.test(key))) {
    throw new TypeError('compat must map pi-ai field names to values')
  }
  return structuredClone(value)
}

function validateReasoningEfforts(value: unknown): PresetReasoningEfforts {
  if (!isRecord(value)) throw new TypeError('reasoningEfforts must be an object')
  const levels = new Set<PresetReasoningLevel>(LEVELS)
  const result: PresetReasoningEfforts = {}
  for (const [level, wire] of Object.entries(value)) {
    if (!levels.has(level as PresetReasoningLevel) || wire !== null && (typeof wire !== 'string' || wire === '')) {
      throw new TypeError('reasoningEfforts contains an invalid level or wire value')
    }
    if (wire === null && level !== 'off') throw new TypeError('only reasoningEfforts.off may be null')
    result[level as PresetReasoningLevel] = wire
  }
  if (Object.keys(result).length === 0 || !Object.keys(result).some(level => level !== 'off')) {
    throw new TypeError('reasoningEfforts must offer at least one enabled level')
  }
  return result
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
