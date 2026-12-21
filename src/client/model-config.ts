import type { ModelPreset, PresetContext } from './model-presets.ts'
import { applyModelPreset, matchModelPreset } from './model-presets.ts'

export const PROVIDER_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/
export const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
export const REASONING_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'] as const
export type ReasoningLevel = typeof REASONING_LEVELS[number]
export type ReasoningEfforts = Partial<Record<ReasoningLevel, string | null>>

/** Compact token-count badge: 1050000 → "1.05M", 272000 → "272k", 4096 → "4096". */
export function formatTokenCount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '?'
  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    const text = millions >= 10 ? String(Math.round(millions)) : millions.toFixed(millions % 1 === 0 ? 0 : 2).replace(/0+$/u, '').replace(/\.$/u, '')
    return `${text}M`
  }
  if (value >= 1000) return `${Math.round(value / 1000)}k`
  return String(value)
}

export const MODEL_RENDER_LIMIT = 50
export const MODEL_RENDER_THRESHOLD = 60

/** Render cap for long model lists: above the threshold only the first N rows render until expanded. */
export function applyModelRenderLimit<T>(items: readonly T[], showAll: boolean): { rendered: readonly T[]; hidden: number } {
  if (showAll || items.length < MODEL_RENDER_THRESHOLD) return { rendered: items, hidden: 0 }
  return { rendered: items.slice(0, MODEL_RENDER_LIMIT), hidden: items.length - MODEL_RENDER_LIMIT }
}

export interface ModelCandidate {
  id: string
  name?: string
  contextWindow?: number
  maxTokens?: number
  input?: Array<'text' | 'image'>
}

export interface ProviderRetryRule {
  enabled: boolean
  maxRetries: number
  models: Record<string, number>
}

export interface ProtocolSplitResult {
  responsesProviderId: string
  responsesProfile: Record<string, unknown>
  completionsProviderId: string
  completionsProfile: Record<string, unknown>
  responsesRetry: ProviderRetryRule
  completionsRetry: ProviderRetryRule
}

export const UNIVERSAL_REASONING_EFFORTS: ReasoningEfforts = {
  off: null,
  minimal: 'minimal',
  low: 'low',
  medium: 'medium',
  high: 'high',
  xhigh: 'xhigh',
  max: 'max',
}

/** Reasoning levels OpenRouter documents for its unified reasoning parameter; used to prefill free-model forms. */
export const FREE_REASONING_EFFORTS: ReasoningEfforts = {
  off: null,
  minimal: 'minimal',
  low: 'low',
  medium: 'medium',
  high: 'high',
}

/** Prefill reasoning efforts for free models whose upstream catalog reports reasoning support. */
export function prefillFreeReasoningEfforts(
  models: readonly Record<string, unknown>[],
  reasoningIds: ReadonlySet<string>,
): { models: Record<string, unknown>[]; prefilled: number } {
  let prefilled = 0
  const next = models.map(model => {
    const id = typeof model.id === 'string' ? model.id : ''
    if (!reasoningIds.has(id) || model.reasoningEfforts !== undefined) return model
    prefilled += 1
    return { ...structuredClone(model), reasoningEfforts: structuredClone(FREE_REASONING_EFFORTS) }
  })
  return { models: next, prefilled }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function recordAt(value: unknown, path: readonly string[]): Record<string, unknown> | undefined {
  let current = value
  for (const part of path) {
    if (!isRecord(current)) return undefined
    current = current[part]
  }
  return isRecord(current) ? current : undefined
}

export function providerProfiles(value: unknown): Record<string, Record<string, unknown>> {
  const providers = recordAt(value, ['providers'])
  if (providers === undefined) return {}
  return Object.fromEntries(Object.entries(providers).filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1])))
}

export function deriveCredentialRef(provider: string): string {
  return `${provider.toUpperCase().replace(/[^A-Z0-9]+/gu, '_')}_API_KEY`
}

const NUMBERED_ID = /^(.*)-(\d+)$/u

/**
 * Route id for one more key on a vendor that is already configured:
 * `deepseek` → `deepseek-2`, then `deepseek-3`; a numbered route counts on
 * (`deepseek-2` → `deepseek-3`) and the retired `-copy` suffix folds in.
 */
export function nextProviderCopyId(sourceId: string, existingIds: readonly string[]): string {
  const existing = new Set(existingIds)
  const source = sourceId || 'provider'
  const numbered = NUMBERED_ID.exec(source)
  const base = /-copy(-\d+)?$/u.test(source)
    ? source.replace(/-copy(-\d+)?$/u, '')
    : numbered !== null && existing.has(numbered[1] ?? '') ? (numbered[1] ?? source)
    : source
  let suffix = 2
  while (existing.has(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

/** Sequence number of a route id allocated by nextProviderCopyId. */
export function providerCopyNumber(providerId: string): number | undefined {
  const numbered = NUMBERED_ID.exec(providerId)
  return numbered === null ? undefined : Number(numbered[2])
}

/**
 * Display name for a second route to the same vendor: "DeepSeek" → "DeepSeek 2",
 * "DeepSeek 2" → "DeepSeek 3". Only the number a previous copy added is replaced,
 * so a vendor's own "GPT 4" keeps its 4.
 */
export function providerCopyName(displayName: string, sourceId: string, copyId: string, pattern: string): string {
  const number = providerCopyNumber(copyId)
  if (number === undefined) return pattern.replace('{name}', displayName).replace('{n}', '')
  const source = NUMBERED_ID.exec(sourceId)
  const copy = NUMBERED_ID.exec(copyId)
  const name = displayName.trimEnd()
  // The ids share a stem (`deepseek-2` → `deepseek-3`), so the name's number was ours.
  const counted = source !== null && copy !== null && source[1] === copy[1]
  const base = counted && name.endsWith(` ${source[2]}`) ? name.replace(/ \d+$/u, '') : displayName
  return pattern.replace('{name}', base).replace('{n}', String(number))
}

/** Allocate a Completions branch id without replacing an existing provider. */
export function nextProtocolBranchId(sourceId: string, existingIds: readonly string[]): string {
  const base = `${sourceId || 'provider'}-completions`
  const existing = new Set(existingIds)
  if (!existing.has(base)) return base
  let suffix = 2
  while (existing.has(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

export function stringField(value: Record<string, unknown>, key: string): string {
  return typeof value[key] === 'string' ? value[key] : ''
}

export function modelRecords(profile: Record<string, unknown>): Record<string, unknown>[] {
  if (!Array.isArray(profile.models)) return []
  return profile.models.filter(isRecord).map(model => structuredClone(model))
}

/** Materialize a provider's effective model list and remove catalog-only overrides. */
export function materializeProviderModels(
  profile: Record<string, unknown>,
  models: readonly Record<string, unknown>[],
): Record<string, unknown> {
  const next = structuredClone(profile)
  next.models = models.map(model => structuredClone(model))
  delete next.modelOverrides
  return next
}

export function duplicateModelTemplate(model: Record<string, unknown>): Record<string, unknown> {
  const next = structuredClone(model)
  delete next.id
  delete next.name
  return next
}

export function duplicateModelIds(models: readonly Record<string, unknown>[]): string[] {
  const counts = new Map<string, number>()
  for (const model of models) {
    const id = typeof model.id === 'string' ? model.id.trim() : ''
    if (id !== '') counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id)
}

export function setOptionalString(source: Record<string, unknown>, key: string, value: string): Record<string, unknown> {
  const next = structuredClone(source)
  const normalized = value.trim()
  if (normalized === '') delete next[key]
  else next[key] = normalized
  return next
}

/** Preserve spaces while the user is typing in a free-text input; save() trims on commit. */
export function setEditableString(source: Record<string, unknown>, key: string, value: string): Record<string, unknown> {
  const next = structuredClone(source)
  if (value === '') delete next[key]
  else next[key] = value
  return next
}

export function setOptionalPositiveInteger(source: Record<string, unknown>, key: string, value: string): Record<string, unknown> {
  const next = structuredClone(source)
  if (value.trim() === '') {
    delete next[key]
    return next
  }
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${key} must be a positive integer`)
  next[key] = parsed
  return next
}

export function setInputModality(source: Record<string, unknown>, modality: 'text' | 'image', enabled: boolean): Record<string, unknown> {
  return setNamedInputModality(source, 'input', modality, enabled)
}

export type InputMode = 'inherit' | 'text' | 'text-image' | 'image'

export function inputMode(source: Record<string, unknown>, key = 'input'): InputMode {
  const input = Array.isArray(source[key]) ? source[key] : []
  const text = input.includes('text')
  const image = input.includes('image')
  if (text && image) return 'text-image'
  if (text) return 'text'
  if (image) return 'image'
  return 'inherit'
}

export function setInputMode(source: Record<string, unknown>, mode: InputMode, key = 'input'): Record<string, unknown> {
  const next = structuredClone(source)
  if (mode === 'inherit') delete next[key]
  else if (mode === 'text') next[key] = ['text']
  else if (mode === 'image') next[key] = ['image']
  else next[key] = ['text', 'image']
  return next
}

function setNamedInputModality(source: Record<string, unknown>, key: string, modality: 'text' | 'image', enabled: boolean): Record<string, unknown> {
  const next = structuredClone(source)
  const current = Array.isArray(next[key])
    ? next[key].filter((value): value is 'text' | 'image' => value === 'text' || value === 'image')
    : []
  const values = enabled ? [...new Set([...current, modality])] : current.filter(value => value !== modality)
  if (values.length === 0) delete next[key]
  else next[key] = values
  return next
}

export function setCompatField(source: Record<string, unknown>, key: string, value: unknown): Record<string, unknown> {
  const next = structuredClone(source)
  const compat = isRecord(next.compat) ? structuredClone(next.compat) : {}
  if (value === undefined || value === '') delete compat[key]
  else compat[key] = value
  if (Object.keys(compat).length === 0) delete next.compat
  else next.compat = compat
  return next
}

export function compatValue(source: Record<string, unknown>, key: string): unknown {
  return isRecord(source.compat) ? source.compat[key] : undefined
}

export function reasoningEffortsValue(source: Record<string, unknown>): false | ReasoningEfforts | undefined {
  if (source.reasoningEfforts === false) return false
  if (!isRecord(source.reasoningEfforts)) return undefined
  const efforts: ReasoningEfforts = {}
  for (const level of REASONING_LEVELS) {
    const value = source.reasoningEfforts[level]
    if (value === null || typeof value === 'string') efforts[level] = value
  }
  return efforts
}

export function hasUniversalReasoningEfforts(source: Record<string, unknown>): boolean {
  const efforts = reasoningEffortsValue(source)
  return efforts !== undefined && efforts !== false && REASONING_LEVELS.every(level => Object.hasOwn(efforts, level))
}

export function setReasoningMode(
  source: Record<string, unknown>,
  mode: 'inherit' | 'disabled' | 'all',
): Record<string, unknown> {
  const next = structuredClone(source)
  if (mode === 'inherit') delete next.reasoningEfforts
  else if (mode === 'disabled') next.reasoningEfforts = false
  else next.reasoningEfforts = structuredClone(UNIVERSAL_REASONING_EFFORTS)
  return next
}

export function setReasoningEffort(
  source: Record<string, unknown>,
  level: ReasoningLevel,
  enabled: boolean,
  wireValue?: string,
): Record<string, unknown> {
  const next = structuredClone(source)
  const current = reasoningEffortsValue(next)
  const efforts: ReasoningEfforts = current === undefined || current === false ? {} : structuredClone(current)
  if (!enabled) delete efforts[level]
  else if (level === 'off') efforts.off = wireValue?.trim() || null
  else efforts[level] = wireValue?.trim() || level
  if (!REASONING_LEVELS.some(candidate => candidate !== 'off' && Object.hasOwn(efforts, candidate))) delete next.reasoningEfforts
  else next.reasoningEfforts = efforts
  return next
}

/** Whether a route is OpenRouter itself, which normalizes reasoning its own way. */
export function isOpenRouterRoute(providerId: string, profile: Record<string, unknown>): boolean {
  if (providerId.toLocaleLowerCase().includes('openrouter')) return true
  try {
    const hostname = new URL(stringField(profile, 'baseURL')).hostname.toLocaleLowerCase()
    return hostname === 'openrouter.ai' || hostname.endsWith('.openrouter.ai')
  } catch {
    return false
  }
}

/** The protocol and dialect a preset is applied under. */
export function presetContext(providerId: string, profile: Record<string, unknown>): PresetContext {
  return { protocol: stringField(profile, 'api'), openRouter: isOpenRouterRoute(providerId, profile) }
}

/** Add selectable reasoning levels and provider-aware dispatch defaults without replacing manual compatibility values. */
export function applyUniversalReasoningDefaults(
  providerId: string,
  profile: Record<string, unknown>,
  model: Record<string, unknown>,
  presets?: readonly ModelPreset[],
  context: PresetContext = presetContext(providerId, profile),
): Record<string, unknown> {
  // A model the registry knows gets the levels its vendor documents; anything else gets all seven.
  const preset = presets === undefined ? undefined : matchModelPreset(stringField(model, 'id'), presets)
  const leveled = preset?.levels === undefined ? setReasoningMode(model, 'all') : applyModelPreset(model, preset, true, context)
  return applyReasoningDispatchDefaults(providerId, profile, leveled, context)
}

/** Add provider-aware reasoning dispatch compatibility without changing the model's offered levels. */
export function applyReasoningDispatchDefaults(
  providerId: string,
  profile: Record<string, unknown>,
  model: Record<string, unknown>,
  context: PresetContext = presetContext(providerId, profile),
): Record<string, unknown> {
  let next = structuredClone(model)
  const protocol = stringField(profile, 'api')
  if (protocol !== 'openai-completions') return next
  const explicitFormat = compatValue(next, 'thinkingFormat')
  const format = typeof explicitFormat === 'string' ? explicitFormat : inferThinkingFormat(providerId, profile, next)
  if (context.openRouter === true) {
    // OpenRouter takes one normalized `reasoning.effort` whatever the upstream vendor is.
    next = setCompatDefault(next, 'thinkingFormat', 'openrouter')
  } else if (format !== undefined) next = setCompatDefault(next, 'thinkingFormat', format)
  if (format === 'qwen' || format === 'qwen-chat-template' || format === 'chat-template') {
    next = setCompatDefault(next, 'supportsReasoningEffort', false)
  } else if (format !== 'openrouter' && format !== 'ant-ling' && format !== 'string-thinking') {
    next = setCompatDefault(next, 'supportsReasoningEffort', true)
  }
  return applyReasoningCompatibilityDefaults(protocol, next).model
}

/** Add reasoning controls to every explicitly declared model or override on one route. */
export function applyUniversalReasoningToProvider(
  providerId: string,
  profile: Record<string, unknown>,
  presets?: readonly ModelPreset[],
): { profile: Record<string, unknown>; changed: number } {
  const next = structuredClone(profile)
  const context = presetContext(providerId, next)
  let changed = 0
  const models = modelRecords(next).map((model) => {
    const updated = applyUniversalReasoningDefaults(providerId, next, model, presets, context)
    if (JSON.stringify(updated) !== JSON.stringify(model)) changed += 1
    return updated
  })
  if (models.length > 0) next.models = models
  if (isRecord(next.modelOverrides)) {
    const overrides = Object.fromEntries(Object.entries(next.modelOverrides).map(([modelId, value]) => {
      if (!isRecord(value)) return [modelId, value]
      const updated = applyUniversalReasoningDefaults(providerId, next, { id: modelId, ...value }, presets, context)
      delete updated.id
      if (JSON.stringify(updated) !== JSON.stringify(value)) changed += 1
      return [modelId, updated]
    }))
    next.modelOverrides = overrides
  }
  return { profile: next, changed }
}

/**
 * Ensure one selectable model offers reasoning levels, using modelOverrides for
 * inherited catalogs: the registry's levels when it knows the model, all seven otherwise.
 */
export function ensureModelReasoning(
  providerId: string,
  profile: Record<string, unknown>,
  modelId: string,
  presets?: readonly ModelPreset[],
): { profile: Record<string, unknown>; changed: boolean } {
  const next = structuredClone(profile)
  const context = presetContext(providerId, next)
  const models = modelRecords(next)
  const position = models.findIndex(model => model.id === modelId)
  if (position >= 0) {
    const current = models[position] ?? {}
    const updated = applyUniversalReasoningDefaults(providerId, next, current, presets, context)
    if (JSON.stringify(updated) === JSON.stringify(current)) return { profile: next, changed: false }
    models[position] = updated
    next.models = models
    return { profile: next, changed: true }
  }
  const overrides = isRecord(next.modelOverrides) ? structuredClone(next.modelOverrides) : {}
  const current = isRecord(overrides[modelId]) ? structuredClone(overrides[modelId]) : {}
  const updated = applyUniversalReasoningDefaults(providerId, next, { id: modelId, ...current }, presets, context)
  delete updated.id
  if (JSON.stringify(updated) === JSON.stringify(current)) return { profile: next, changed: false }
  overrides[modelId] = updated
  next.modelOverrides = overrides
  return { profile: next, changed: true }
}

function inferThinkingFormat(
  providerId: string,
  profile: Record<string, unknown>,
  model: Record<string, unknown>,
): string | undefined {
  const identity = `${providerId} ${stringField(profile, 'baseURL')} ${stringField(model, 'id')} ${stringField(model, 'name')}`.toLocaleLowerCase()
  if (identity.includes('openrouter')) return 'openrouter'
  if (identity.includes('deepseek')) return 'deepseek'
  if (identity.includes('qwen')) return 'qwen'
  if (identity.includes('zhipu') || identity.includes('bigmodel') || /\bglm[-_\s]/u.test(identity)) return 'zai'
  if (identity.includes('together')) return 'together'
  return undefined
}

function setCompatDefault(source: Record<string, unknown>, key: string, value: unknown): Record<string, unknown> {
  return compatValue(source, key) === undefined ? setCompatField(source, key, value) : structuredClone(source)
}

export interface CompatibilityRepairResult {
  profile: Record<string, unknown>
  changed: boolean
  repairedModels: string[]
}

/**
 * Add the replay fields required by DeepSeek reasoning models behind custom
 * OpenAI-compatible gateways. Explicit compatibility values always win.
 */
export function applyReasoningCompatibilityDefaults(
  protocol: string,
  model: Record<string, unknown>,
): { model: Record<string, unknown>; changed: boolean } {
  const next = structuredClone(model)
  if (protocol !== 'openai-completions') return { model: next, changed: false }
  const compat = isRecord(next.compat) ? structuredClone(next.compat) : {}
  const explicitThinkingFormat = typeof compat.thinkingFormat === 'string' ? compat.thinkingFormat : undefined
  if (explicitThinkingFormat !== undefined && explicitThinkingFormat !== 'deepseek') {
    return { model: next, changed: false }
  }
  const identity = [next.id, next.name]
    .filter((value): value is string => typeof value === 'string')
    .join(' ')
    .toLocaleLowerCase()
  const isDeepSeekDialect = explicitThinkingFormat === 'deepseek'
    || compat.requiresReasoningContentOnAssistantMessages === true
    || identity.includes('deepseek')
  if (!isDeepSeekDialect) return { model: next, changed: false }
  let changed = false
  if (isDeepSeekDialect && compat.thinkingFormat === undefined) {
    compat.thinkingFormat = 'deepseek'
    changed = true
  }
  if (compat.requiresReasoningContentOnAssistantMessages === undefined) {
    compat.requiresReasoningContentOnAssistantMessages = true
    changed = true
  }
  if (compat.supportsDeveloperRole === undefined) {
    compat.supportsDeveloperRole = false
    changed = true
  }
  if (changed) next.compat = compat
  return { model: next, changed }
}

/** Repair all eligible models in a provider profile without changing manual values. */
export function repairProviderCompatibility(
  profile: Record<string, unknown>,
  modelId?: string,
): CompatibilityRepairResult {
  const next = structuredClone(profile)
  const protocol = stringField(next, 'api')
  const sourceModels = modelRecords(next)
  const repairedModels: string[] = []
  const models = sourceModels.map((model) => {
    if (modelId !== undefined && model.id !== modelId) return structuredClone(model)
    const result = applyReasoningCompatibilityDefaults(protocol, model)
    if (result.changed) {
      repairedModels.push(typeof model.id === 'string' && model.id.trim() !== '' ? model.id.trim() : 'unknown model')
    }
    return result.model
  })
  if (repairedModels.length > 0) next.models = models
  if (isRecord(next.modelOverrides)) {
    const overrides = Object.fromEntries(Object.entries(next.modelOverrides).map(([id, value]) => {
      if (!isRecord(value) || (modelId !== undefined && id !== modelId)) return [id, value]
      const result = applyReasoningCompatibilityDefaults(protocol, { id, ...value })
      const updated = structuredClone(result.model)
      delete updated.id
      if (result.changed) repairedModels.push(id.trim() || 'unknown model')
      return [id, updated]
    }))
    if (repairedModels.length > 0) next.modelOverrides = overrides
  }
  return { profile: next, changed: repairedModels.length > 0, repairedModels }
}

const COMPLETIONS_COMPAT_FIELDS = new Set([
  'supportsStore',
  'supportsDeveloperRole',
  'supportsReasoningEffort',
  'supportsUsageInStreaming',
  'supportsFinishReason',
  'maxTokensField',
  'requiresToolResultName',
  'requiresAssistantAfterToolResult',
  'requiresNonNullAssistantContent',
  'requiresToolsWithToolHistory',
  'requiresThinkingAsText',
  'requiresReasoningContentOnAssistantMessages',
  'thinkingFormat',
  'chatTemplateKwargs',
  'chatTemplateArgs',
  'supportsThinkingTokenBudget',
  'thinkingTokenBudgetField',
  'vllmPriority',
  'supportsStrictMode',
  'cacheControlFormat',
  'promptCacheKeyMode',
  'supportsLongCacheRetention',
])

const RESPONSES_COMPAT_FIELDS = new Set([
  'supportsDeveloperRole',
  'supportsMaxOutputTokens',
  'supportsStrictMode',
  'promptCacheKeyMode',
  'supportsLongCacheRetention',
])

const ANTHROPIC_COMPAT_FIELDS = new Set([
  'supportsEagerToolInputStreaming',
  'supportsLongCacheRetention',
  'supportsCacheControlOnTools',
  'supportsTemperature',
  'forceAdaptiveThinking',
  'allowEmptySignature',
  'supportsStrictTools',
  'supportsMessageThreads',
  'supportsMidConvoSystemMessages',
  'supportsMidConvoToolChanges',
])

/** Google GenAI (`google-generative-ai`) declares `supportsStrictMode` in DSH 0.3 / pi-ai 1.10+. */
const GOOGLE_GENAI_COMPAT_FIELDS = new Set([
  'supportsStrictMode',
])

export function allowedCompatFieldsForProtocol(api: string): ReadonlySet<string> | undefined {
  if (api === 'openai-completions') return COMPLETIONS_COMPAT_FIELDS
  if (api === 'openai-responses') return RESPONSES_COMPAT_FIELDS
  if (api === 'anthropic-messages') return ANTHROPIC_COMPAT_FIELDS
  if (api === 'google-generative-ai') return GOOGLE_GENAI_COMPAT_FIELDS
  return undefined
}

/**
 * Strip compat keys that the target wire protocol does not declare so switching
 * between Anthropic, Chat Completions, and Responses never leaves invalid keys.
 */
export function sanitizeProviderCompatForProtocol(
  profile: Record<string, unknown>,
  nextApi: string,
): { profile: Record<string, unknown>; stripped: number } {
  const next = structuredClone(profile)
  const allowed = allowedCompatFieldsForProtocol(nextApi)
  let stripped = 0
  const prune = (record: Record<string, unknown>): Record<string, unknown> => {
    if (!isRecord(record.compat) || allowed === undefined) return record
    const kept: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(record.compat)) {
      if (allowed.has(key)) kept[key] = value
      else stripped += 1
    }
    if (Object.keys(kept).length === 0) delete record.compat
    else record.compat = kept
    return record
  }
  prune(next)
  if (Array.isArray(next.models)) {
    next.models = next.models.map(item => isRecord(item) ? prune(item) : item)
  }
  if (isRecord(next.modelOverrides)) {
    for (const value of Object.values(next.modelOverrides)) {
      if (isRecord(value)) prune(value)
    }
  }
  if (typeof next.baseURL === 'string') {
    const moved = baseURLForProtocol(next.baseURL, nextApi)
    if (moved !== next.baseURL) next.baseURL = moved
  }
  return { profile: next, stripped }
}

/**
 * Hosts that serve different wire protocols under different path prefixes: the
 * Anthropic dialect of api.deepseek.com answers under /anthropic and MiniMax
 * serves Anthropic under /anthropic but OpenAI under /v1. Switching protocols
 * without moving the URL sends every request to a 404, so the panel rewrites
 * it. Unknown hosts and paths we do not recognize are returned unchanged.
 */
const PROTOCOL_PATH_PREFIXES: Record<string, Partial<Record<string, string>>> = {
  'api.deepseek.com': { 'anthropic-messages': '/anthropic' },
  'api.minimax.io': { 'anthropic-messages': '/anthropic', 'openai-completions': '/v1' },
  'api.minimaxi.com': { 'anthropic-messages': '/anthropic', 'openai-completions': '/v1' },
}

/** Rewrite a base URL for the target wire protocol on prefix-split hosts. */
export function baseURLForProtocol(baseURL: string, nextApi: string): string {
  const text = String(baseURL ?? '').trim()
  if (!/^https?:\/\//iu.test(text)) return text
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return text
  }
  const table = PROTOCOL_PATH_PREFIXES[url.hostname.toLocaleLowerCase()]
  if (table === undefined) return text
  const prefixes = new Set(Object.values(table).filter((value): value is string => value !== undefined))
  const rest = url.pathname.replace(/\/+$/u, '')
  // A path that is not exactly one of the known prefixes is a setup we do not understand.
  if (rest !== '' && !prefixes.has(rest)) return text
  const moved = `${url.origin}${table[nextApi] ?? ''}`
  if (moved.replace(/\/+$/u, '') === text.replace(/\/+$/u, '')) return text
  return moved
}

const PROTOCOL_SUFFIX: Record<'openai-responses' | 'openai-completions' | 'anthropic-messages' | 'google-generative-ai', string> = {
  'openai-responses': 'responses',
  'openai-completions': 'completions',
  'anthropic-messages': 'anthropic',
  'google-generative-ai': 'google',
}

/** Allocate a collision-safe branch id for any target protocol (-responses / -completions / -anthropic / -google). */
export function nextProtocolRouteId(
  sourceId: string,
  targetProtocol: 'openai-responses' | 'openai-completions' | 'anthropic-messages' | 'google-generative-ai',
  existingIds: readonly string[],
): string {
  const stem = (sourceId || 'provider').replace(/-(?:responses|completions|anthropic|google|genai)$/u, '') || (sourceId || 'provider')
  const base = `${stem}-${PROTOCOL_SUFFIX[targetProtocol]}`
  const existing = new Set(existingIds)
  if (!existing.has(base)) return base
  let suffix = 2
  while (existing.has(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

function retainProtocolCompat(source: Record<string, unknown>, allowed: ReadonlySet<string>): Record<string, unknown> {
  const next = structuredClone(source)
  if (!isRecord(next.compat)) return next
  const compat = Object.fromEntries(Object.entries(next.compat).filter(([key]) => allowed.has(key)))
  if (Object.keys(compat).length === 0) delete next.compat
  else next.compat = compat
  return next
}

function protocolProfile(
  providerId: string,
  profile: Record<string, unknown>,
  api: 'openai-responses' | 'openai-completions',
  models: readonly Record<string, unknown>[],
): Record<string, unknown> {
  const allowed = api === 'openai-responses' ? RESPONSES_COMPAT_FIELDS : COMPLETIONS_COMPAT_FIELDS
  let next = retainProtocolCompat(profile, allowed)
  next.api = api
  next.models = models.map(model => retainProtocolCompat(model, allowed))
  delete next.modelOverrides
  if (api === 'openai-completions') {
    next.models = modelRecords(next).map(model => applyReasoningDispatchDefaults(providerId, next, model))
    next = repairProviderCompatibility(next).profile
  }
  return next
}

/** Split one explicit model route into Responses-first and Completions-only providers. */
export function splitProviderByProtocol(input: {
  providerId: string
  profile: Record<string, unknown>
  retry: ProviderRetryRule
  completionsOnlyIds: readonly string[]
  existingProviderIds: readonly string[]
}): ProtocolSplitResult {
  const models = modelRecords(input.profile)
  if (models.length === 0) throw new Error('protocol splitting requires explicitly configured models')
  const completionsOnly = new Set(input.completionsOnlyIds.map(id => id.trim()).filter(id => id !== ''))
  const responsesModels = models.filter(model => !completionsOnly.has(stringField(model, 'id').trim()))
  const completionsModels = models.filter(model => completionsOnly.has(stringField(model, 'id').trim()))
  if (completionsModels.length === 0) throw new Error('protocol splitting found no Completions-only models')
  if (responsesModels.length === 0) throw new Error('protocol splitting requires at least one Responses-capable model')

  const completionsProviderId = nextProtocolBranchId(input.providerId, input.existingProviderIds)
  const responsesProfile = protocolProfile(input.providerId, input.profile, 'openai-responses', responsesModels)
  const completionsProfile = protocolProfile(completionsProviderId, input.profile, 'openai-completions', completionsModels)
  completionsProfile.displayName = `${stringField(input.profile, 'displayName') || input.providerId} Completions`

  const retryEntries = Object.entries(input.retry.models)
  const responsesRetry = {
    ...structuredClone(input.retry),
    models: Object.fromEntries(retryEntries.filter(([modelId]) => !completionsOnly.has(modelId))),
  }
  const completionsRetry = {
    ...structuredClone(input.retry),
    models: Object.fromEntries(retryEntries.filter(([modelId]) => completionsOnly.has(modelId))),
  }
  return {
    responsesProviderId: input.providerId,
    responsesProfile,
    completionsProviderId,
    completionsProfile,
    responsesRetry,
    completionsRetry,
  }
}

/** Fill every model's missing capabilities from the registry, in the dialect of the route they sit on. */
export function applyMissingPresets(
  models: readonly Record<string, unknown>[],
  presets: readonly ModelPreset[],
  context: PresetContext = {},
): { models: Record<string, unknown>[]; applied: number } {
  let applied = 0
  const next = models.map((model) => {
    const id = typeof model.id === 'string' ? model.id : ''
    const preset = matchModelPreset(id, presets)
    if (preset === undefined) return structuredClone(model)
    const updated = applyModelPreset(model, preset, false, context)
    if (JSON.stringify(updated) !== JSON.stringify(model)) applied += 1
    return updated
  })
  return { models: next, applied }
}

export function mergeDiscoveredModels(
  models: readonly Record<string, unknown>[],
  discovered: readonly ModelCandidate[],
): { models: Record<string, unknown>[]; added: number; enriched: number } {
  const next = models.map(model => structuredClone(model))
  const index = new Map(next.map((model, position) => [typeof model.id === 'string' ? model.id : '', position]))
  let added = 0
  let enriched = 0
  for (const candidate of discovered) {
    const position = index.get(candidate.id)
    if (position === undefined) {
      next.push({
        id: candidate.id,
        ...(candidate.name === undefined ? {} : { name: candidate.name }),
        ...(candidate.contextWindow === undefined ? {} : { contextWindow: candidate.contextWindow }),
        ...(candidate.maxTokens === undefined ? {} : { maxTokens: candidate.maxTokens }),
        ...(candidate.input === undefined ? {} : { input: [...candidate.input] }),
      })
      index.set(candidate.id, next.length - 1)
      added += 1
      continue
    }
    const current = next[position] as Record<string, unknown>
    let changed = false
    if (candidate.name !== undefined && typeof current.name !== 'string') { current.name = candidate.name; changed = true }
    if (candidate.contextWindow !== undefined && typeof current.contextWindow !== 'number') { current.contextWindow = candidate.contextWindow; changed = true }
    if (candidate.maxTokens !== undefined && typeof current.maxTokens !== 'number') { current.maxTokens = candidate.maxTokens; changed = true }
    if (candidate.input !== undefined && (!Array.isArray(current.input) || current.input.length === 0)) { current.input = [...candidate.input]; changed = true }
    if (changed) enriched += 1
  }
  return { models: next, added, enriched }
}

/** Merge discovered endpoint metadata and immediately fill remaining known capabilities from presets. */
export function mergeDiscoveredModelsWithPresets(
  models: readonly Record<string, unknown>[],
  discovered: readonly ModelCandidate[],
  presets: readonly ModelPreset[],
  context: PresetContext = {},
): { models: Record<string, unknown>[]; added: number; enriched: number; presetsApplied: number } {
  const merged = mergeDiscoveredModels(models, discovered)
  const presetResult = applyMissingPresets(merged.models, presets, context)
  return { ...merged, models: presetResult.models, presetsApplied: presetResult.applied }
}

/** Import only the selected live OpenRouter :free variants without removing any existing model. */
export function importSelectedOpenRouterFreeModels(
  models: readonly Record<string, unknown>[],
  liveModels: readonly ModelCandidate[],
  selectedIds: readonly string[],
): { models: Record<string, unknown>[]; added: number; enriched: number } {
  const selected = new Set(selectedIds)
  return mergeDiscoveredModels(models, liveModels.filter(model => selected.has(model.id)))
}

/** Synchronize live OpenRouter :free variants while preserving every non-free and manually configured field. */
export function synchronizeOpenRouterFreeModels(
  models: readonly Record<string, unknown>[],
  liveModels: readonly ModelCandidate[],
): { models: Record<string, unknown>[]; added: number; enriched: number; removed: number } {
  const liveIds = new Set(liveModels.map(model => model.id))
  let removed = 0
  const retained = models.filter((model) => {
    const id = typeof model.id === 'string' ? model.id : ''
    const keep = !id.toLocaleLowerCase().endsWith(':free') || liveIds.has(id)
    if (!keep) removed += 1
    return keep
  })
  return { ...mergeDiscoveredModels(retained, liveModels), removed }
}
