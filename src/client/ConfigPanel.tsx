import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type {
  CredentialInfo, SettingsNamespaceView,
} from '@deepseek-ai/dsh-api-remotes/client'
import {
  fetchOpenRouterFreeModels,
  probeModelReasoningFormats,
  probeModelReasoningLevels,
  probeProviderModelProtocols,
  probeProviderProtocols,
  resolveProviderModels,
  revealCredential,
  syncProviderFreeModels,
  validateProviderApiKeys,
  validateProviderApiKey,
  type ApiKeyValidationResult,
  type BatchApiKeyValidationResult,
  type FreeSyncSummary,
  type ModelProtocolProbeResult,
  type OpenRouterFreeModelCatalog,
  type ProtocolProbeResult,
  type ReasoningFormatsProbeResponse,
  type ReasoningLevelsProbeResponse,
  type WireProtocol,
} from './config-api.ts'
import { ProviderIcon, providerBrandColor } from './ProviderIcon.tsx'
import {
  CATALOG_TEMPLATES,
  CUSTOM_TEMPLATES,
  SUBSCRIPTION_TEMPLATES,
  catalogTemplateOf,
  filterTemplates,
  materializeCatalogRoute,
  providerMeta,
  providerProtocolLabel,
  type ProviderTemplate,
} from './provider-catalog.ts'
import {
  CREDENTIAL_REF_PATTERN,
  PROVIDER_ID_PATTERN,
  REASONING_LEVELS,
  applyMissingPresets,
  applyReasoningDispatchDefaults,
  applyUniversalReasoningDefaults,
  applyUniversalReasoningToProvider,
  applyModelRenderLimit,
  compatValue,
  deriveCredentialRef,
  duplicateModelIds,
  duplicateModelTemplate,
  formatTokenCount,
  inputMode,
  importSelectedOpenRouterFreeModels,
  isRecord,
  isOpenRouterRoute,
  materializeProviderModels,
  mergeDiscoveredModels,
  mergeDiscoveredModelsWithPresets,
  modelRecords,
  nextProtocolRouteId,
  nextProviderCopyId,
  prefillFreeReasoningEfforts,
  presetContext,
  providerCopyName,
  providerProfiles,
  repairProviderCompatibility,
  reasoningEffortsValue,
  sanitizeProviderCompatForProtocol,
  setCompatField,
  setEditableString,
  setInputMode,
  setOptionalPositiveInteger,
  setOptionalString,
  setReasoningEffort,
  setReasoningMode,
  splitProviderByProtocol,
  stringField,
  type ProviderRetryRule,
} from './model-config.ts'
import {
  BUNDLED_PRESET_REGISTRY,
  applyModelPreset,
  loadOnlinePresetRegistry,
  matchModelPreset,
  type ModelPreset,
  type ModelPresetRegistry,
} from './model-presets.ts'
import type { PaletteApi } from './remote-compat.ts'
import { settingsEntry } from '../settings-namespace.ts'
import { ConfigTransferPanel } from './ConfigTransferPanel.tsx'
import { Icon } from './icons.tsx'
import { Modal } from './Modal.tsx'
import { Popover } from './popover.tsx'
import { modelAlias, modelKind, modelTitle } from './model-identity.ts'

interface ConfigPanelProps {
  api: PaletteApi
  isLoopback: boolean
  /** Provider opened first when the panel mounts (opened from the model list's rail). */
  initialProviderId?: string
  /** Optional model id to open straight into the Model Editor modal when mounting. */
  initialModelId?: string
  /** Parent navigation invokes the current guard before unmounting the editor. */
  onLeaveGuardChange?: (guard: (() => boolean) | null) => void
  t: (key: string, params?: Record<string, unknown>) => string
}

const SETTINGS_NAMESPACE = 'llm-pi-ai'
const RETRY_SETTINGS_NAMESPACE = 'dsh-model-palette'
const MAX_REQUEST_RETRIES = 1_000
const PROTOCOL_SCAN_BATCH_SIZE = 100
const PROTOCOLS: readonly WireProtocol[] = ['openai-responses', 'openai-completions', 'anthropic-messages', 'google-generative-ai']
const PROTOCOL_CARDS: ReadonlyArray<{
  id: WireProtocol
  icon: string
  title: string
  short: string
  endpoint: string
}> = [
  { id: 'openai-responses', icon: 'responses', title: 'OpenAI Responses', short: 'Resp', endpoint: '/responses' },
  { id: 'openai-completions', icon: 'completions', title: 'Chat Completions', short: 'ChatC', endpoint: '/chat/completions' },
  { id: 'anthropic-messages', icon: 'anthropiccompat', title: 'Anthropic Messages', short: 'Ath', endpoint: '/v1/messages' },
  { id: 'google-generative-ai', icon: 'google', title: 'Google GenAI', short: 'GenAI', endpoint: '/v1beta/models' },
]

function protocolShortBadge(protocol: string): string {
  if (protocol === 'openai-responses') return 'Resp'
  if (protocol === 'openai-completions') return 'ChatC'
  if (protocol === 'anthropic-messages') return 'Ath'
  if (protocol === 'google-generative-ai') return 'GenAI'
  return ''
}
const THINKING_FORMATS = [
  'openai', 'deepseek', 'openrouter', 'together', 'zai', 'qwen',
  'chat-template', 'qwen-chat-template', 'string-thinking', 'ant-ling',
] as const
const LEGAL_API_KEY = /^[\x21-\x7E]+$/

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function cloneProfile(value: unknown): Record<string, unknown> {
  return isRecord(value) ? structuredClone(value) : { api: 'openai-responses', models: [] }
}

type RequestRetryDraft = ProviderRetryRule

function requestRetryProfiles(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value) || !isRecord(value.requestRetries) || !isRecord(value.requestRetries.providers)) return {}
  return Object.fromEntries(Object.entries(value.requestRetries.providers)
    .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1])))
}

function cloneRequestRetryDraft(value: unknown): RequestRetryDraft {
  if (!isRecord(value)) return { enabled: false, maxRetries: 0, models: {} }
  const models = isRecord(value.models)
    ? Object.fromEntries(Object.entries(value.models).filter((entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] <= MAX_REQUEST_RETRIES))
    : {}
  return {
    enabled: value.enabled !== false,
    maxRetries: typeof value.maxRetries === 'number' && Number.isInteger(value.maxRetries) && value.maxRetries >= 0 && value.maxRetries <= MAX_REQUEST_RETRIES
      ? value.maxRetries
      : 0,
    models,
  }
}

function requestRetrySignature(value: RequestRetryDraft): string {
  return JSON.stringify(value)
}

function parseRequestRetryCount(value: string): number {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > MAX_REQUEST_RETRIES) {
    throw new Error(`request retries must be an integer from 0 to ${MAX_REQUEST_RETRIES}`)
  }
  return parsed
}

function modelRetryMode(value: RequestRetryDraft, modelId: string): 'inherit' | 'disabled' | 'custom' {
  if (!Object.hasOwn(value.models, modelId)) return 'inherit'
  return value.models[modelId] === 0 ? 'disabled' : 'custom'
}

function positiveIntegerText(value: unknown): string {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? String(value) : ''
}

function booleanChoice(value: unknown): string {
  return value === true ? 'true' : value === false ? 'false' : ''
}

/** Tinted icon tile background derived from the brand accent or custom monogram hue. */
function tileStyle(icon: string, label?: string): CSSProperties | undefined {
  const color = providerBrandColor(icon, label)
  if (color === undefined) return undefined
  return { background: `color-mix(in srgb, ${color} 13%, transparent)` }
}

function sourcePreset(model: Record<string, unknown>, presets: readonly ModelPreset[]): ModelPreset | undefined {
  return typeof model.id === 'string' ? matchModelPreset(model.id, presets) : undefined
}

/** Resolve free-typed preset text by exact id, exact name, or unique name substring. */
function resolvePresetInput(text: string, presets: readonly ModelPreset[]): ModelPreset | undefined {
  const needle = text.trim()
  if (needle === '') return undefined
  const lower = needle.toLocaleLowerCase()
  const byId = presets.find(preset => preset.id.toLocaleLowerCase() === lower)
  if (byId !== undefined) return byId
  const byName = presets.find(preset => preset.name.toLocaleLowerCase() === lower)
  if (byName !== undefined) return byName
  const contains = presets.filter(preset => preset.name.toLocaleLowerCase().includes(lower) || preset.id.toLocaleLowerCase().includes(lower))
  return contains.length === 1 ? contains[0] : undefined
}

/** Top preset suggestions while the user types in the model-editor preset search box. */
function findPresetCandidates(text: string, presets: readonly ModelPreset[], limit = 6): ModelPreset[] {
  const needle = text.trim().toLocaleLowerCase()
  if (needle === '') return []
  return presets
    .filter(preset => preset.name.toLocaleLowerCase().includes(needle)
      || preset.id.toLocaleLowerCase().includes(needle)
      || preset.aliases.some(alias => alias.toLocaleLowerCase().includes(needle)))
    .slice(0, limit)
}

function draftSignature(providerId: string, draft: Record<string, unknown>): string {
  return JSON.stringify({ providerId, draft })
}

function apiKeyValidationLabel(status: ApiKeyValidationResult['status'] | 'missing'): string {
  switch (status) {
    case 'valid': return 'config.apiKeyValidationValid'
    case 'invalid': return 'config.apiKeyValidationInvalid'
    case 'blocked': return 'config.apiKeyValidationBlocked'
    case 'unavailable': return 'config.apiKeyValidationUnavailable'
    case 'unknown': return 'config.apiKeyValidationUnknown'
    case 'missing': return 'config.apiKeyValidationMissing'
  }
}

function protocolClassificationLabel(classification: ModelProtocolProbeResult['classification']): string {
  switch (classification) {
    case 'responses-preferred': return 'config.protocolScanResponses'
    case 'completions-only': return 'config.protocolScanCompletionsOnly'
    case 'anthropic-only': return 'config.protocolScanAnthropicOnly'
    case 'google-only': return 'config.protocolScanGoogleOnly'
    case 'both': return 'config.protocolScanBoth'
    case 'unsupported': return 'config.protocolScanUnsupported'
  }
}

function protocolProbeFailureFeedback(results: readonly ProtocolProbeResult[]): string {
  if (results.some(result => result.failure === 'authentication')) return 'config.protocolProbeAuthentication'
  if (results.some(result => result.failure === 'blocked')) return 'config.protocolProbeBlocked'
  if (results.some(result => result.failure === 'unavailable' || result.failure === 'transport')) return 'config.protocolProbeTransient'
  return 'config.protocolProbeNone'
}

function firstConfiguredModelId(profile: Record<string, unknown>): string {
  const declared = modelRecords(profile).find(model => typeof model.id === 'string' && model.id.trim() !== '')
  if (typeof declared?.id === 'string') return declared.id.trim()
  const overrides = isRecord(profile.modelOverrides) ? Object.keys(profile.modelOverrides) : []
  return overrides.find(id => id.trim() !== '')?.trim() ?? ''
}

function liveCatalogCandidates(value: unknown): Record<string, Record<string, unknown>[]> {
  if (!isRecord(value) || !Array.isArray(value.groups)) return {}
  return Object.fromEntries(value.groups.filter(isRecord).flatMap(group => {
    const provider = stringField(group, 'id')
    if (provider === '' || !Array.isArray(group.models)) return []
    const models = group.models.filter(isRecord).flatMap(model => {
      const id = stringField(model, 'id').trim()
      if (id === '') return []
      return [{
        id,
        ...(stringField(model, 'name') === '' ? {} : { name: stringField(model, 'name') }),
      }]
    })
    return [[provider, models]]
  }))
}

function mergeCatalogOverrides(
  models: readonly Record<string, unknown>[],
  profile: Record<string, unknown>,
): Record<string, unknown>[] {
  const overrides = isRecord(profile.modelOverrides) ? profile.modelOverrides : {}
  const merged = new Map(models.map((model) => {
    const id = stringField(model, 'id')
    const configured = overrides[id]
    return [id, {
      ...structuredClone(model),
      ...(isRecord(configured) ? structuredClone(configured) : {}),
      id,
    }]
  }))
  for (const [id, value] of Object.entries(overrides)) {
    if (!merged.has(id) && isRecord(value)) merged.set(id, { id, ...structuredClone(value) })
  }
  return [...merged.values()]
}

const MODEL_OVERRIDE_FIELDS = ['name', 'contextWindow', 'maxTokens', 'input', 'reasoningEfforts', 'compat'] as const

interface FreeSyncDraft {
  enabled: boolean
  intervalHours: number
}

function cloneFreeSyncDraft(value: unknown): FreeSyncDraft {
  if (!isRecord(value)) return { enabled: false, intervalHours: 6 }
  const interval = typeof value.intervalHours === 'number' && Number.isInteger(value.intervalHours) && value.intervalHours >= 0 && value.intervalHours <= 168
    ? value.intervalHours
    : 6
  return { enabled: value.enabled === true, intervalHours: interval }
}

function freeSyncProviders(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value) || !isRecord(value.freeSync) || !isRecord(value.freeSync.providers)) return {}
  return Object.fromEntries(Object.entries(value.freeSync.providers)
    .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1])))
}

function freeSyncStates(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value) || !isRecord(value.freeSync) || !isRecord(value.freeSync.state)) return {}
  return Object.fromEntries(Object.entries(value.freeSync.state)
    .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1])))
}

function catalogOverrides(
  catalog: readonly Record<string, unknown>[],
  models: readonly Record<string, unknown>[],
): Record<string, Record<string, unknown>> | undefined {
  const catalogIds = new Set(catalog.map(model => stringField(model, 'id')))
  const modelIds = new Set(models.flatMap(model => typeof model.id === 'string' && model.id.trim() !== '' ? [model.id.trim()] : []))
  if (catalogIds.size !== modelIds.size || [...catalogIds].some(id => !modelIds.has(id))) return undefined
  const defaults = new Map(catalog.map(model => [stringField(model, 'id'), model] as const))
  const overrides: Record<string, Record<string, unknown>> = {}
  for (const model of models) {
    const id = typeof model.id === 'string' ? model.id.trim() : ''
    const base = defaults.get(id)
    if (base === undefined) return undefined
    const override: Record<string, unknown> = {}
    for (const field of MODEL_OVERRIDE_FIELDS) {
      if (model[field] !== undefined && JSON.stringify(model[field]) !== JSON.stringify(base[field])) {
        override[field] = structuredClone(model[field])
      }
    }
    if (Object.keys(override).length > 0) overrides[id] = override
  }
  return overrides
}

function mergeModelCandidates(...groups: readonly (readonly Record<string, unknown>[])[]): Record<string, unknown>[] {
  const merged = new Map<string, Record<string, unknown>>()
  for (const group of groups) {
    for (const candidate of group) {
      const id = stringField(candidate, 'id')
      if (id !== '') merged.set(id, { ...(merged.get(id) ?? { id }), ...structuredClone(candidate), id })
    }
  }
  return [...merged.values()]
}

function isOpenRouterProfile(providerId: string, profile: Record<string, unknown>): boolean {
  return isOpenRouterRoute(providerId, profile)
}

export function ConfigPanel({ api, isLoopback, initialProviderId, initialModelId, onLeaveGuardChange, t }: ConfigPanelProps) {
  const [namespace, setNamespace] = useState<SettingsNamespaceView | null>(null)
  const [retryNamespace, setRetryNamespace] = useState<SettingsNamespaceView | null>(null)
  const [providerId, setProviderId] = useState('')
  const [creating, setCreating] = useState(false)
  const [draft, setDraft] = useState<Record<string, unknown>>({ api: 'openai-responses', models: [] })
  const [baselineSignature, setBaselineSignature] = useState('')
  const [retryDraft, setRetryDraft] = useState<RequestRetryDraft>({ enabled: false, maxRetries: 0, models: {} })
  const [retryBaselineSignature, setRetryBaselineSignature] = useState('')
  const [previousProviderId, setPreviousProviderId] = useState('')
  const [modelQuery, setModelQuery] = useState('')
  const [modelFilter, setModelFilter] = useState<'all' | 'reasoning' | 'vision' | 'incomplete'>('all')
  const [credential, setCredential] = useState<CredentialInfo | null>(null)
  const [keyDraft, setKeyDraft] = useState('')
  const [keyVisible, setKeyVisible] = useState(false)
  const [registry, setRegistry] = useState<ModelPresetRegistry>(BUNDLED_PRESET_REGISTRY)
  const [presetState, setPresetState] = useState<'bundled' | 'loading' | 'online' | 'error'>('bundled')
  const [manualPresets, setManualPresets] = useState<Record<number, string>>({})
  const [protocolResults, setProtocolResults] = useState<ProtocolProbeResult[] | null>(null)
  const [modelProtocolResults, setModelProtocolResults] = useState<ModelProtocolProbeResult[] | null>(null)
  const [protocolScanProgress, setProtocolScanProgress] = useState<{ done: number; total: number } | null>(null)
  const [reasoningLevelsProbe, setReasoningLevelsProbe] = useState<ReasoningLevelsProbeResponse | null>(null)
  const [reasoningFormatsProbe, setReasoningFormatsProbe] = useState<ReasoningFormatsProbeResponse | null>(null)
  const [reasoningProbeBusy, setReasoningProbeBusy] = useState<'levels' | 'formats' | null>(null)
  const [modelQuickPing, setModelQuickPing] = useState<{ modelId: string; result: ApiKeyValidationResult } | null>(null)
  const [modelPingBusy, setModelPingBusy] = useState(false)
  const [copiedModelId, setCopiedModelId] = useState<string | null>(null)
  const pendingInitialModelRef = useRef<{ providerId: string; modelId: string } | null>(
    initialProviderId !== undefined && initialModelId !== undefined
      ? { providerId: initialProviderId, modelId: initialModelId }
      : null,
  )
  const [narrowPane, setNarrowPane] = useState<'list' | 'detail'>('detail')
  const [protocolTestModelId, setProtocolTestModelId] = useState('')
  const [apiKeyValidation, setApiKeyValidation] = useState<ApiKeyValidationResult | null>(null)
  const [batchApiKeyValidation, setBatchApiKeyValidation] = useState<BatchApiKeyValidationResult[] | null>(null)
  const [openRouterFreeCatalog, setOpenRouterFreeCatalog] = useState<OpenRouterFreeModelCatalog | null>(null)
  const [openRouterFreeSelection, setOpenRouterFreeSelection] = useState<string[]>([])
  const [openRouterFreeQuery, setOpenRouterFreeQuery] = useState('')
  const [liveCatalogModels, setLiveCatalogModels] = useState<Record<string, Record<string, unknown>[]>>({})
  const [busy, setBusy] = useState<'load' | 'save' | 'delete' | 'probe' | 'openrouter-free' | 'protocol-probe' | 'protocol-scan' | 'protocol-split' | 'api-key-validation' | 'api-key-batch' | 'reveal' | 'presets' | 'free-sync' | 'transfer' | null>('load')
  const [providerQuery, setProviderQuery] = useState('')
  const [providerFilter, setProviderFilter] = useState<'all' | 'needs-key' | 'free-sync'>('all')
  const [templateQuery, setTemplateQuery] = useState('')
  const [freeSyncDraft, setFreeSyncDraft] = useState<FreeSyncDraft | null>(null)
  const [freeSyncInfo, setFreeSyncInfo] = useState<Record<string, unknown> | undefined>(undefined)
  const [modelImport, setModelImport] = useState<{ models: Record<string, unknown>[]; query: string; selection: string[] } | null>(null)
  const [credentialStatus, setCredentialStatus] = useState<Record<string, 'configured' | 'missing' | 'unknown'>>({})
  const [showAllModels, setShowAllModels] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const profiles = useMemo(
    () => namespace === null ? {} : providerProfiles(namespace.user ?? namespace.value),
    [namespace],
  )
  const providerIds = useMemo(() => Object.keys(profiles).sort((left, right) => left.localeCompare(right)), [profiles])
  const explicitModels = useMemo(() => modelRecords(draft), [draft])
  const models = useMemo(() => explicitModels.length > 0
    ? explicitModels
    : mergeCatalogOverrides(liveCatalogModels[providerId] ?? [], draft), [draft, explicitModels, liveCatalogModels, providerId])
  const catalogBacked = !creating && explicitModels.length === 0
  const isCatalogDraft = catalogTemplateOf(providerId.trim())?.catalog === true && explicitModels.length === 0
  const compatibilityRepair = useMemo(() => repairProviderCompatibility(draft), [draft])
  const deferredModelQuery = useDeferredValue(modelQuery)
  const modelFilterCounts = useMemo(() => {
    let reasoning = 0
    let vision = 0
    let incomplete = 0
    for (const model of models) {
      const efforts = reasoningEffortsValue(model)
      if (efforts !== undefined && efforts !== false) reasoning += 1
      if (inputMode(model) === 'text-image' || inputMode(model) === 'image') vision += 1
      const hasContext = typeof model.contextWindow === 'number' && Number.isFinite(model.contextWindow) && model.contextWindow > 0
      const hasOutput = typeof model.maxTokens === 'number' && Number.isFinite(model.maxTokens) && model.maxTokens > 0
      if (!hasContext || !hasOutput) incomplete += 1
    }
    return { all: models.length, reasoning, vision, incomplete }
  }, [models])
  const visibleModels = useMemo(() => {
    const query = deferredModelQuery.trim().toLocaleLowerCase()
    return models.map((model, index) => ({ model, index })).filter(({ model }) => {
      if (modelFilter === 'reasoning') {
        const efforts = reasoningEffortsValue(model)
        if (efforts === undefined || efforts === false) return false
      } else if (modelFilter === 'vision') {
        const mode = inputMode(model)
        if (mode !== 'text-image' && mode !== 'image') return false
      } else if (modelFilter === 'incomplete') {
        const hasContext = typeof model.contextWindow === 'number' && Number.isFinite(model.contextWindow) && model.contextWindow > 0
        const hasOutput = typeof model.maxTokens === 'number' && Number.isFinite(model.maxTokens) && model.maxTokens > 0
        if (hasContext && hasOutput) return false
      }
      return query === '' || [model.id, model.name]
        .some(value => typeof value === 'string' && value.toLocaleLowerCase().includes(query))
    })
  }, [deferredModelQuery, modelFilter, models])
  const { rendered: renderedModels, hidden: hiddenModels } = useMemo(
    () => applyModelRenderLimit(visibleModels, showAllModels),
    [showAllModels, visibleModels],
  )
  const protocol = stringField(draft, 'api')
  const activeCatalogTemplate = catalogTemplateOf(providerId.trim())
  const effectiveBaseURL = stringField(draft, 'baseURL').trim() || activeCatalogTemplate?.baseURL || ''
  const effectiveProtocol = protocol.trim() || activeCatalogTemplate?.api || ''
  const hasBaseURL = effectiveBaseURL !== ''
  const protocolTestModel = models.find(model => model.id === protocolTestModelId)
    ?? models.find(model => typeof model.id === 'string' && model.id.trim() !== '')
  const protocolTestModelValue = typeof protocolTestModel?.id === 'string' ? protocolTestModel.id : ''
  const hasApiKey = keyDraft.trim() !== '' || credential?.configured === true
  const recommendedProtocol = protocolResults?.filter(result => result.available).length === 1
    ? protocolResults.find(result => result.available)?.protocol
    : undefined
  const credentialRef = stringField(draft, 'apiKeyEnv') || deriveCredentialRef(providerId || 'provider')
  const retryDirty = retryBaselineSignature !== '' && requestRetrySignature(retryDraft) !== retryBaselineSignature
  const dirty = baselineSignature !== '' && (draftSignature(providerId, draft) !== baselineSignature || keyDraft !== '' || retryDirty)
  const batchProblemCount = batchApiKeyValidation?.filter(result => result.status !== 'valid').length ?? 0
  const openRouterProfile = isOpenRouterProfile(providerId, draft)
  const configuredProviderCards = useMemo(() => providerIds.map((id) => {
    const profile = profiles[id] ?? {}
    const meta = providerMeta(id, profile)
    const declared = modelRecords(profile)
    const count = declared.length > 0
      ? declared.length
      : (liveCatalogModels[id]?.length ?? (isRecord(profile.modelOverrides) ? Object.keys(profile.modelOverrides).length : 0))
    const ref = stringField(profile, 'apiKeyEnv')
    return {
      id,
      displayName: stringField(profile, 'displayName') || meta.brandName || id,
      icon: meta.icon,
      modelCount: count,
      protocol: stringField(profile, 'api'),
      baseURL: stringField(profile, 'baseURL'),
      freeSync: freeSyncProviders(retryNamespace?.value)[id]?.enabled === true,
      active: id === providerId,
      keyDot: ref === '' ? 'none' : credentialStatus[ref] ?? 'unknown',
    }
  }), [credentialStatus, liveCatalogModels, profiles, providerIds, providerId, retryNamespace])
  const filteredProviderCards = useMemo(() => {
    const needle = providerQuery.trim().toLocaleLowerCase()
    return configuredProviderCards.filter(card => {
      const matchesFilter = providerFilter === 'all'
        || providerFilter === 'needs-key' && card.keyDot === 'missing'
        || providerFilter === 'free-sync' && card.freeSync
      const searchText = `${card.displayName} ${card.id} ${card.protocol} ${providerProtocolLabel(card.protocol)} ${card.baseURL}`.toLocaleLowerCase()
      return matchesFilter && (needle === '' || searchText.includes(needle))
    })
  }, [configuredProviderCards, providerFilter, providerQuery])
  const configuredModelIds = useMemo(() => new Set([
    ...models.flatMap(model => typeof model.id === 'string' ? [model.id] : []),
    ...(isRecord(draft.modelOverrides) ? Object.keys(draft.modelOverrides) : []),
  ]), [draft, models])
  const visibleOpenRouterFreeModels = useMemo(() => {
    const query = openRouterFreeQuery.trim().toLocaleLowerCase()
    return (openRouterFreeCatalog?.models ?? []).filter(model => query === '' || [model.id, model.name]
      .some(value => typeof value === 'string' && value.toLocaleLowerCase().includes(query)))
  }, [openRouterFreeCatalog, openRouterFreeQuery])
  const visibleModelImport = useMemo(() => {
    if (modelImport === null) return []
    const query = modelImport.query.trim().toLocaleLowerCase()
    return modelImport.models.filter(model => query === '' || [model.id, model.name]
      .some(value => typeof value === 'string' && value.toLocaleLowerCase().includes(query)))
  }, [modelImport])
  const modelProtocolSummary = useMemo(() => ({
    responses: modelProtocolResults?.filter(result => result.classification === 'responses-preferred' || result.classification === 'both').length ?? 0,
    completionsOnly: modelProtocolResults?.filter(result => result.classification === 'completions-only').length ?? 0,
    anthropicOnly: modelProtocolResults?.filter(result => result.classification === 'anthropic-only').length ?? 0,
    googleOnly: modelProtocolResults?.filter(result => result.classification === 'google-only').length ?? 0,
    unsupported: modelProtocolResults?.filter(result => result.classification === 'unsupported').length ?? 0,
  }), [modelProtocolResults])
  const protocolSplitPreview = useMemo(() => {
    if (modelProtocolResults === null || modelProtocolSummary.responses === 0 || modelProtocolSummary.completionsOnly === 0) return null
    try {
      return splitProviderByProtocol({
        providerId: providerId.trim(),
        profile: materializeProviderModels(draft, models),
        retry: retryDraft,
        completionsOnlyIds: modelProtocolResults.filter(result => result.classification === 'completions-only').map(result => result.model),
        existingProviderIds: providerIds,
      })
    } catch {
      return null
    }
  }, [draft, modelProtocolResults, modelProtocolSummary.completionsOnly, modelProtocolSummary.responses, models, providerId, providerIds, retryDraft])

  const describeCredential = useCallback(async (ref: string) => {
    if (!CREDENTIAL_REF_PATTERN.test(ref)) {
      setCredential(null)
      return
    }
    const response = await api.credentials.describe({ refs: [ref] })
    if (!response.result.ok) throw new Error(response.result.error.message)
    const info = response.result.value.credentials[ref] ?? null
    setCredential(info)
    setCredentialStatus(current => ({ ...current, [ref]: info?.configured === true ? 'configured' : 'missing' }))
  }, [api.credentials])

  const enrichCatalogModels = useCallback(async (
    id: string,
    current: readonly Record<string, unknown>[],
  ): Promise<Record<string, unknown>[]> => {
    const discoveredResponse = await api.llm.discoverModels({ settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE, provider: id })
    if (!discoveredResponse.result.ok) throw new Error(discoveredResponse.result.error.message)
    const discovered = discoveredResponse.result.value.models.map(model => ({ ...model }))
    const ids = discovered.flatMap(model => model.id.trim() === '' ? [] : [model.id.trim()])
    const resolved = []
    for (let offset = 0; offset < ids.length; offset += PROTOCOL_SCAN_BATCH_SIZE) {
      resolved.push(...await resolveProviderModels({ provider: id, models: ids.slice(offset, offset + PROTOCOL_SCAN_BATCH_SIZE) }))
    }
    return mergeModelCandidates(current, discovered, resolved)
  }, [api.llm, namespace?.ns])

  const confirmDiscard = useCallback(() => !dirty || window.confirm(t('config.discardConfirm')), [dirty, t])

  useEffect(() => {
    const writing = busy === 'save' || busy === 'delete' || busy === 'protocol-split' || busy === 'free-sync' || busy === 'transfer'
    onLeaveGuardChange?.(() => !writing && confirmDiscard())
    return () => onLeaveGuardChange?.(null)
  }, [busy, confirmDiscard, onLeaveGuardChange])

  const openProvider = useCallback((
    id: string,
    view: SettingsNamespaceView | null = namespace,
    nextRetryNamespace: SettingsNamespaceView | null = retryNamespace,
  ) => {
    if (view === null || nextRetryNamespace === null) return
    const nextProfiles = providerProfiles(view.user ?? view.value)
    const profile = cloneProfile(nextProfiles[id])
    const nextRetryDraft = cloneRequestRetryDraft(requestRetryProfiles(nextRetryNamespace.value)[id])
    const ref = stringField(profile, 'apiKeyEnv') || deriveCredentialRef(id)
    setProviderId(id)
    setCreating(false)
    setDraft(profile)
    setBaselineSignature(draftSignature(id, profile))
    setRetryDraft(nextRetryDraft)
    setRetryBaselineSignature(requestRetrySignature(nextRetryDraft))
    setPreviousProviderId(id)
    setModelQuery('')
    setModelFilter('all')
    setKeyDraft('')
    setKeyVisible(false)
    setManualPresets({})
    setProtocolResults(null)
    setModelProtocolResults(null)
    setReasoningLevelsProbe(null)
    setReasoningFormatsProbe(null)
    setModelQuickPing(null)
    setProtocolTestModelId('')
    setApiKeyValidation(null)
    setOpenRouterFreeCatalog(null)
    setOpenRouterFreeSelection([])
    setOpenRouterFreeQuery('')
    setModelImport(null)
    setShowAllModels(false)
    setError(null)
    setFeedback(null)
    setNarrowPane('detail')
    void describeCredential(ref).catch(cause => setError(messageOf(cause)))
  }, [describeCredential, namespace, retryNamespace])

  const selectProvider = (id: string) => {
    if (confirmDiscard()) openProvider(id)
  }

  useEffect(() => {
    if (creating || providerId === '') {
      setFreeSyncDraft(null)
      setFreeSyncInfo(undefined)
      return
    }
    setFreeSyncDraft(cloneFreeSyncDraft(freeSyncProviders(retryNamespace?.value)[providerId] ?? undefined))
    setFreeSyncInfo(freeSyncStates(retryNamespace?.value)[providerId])
  }, [creating, providerId, retryNamespace])

  // Batch credential status checks (chunked to DSH's 64-ref cap, skipping invalid refs).
  useEffect(() => {
    if (namespace === null) return
    const currentProfiles = providerProfiles(namespace.user ?? namespace.value)
    const refs = [...new Set(Object.values(currentProfiles).flatMap(profile => {
      const ref = stringField(profile, 'apiKeyEnv').trim()
      return ref !== '' && CREDENTIAL_REF_PATTERN.test(ref) ? [ref] : []
    }))]
    if (refs.length === 0) {
      setCredentialStatus({})
      return
    }
    let cancelled = false
    void (async () => {
      const next: Record<string, 'configured' | 'missing' | 'unknown'> = {}
      for (let offset = 0; offset < refs.length; offset += 64) {
        if (cancelled) return
        const response = await api.credentials.describe({ refs: refs.slice(offset, offset + 64) })
        if (cancelled || !response.result.ok) continue
        for (const [ref, info] of Object.entries(response.result.value.credentials)) {
          next[ref] = info?.configured === true ? 'configured' : 'missing'
        }
      }
      if (!cancelled) setCredentialStatus(next)
    })().catch(() => {})
    return () => { cancelled = true }
  }, [api.credentials, namespace])

  const writeFreeSyncRule = async (next: FreeSyncDraft) => {
    if (retryNamespace === null || providerId.trim() === '') return
    const id = providerId.trim()
    if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t('config.providerIdInvalid'))
    const response = await api.settings.mutate({
      ns: retryNamespace.ns,
      ops: [{ op: 'set', path: ['freeSync', 'providers', id], value: next }],
      expectedRevision: retryNamespace.revision,
    })
    if (!response.result.ok) throw new Error(response.result.error.message)
    setRetryNamespace(response.result.value)
    setFreeSyncDraft(next)
  }

  const toggleFreeSync = (enabled: boolean) => {
    setBusy('free-sync')
    setError(null)
    setFeedback(null)
    const next: FreeSyncDraft = { enabled, intervalHours: freeSyncDraft?.intervalHours ?? 6 }
    void writeFreeSyncRule(next)
      .then(() => setFeedback(t(enabled ? 'config.freeSyncEnabled' : 'config.freeSyncDisabled')))
      .catch(cause => setError(messageOf(cause)))
      .finally(() => setBusy(null))
  }

  const updateFreeSyncInterval = (hours: number) => {
    const next: FreeSyncDraft = { enabled: freeSyncDraft?.enabled ?? false, intervalHours: hours }
    setFreeSyncDraft(next)
    if (freeSyncDraft?.enabled !== true) return
    setBusy('free-sync')
    void writeFreeSyncRule(next)
      .then(() => setFeedback(t('config.freeSyncIntervalSaved', { hours })))
      .catch(cause => setError(messageOf(cause)))
      .finally(() => setBusy(null))
  }

  const runFreeSyncNow = async () => {
    if (busy !== null || providerId.trim() === '') return
    setBusy('free-sync')
    setError(null)
    setFeedback(null)
    try {
      const summary: FreeSyncSummary = await syncProviderFreeModels(providerId.trim())
      setFreeSyncInfo({
        lastSyncAt: summary.lastSyncAt,
        total: summary.total,
        added: summary.added,
        removed: summary.removed,
      })
      setFeedback(t('config.freeSyncDone', { total: summary.total, added: summary.added, removed: summary.removed }))
      void load(true)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const startCreateFromTemplate = (template: ProviderTemplate) => {
    if (template.oauthOnly === true) {
      setFeedback(t('config.templateOauthOnly', { name: template.displayName }))
      return
    }
    if (!confirmDiscard()) return
    let targetId = template.id
    const allKnownIds = [...new Set([...providerIds, ...Object.keys(liveCatalogModels)])]
    // The vendor is already configured, so this is a second key on it — never an
    // edit of the first route.
    const taken = PROVIDER_ID_PATTERN.test(targetId)
      && (profiles[targetId] !== undefined || liveCatalogModels[targetId] !== undefined)
    let draftFromTemplate: Record<string, unknown>
    let secondKey = false
    if (taken && template.catalog === true) {
      // A catalog route is materialized (endpoint, protocol, live model list) so
      // the numbered copy stands on its own; a catalog that mixes protocols cannot
      // be, so its existing settings open instead when configured.
      const materialized = materializeCatalogRoute(template, liveCatalogModels[targetId] ?? [])
      if (materialized === undefined) {
        if (profiles[targetId] !== undefined) {
          const existing = profiles[targetId] ?? {}
          openProvider(targetId)
          setFeedback(t('config.templateExists', { name: stringField(existing, 'displayName') || template.displayName }))
          return
        }
        // Present only in the built-in catalog, not yet in user settings: create user override directly.
        draftFromTemplate = { models: [], displayName: template.displayName }
      } else {
        targetId = nextProviderCopyId(targetId, allKnownIds)
        secondKey = true
        draftFromTemplate = { ...materialized, displayName: providerCopyName(template.displayName, template.id, targetId, t('config.copyName')) }
      }
    } else {
      if (taken) {
        targetId = nextProviderCopyId(targetId, allKnownIds)
        secondKey = true
      }
      // Catalog-backed templates reuse the DSH built-in provider directory: only the
      // display name and credential reference are needed; endpoint, protocol, and the
      // model list resolve from the installed catalog until the user overrides them.
      draftFromTemplate = template.catalog === true
        ? { models: [] }
        : { api: template.api ?? 'openai-responses', models: [] }
      if (template.baseURL !== undefined) draftFromTemplate.baseURL = template.baseURL
      if (template.displayName !== undefined) {
        draftFromTemplate.displayName = secondKey
          ? providerCopyName(template.displayName, template.id, targetId, t('config.copyName'))
          : template.displayName
      }
    }
    if (secondKey) {
      draftFromTemplate.apiKeyEnv = deriveCredentialRef(targetId)
    } else if (template.credentialRef !== undefined) {
      draftFromTemplate.apiKeyEnv = template.credentialRef
    }
    if (modelRecords(draftFromTemplate).length > 0) {
      draftFromTemplate = { ...draftFromTemplate, ...applyMissingPresets(modelRecords(draftFromTemplate), registry.presets, presetContext(targetId, draftFromTemplate)) }
    }
    const emptyRetry = { enabled: false, maxRetries: 0, models: {} }
    setPreviousProviderId(creating ? previousProviderId : providerId)
    setCreating(true)
    setProviderId(targetId)
    setDraft(draftFromTemplate)
    setBaselineSignature(draftSignature(targetId, draftFromTemplate))
    setRetryDraft(emptyRetry)
    setRetryBaselineSignature(requestRetrySignature(emptyRetry))
    setModelQuery('')
    setCredential(null)
    setKeyDraft('')
    setKeyVisible(false)
    setManualPresets({})
    setProtocolResults(null)
    setModelProtocolResults(null)
    setProtocolTestModelId('')
    setApiKeyValidation(null)
    setOpenRouterFreeCatalog(null)
    setOpenRouterFreeSelection([])
    setOpenRouterFreeQuery('')
    setModelImport(null)
    setCatalogOpen(false)
    setTemplateQuery('')
    setError(null)
    setFeedback(secondKey
      ? t('config.templateSecondKey', { name: template.displayName, id: targetId, displayName: stringField(draftFromTemplate, 'displayName') })
      : t(template.catalog === true ? 'config.templateReadyCatalog' : 'config.templateReady', { name: template.displayName }))
    if (draftFromTemplate.apiKeyEnv !== undefined) {
      void describeCredential(String(draftFromTemplate.apiKeyEnv)).catch(cause => setError(messageOf(cause)))
    }
  }

  const load = useCallback(async (force = false) => {
    if (!force && !confirmDiscard()) return
    setBusy('load')
    setError(null)
    setBatchApiKeyValidation(null)
    try {
      const response = await api.settings.describe({})
      if (!response.result.ok) throw new Error(response.result.error.message)
      const view = settingsEntry(response.result.value.namespaces, SETTINGS_NAMESPACE)
      if (view === undefined) throw new Error(t('config.namespaceMissing'))
      const nextRetryNamespace = settingsEntry(response.result.value.namespaces, RETRY_SETTINGS_NAMESPACE)
      if (nextRetryNamespace === undefined) throw new Error(t('config.retryNamespaceMissing'))
      let nextCatalogModels: Record<string, Record<string, unknown>[]> = {}
      try {
        const catalogResponse = await api.llm.models({})
        if (catalogResponse.result.ok) {
          nextCatalogModels = liveCatalogCandidates(catalogResponse.result.value)
        } else {
          console.warn('[dsh-model-palette] live catalog unavailable', catalogResponse.result.error.message)
        }
      } catch (cause) {
        console.warn('[dsh-model-palette] live catalog unavailable', cause)
      }
      setNamespace(view)
      setRetryNamespace(nextRetryNamespace)
      setLiveCatalogModels(nextCatalogModels)
      const ids = Object.keys(providerProfiles(view.user ?? view.value)).sort((left, right) => left.localeCompare(right))
      const wanted = initialProviderId ?? ''
      const selected = ids.includes(providerId) ? providerId : ids.includes(wanted) ? wanted : ids[0]
      if (selected !== undefined) openProvider(selected, view, nextRetryNamespace)
      else {
        const empty = { api: 'openai-responses', models: [] }
        const emptyRetry = { enabled: false, maxRetries: 0, models: {} }
        setProviderId('')
        setCreating(true)
        setDraft(empty)
        setBaselineSignature(draftSignature('', empty))
        setRetryDraft(emptyRetry)
        setRetryBaselineSignature(requestRetrySignature(emptyRetry))
        setPreviousProviderId('')
        setModelQuery('')
        setProtocolResults(null)
        setModelProtocolResults(null)
        setProtocolTestModelId('')
        setApiKeyValidation(null)
      }
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }, [api.llm, api.settings, confirmDiscard, initialProviderId, openProvider, providerId, t])

  const refreshPresets = useCallback(async () => {
    setPresetState('loading')
    try {
      setRegistry(await loadOnlinePresetRegistry())
      setPresetState('online')
    } catch {
      setRegistry(BUNDLED_PRESET_REGISTRY)
      setPresetState('error')
    }
  }, [])

  useEffect(() => { void load(true) }, [])
  useEffect(() => { void refreshPresets() }, [refreshPresets])
  useEffect(() => {
    if (creating || explicitModels.length > 0 || providerId === '') return
    const current = liveCatalogModels[providerId] ?? []
    void enrichCatalogModels(providerId, current).then((resolved) => {
      setLiveCatalogModels(catalog => ({ ...catalog, [providerId]: resolved }))
    }).catch((cause) => {
      console.error('[dsh-model-palette] catalog metadata resolution failed', cause)
    })
  }, [creating, enrichCatalogModels, explicitModels.length, providerId])

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const startCreate = () => {
    if (!confirmDiscard()) return
    const empty = { api: 'openai-responses', models: [] }
    const emptyRetry = { enabled: false, maxRetries: 0, models: {} }
    setPreviousProviderId(creating ? previousProviderId : providerId)
    setCreating(true)
    setProviderId('')
    setDraft(empty)
    setBaselineSignature(draftSignature('', empty))
    setRetryDraft(emptyRetry)
    setRetryBaselineSignature(requestRetrySignature(emptyRetry))
    setModelQuery('')
    setCredential(null)
    setKeyDraft('')
    setKeyVisible(false)
    setManualPresets({})
    setProtocolResults(null)
    setModelProtocolResults(null)
    setProtocolTestModelId('')
    setApiKeyValidation(null)
    setOpenRouterFreeCatalog(null)
    setOpenRouterFreeSelection([])
    setOpenRouterFreeQuery('')
    setError(null)
    setFeedback(null)
    setNarrowPane('detail')
  }

  const cancelCreate = () => {
    if (!confirmDiscard()) return
    const target = providerIds.includes(previousProviderId) ? previousProviderId : providerIds[0]
    if (target !== undefined) openProvider(target)
  }

  const duplicateProvider = () => {
    const id = nextProviderCopyId(providerId, providerIds)
    // A catalog-backed route is materialized first: the numbered copy is a new
    // route the catalog does not know, so it needs its own endpoint and models.
    const materialized = explicitModels.length === 0 ? materializeCatalogRoute(catalogTemplateOf(providerId), models) : undefined
    let profile = structuredClone(materialized ?? draft)
    if (materialized !== undefined) profile = { ...profile, ...applyMissingPresets(modelRecords(profile), registry.presets, presetContext(id, profile)) }
    profile.apiKeyEnv = deriveCredentialRef(id)
    const displayName = stringField(draft, 'displayName') || providerMeta(providerId, draft).brandName || providerId
    profile.displayName = providerCopyName(displayName, providerId, id, t('config.copyName'))
    setPreviousProviderId(providerId)
    setCreating(true)
    setProviderId(id)
    setDraft(profile)
    setRetryDraft(structuredClone(retryDraft))
    setRetryBaselineSignature(requestRetrySignature({ enabled: false, maxRetries: 0, models: {} }))
    setModelQuery('')
    setCredential(null)
    setKeyDraft('')
    setKeyVisible(false)
    setManualPresets({})
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
    setOpenRouterFreeCatalog(null)
    setOpenRouterFreeSelection([])
    setOpenRouterFreeQuery('')
    setError(null)
    setFeedback(t('config.copyReady'))
  }

  const updateProfileString = (key: string, value: string) => {
    const updater = key === 'displayName' ? setEditableString : setOptionalString
    setDraft(current => updater(current, key, value))
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
    if (key === 'apiKeyEnv') {
      setKeyDraft('')
      setKeyVisible(false)
      void describeCredential(value.trim()).catch(cause => setError(messageOf(cause)))
    }
  }

  const setModels = (next: Record<string, unknown>[]) => {
    setDraft(current => materializeProviderModels(current, next))
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
  }

  const updateModel = (index: number, next: Record<string, unknown>) => {
    setModels(models.map((model, position) => position === index ? next : model))
  }

  const updateProviderRetryCount = (value: string) => {
    try {
      setRetryDraft(current => ({ ...current, maxRetries: parseRequestRetryCount(value) }))
      setError(null)
    } catch {
      setError(t('config.retryCountInvalid', { max: MAX_REQUEST_RETRIES }))
    }
  }

  const updateModelRetryMode = (modelId: string, mode: 'inherit' | 'disabled' | 'custom') => {
    setRetryDraft((current) => {
      const models = { ...current.models }
      if (mode === 'inherit') delete models[modelId]
      else if (mode === 'disabled') models[modelId] = 0
      else models[modelId] = models[modelId] !== undefined && models[modelId] > 0
        ? models[modelId]
        : current.enabled && current.maxRetries > 0 ? current.maxRetries : 3
      return { ...current, models }
    })
  }

  const updateModelRetryCount = (modelId: string, value: string) => {
    try {
      const maxRetries = parseRequestRetryCount(value)
      setRetryDraft(current => ({ ...current, models: { ...current.models, [modelId]: maxRetries } }))
      setError(null)
    } catch {
      setError(t('config.retryCountInvalid', { max: MAX_REQUEST_RETRIES }))
    }
  }

  const addModel = () => {
    const nextIndex = models.length
    setModels([...models, { id: '' }])
    setModelQuery('')
    setManualPresets(current => ({ ...current, [nextIndex]: '' }))
    setEditingModelIndex(nextIndex)
  }

  const duplicateModel = (index: number) => {
    const template = duplicateModelTemplate(models[index] ?? {})
    setModels([...models.slice(0, index + 1), template, ...models.slice(index + 1)])
    setModelQuery('')
    setManualPresets({})
    setFeedback(t('config.modelCopyReady'))
  }

  const removeModel = (index: number) => {
    const modelId = typeof models[index]?.id === 'string' ? models[index].id.trim() : ''
    setModels(models.filter((_model, position) => position !== index))
    if (modelId !== '') {
      setRetryDraft((current) => {
        const nextModels = { ...current.models }
        delete nextModels[modelId]
        return { ...current, models: nextModels }
      })
    }
    setManualPresets({})
  }

  const autoApplyPresets = () => {
    const result = applyMissingPresets(models, registry.presets, presetContext(providerId || 'provider', draft))
    setModels(result.models.map(model => model.reasoningEfforts === undefined
      ? model
      : applyReasoningDispatchDefaults(providerId || 'provider', draft, model)))
    setFeedback(t('config.presetsApplied', { count: result.applied }))
  }

  const applyPreset = (index: number, presetId: string) => {
    const preset = registry.presets.find(candidate => candidate.id === presetId)
    if (preset === undefined) return
    const updated = applyModelPreset(models[index] ?? {}, preset, true, presetContext(providerId || 'provider', draft))
    updateModel(index, updated.reasoningEfforts === undefined
      ? updated
      : applyReasoningDispatchDefaults(providerId || 'provider', draft, updated))
    setManualPresets(current => ({ ...current, [index]: preset.id }))
  }

  const applyCandidateMetadata = (nextModels: Record<string, unknown>[]) => {
    const presetResult = applyMissingPresets(nextModels, registry.presets, presetContext(providerId || 'provider', draft))
    const prepared = presetResult.models.map(model => model.reasoningEfforts === undefined
      ? model
      : applyReasoningDispatchDefaults(providerId || 'provider', draft, model))
    setModels(prepared)
    return { models: prepared, presets: presetResult.applied }
  }

  const probe = async () => {
    if (busy !== null) return
    setBusy('probe')
    setError(null)
    setFeedback(null)
    try {
      const id = providerId.trim()
      const baseURL = stringField(draft, 'baseURL').trim()
      const apiProtocol = stringField(draft, 'api').trim()
      if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t('config.providerIdInvalid'))
      if (baseURL === '') throw new Error(t('config.baseUrlRequired'))
      if (apiProtocol === '') throw new Error(t('config.protocolRequired'))
      const key = keyDraft.trim()
      const response = await api.llm.discoverModels({
        settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE,
        provider: id,
        baseURL,
        api: apiProtocol,
        ...(key === '' ? {} : { apiKey: key }),
      })
      if (!response.result.ok) throw new Error(response.result.error.message)
      const result = mergeDiscoveredModelsWithPresets(models, response.result.value.models, registry.presets, presetContext(providerId || 'provider', draft))
      const prepared = result.models.map(model => model.reasoningEfforts === undefined
        ? model
        : applyReasoningDispatchDefaults(providerId || 'provider', draft, model))
      setModels(prepared)
      setFeedback(t('config.probeSuccessApplied', {
        count: response.result.value.models.length,
        added: result.added,
        enriched: result.enriched,
        presets: result.presetsApplied,
      }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const scanOpenRouterFreeModels = async () => {
    if (busy !== null) return
    setBusy('openrouter-free')
    setError(null)
    setFeedback(null)
    try {
      const catalog = await fetchOpenRouterFreeModels()
      setOpenRouterFreeCatalog(catalog)
      setOpenRouterFreeSelection([])
      setOpenRouterFreeQuery('')
      setFeedback(t('config.openRouterFreeScanned', {
        count: catalog.models.length,
        unconfigured: catalog.models.filter(model => !configuredModelIds.has(model.id)).length,
      }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  /** Fetch the provider's live model list and open a selective import picker. */
  const readModelList = async () => {
    if (busy !== null) return
    setBusy('probe')
    setError(null)
    setFeedback(null)
    try {
      const id = providerId.trim()
      if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t('config.providerIdInvalid'))
      const baseURL = stringField(draft, 'baseURL').trim()
      const key = keyDraft.trim()
      const response = await api.llm.discoverModels({
        settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE,
        provider: id,
        ...(baseURL === '' ? {} : { baseURL }),
        ...(key === '' ? {} : { apiKey: key }),
      })
      if (!response.result.ok) throw new Error(response.result.error.message)
      const discovered = response.result.value.models.map(model => ({ ...model }))
      let resolved = discovered
      if (baseURL !== '') {
        const ids = discovered.flatMap(model => typeof model.id === 'string' && model.id.trim() !== '' ? [model.id.trim()] : [])
        resolved = []
        for (let offset = 0; offset < ids.length; offset += PROTOCOL_SCAN_BATCH_SIZE) {
          resolved.push(...await resolveProviderModels({ provider: id, models: ids.slice(offset, offset + PROTOCOL_SCAN_BATCH_SIZE) }))
        }
      }
      setModelImport({ models: resolved, query: '', selection: [] })
      setFeedback(t('config.modelListReadDone', { count: resolved.length }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const importSelectedModels = () => {
    if (modelImport === null) return
    const selected = modelImport.models.filter(model => typeof model.id === 'string' && modelImport.selection.includes(model.id))
    if (selected.length === 0) return
    const candidates = selected.map(model => {
      const candidate: { id: string; name?: string; contextWindow?: number; maxTokens?: number; input?: Array<'text' | 'image'> } = { id: String(model.id) }
      if (typeof model.name === 'string' && model.name !== '') candidate.name = model.name
      if (typeof model.contextWindow === 'number' && Number.isInteger(model.contextWindow)) candidate.contextWindow = model.contextWindow
      if (typeof model.maxTokens === 'number' && Number.isInteger(model.maxTokens)) candidate.maxTokens = model.maxTokens
      if (Array.isArray(model.input)) candidate.input = model.input.filter((item): item is 'text' | 'image' => item === 'text' || item === 'image')
      return candidate
    })
    const result = mergeDiscoveredModelsWithPresets(models, candidates, registry.presets, presetContext(providerId || 'provider', draft))
    const prepared = result.models.map(model => model.reasoningEfforts === undefined
      ? model
      : applyReasoningDispatchDefaults(providerId || 'provider', draft, model))
    setDraft(materializeProviderModels(draft, prepared))
    setModelImport(null)
    setFeedback(t('config.modelImportDone', {
      count: selected.length,
      added: result.added,
      enriched: result.enriched,
      presets: result.presetsApplied,
    }))
  }

  const toggleOpenRouterFreeModel = (modelId: string) => {
    setOpenRouterFreeSelection(current => current.includes(modelId)
      ? current.filter(id => id !== modelId)
      : [...current, modelId])
  }

  const selectVisibleOpenRouterFreeModels = () => {
    const visibleIds = new Set(visibleOpenRouterFreeModels.map(model => model.id))
    setOpenRouterFreeSelection(current => [...new Set([...current, ...visibleIds])])
  }

  const selectUnconfiguredOpenRouterFreeModels = () => {
    setOpenRouterFreeSelection((openRouterFreeCatalog?.models ?? [])
      .filter(model => !configuredModelIds.has(model.id))
      .map(model => model.id))
  }

  const importOpenRouterFreeModels = () => {
    if (openRouterFreeCatalog === null || openRouterFreeSelection.length === 0) return
    const result = importSelectedOpenRouterFreeModels(models, openRouterFreeCatalog.models, openRouterFreeSelection)
    const candidate = applyCandidateMetadata(result.models)
    // After presets, free models whose upstream catalog declares reasoning
    // support still get their reasoning-effort form prefilled.
    const reasoningIds = new Set(openRouterFreeCatalog.models.filter(model => model.reasoning === true).map(model => model.id))
    const prefill = prefillFreeReasoningEfforts(candidate.models, reasoningIds)
    setModels(prefill.models)
    setFeedback(t('config.openRouterFreeImported', {
      selected: openRouterFreeSelection.length,
      added: result.added,
      enriched: result.enriched,
      presets: candidate.presets,
      prefilled: prefill.prefilled,
    }))
    setOpenRouterFreeSelection([])
  }

  const enableReasoningForProvider = () => {
    const result = applyUniversalReasoningToProvider(providerId || 'provider', draft, registry.presets)
    setDraft(result.profile)
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
    setFeedback(t('config.reasoningProviderApplied', { count: result.changed }))
  }

  const enableReasoningForModel = (index: number) => {
    updateModel(index, applyUniversalReasoningDefaults(providerId || 'provider', draft, models[index] ?? {}, registry.presets))
    setFeedback(t('config.reasoningModelApplied'))
  }

  /** Append a note when a protocol change moved the base URL to the host's other endpoint path. */
  const protocolUrlNote = (before: Record<string, unknown>, after: Record<string, unknown>, nextApi: string): string => {
    const from = stringField(before, 'baseURL').trim()
    const to = stringField(after, 'baseURL').trim()
    if (from === '' || to === '' || from === to) return ''
    return ` ${t('config.protocolUrlAdjusted', { url: to, protocol: providerProtocolLabel(nextApi) || nextApi })}`
  }

  const switchProtocol = (nextApi: string) => {
    if (readOnly || nextApi === protocol) return
    const updated = setOptionalString(draft, 'api', nextApi)
    const sanitized = nextApi === '' ? { profile: updated, stripped: 0 } : sanitizeProviderCompatForProtocol(updated, nextApi)
    const note = protocolUrlNote(draft, sanitized.profile, nextApi)
    setDraft(sanitized.profile)
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
    setError(null)
    if (sanitized.stripped > 0) {
      setFeedback(t('config.protocolSwitchedCleaned', { protocol: providerProtocolLabel(nextApi) || nextApi, count: sanitized.stripped }) + note)
    } else if (nextApi !== '') {
      setFeedback(t('config.protocolApplied', { protocol: nextApi }) + note)
    }
  }

  const cloneAsProtocol = (targetProtocol: WireProtocol) => {
    if (busy !== null || !confirmDiscard()) return
    const sourceId = providerId.trim() || 'provider'
    const branchId = nextProtocolRouteId(sourceId, targetProtocol, providerIds)
    const materialized = explicitModels.length === 0 ? materializeCatalogRoute(catalogTemplateOf(sourceId), models) : undefined
    const base = structuredClone(materialized ?? draft)
    base.api = targetProtocol
    base.apiKeyEnv = credentialRef
    const sanitized = sanitizeProviderCompatForProtocol(base, targetProtocol).profile
    const rawName = stringField(draft, 'displayName') || providerMeta(sourceId, draft).brandName || sourceId
    const cleanName = rawName.replace(/\s+(?:Responses|Completions|Chat|Anthropic|Messages|GenAI|Google)$/iu, '').trim() || rawName
    sanitized.displayName = `${cleanName} ${providerProtocolLabel(targetProtocol)}`
    const note = protocolUrlNote(draft, sanitized, targetProtocol)
    setPreviousProviderId(creating ? previousProviderId : providerId)
    setCreating(true)
    setProviderId(branchId)
    setDraft(sanitized)
    setRetryDraft(structuredClone(retryDraft))
    setRetryBaselineSignature(requestRetrySignature({ enabled: false, maxRetries: 0, models: {} }))
    setModelQuery('')
    setKeyDraft('')
    setKeyVisible(false)
    setManualPresets({})
    setProtocolResults(null)
    setModelProtocolResults(null)
    setApiKeyValidation(null)
    setOpenRouterFreeCatalog(null)
    setError(null)
    setNarrowPane('detail')
    setFeedback(t('config.protocolBranchCreated', { protocol: providerProtocolLabel(targetProtocol), id: branchId }) + note)
    void describeCredential(credentialRef).catch(() => {})
  }

  const probeProtocols = async () => {
    if (busy !== null) return
    const baseURL = effectiveBaseURL
    const model = protocolTestModel?.id
    if (baseURL === '') {
      setError(t('config.baseUrlRequired'))
      return
    }
    if (typeof model !== 'string' || model.trim() === '') {
      setError(t('config.protocolProbeModelRequired'))
      return
    }
    if (!window.confirm(t('config.protocolProbeConfirm', { model: model.trim() }))) return
    setBusy('protocol-probe')
    setError(null)
    setFeedback(null)
    try {
      const results = await probeProviderProtocols({
        baseURL,
        credentialRef,
        model: model.trim(),
        protocols: PROTOCOLS,
        ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
      })
      setProtocolResults(results)
      const available = results.filter(result => result.available)
      setFeedback(t(available.length === 0 ? protocolProbeFailureFeedback(results) : available.length === 1 ? 'config.protocolProbeOne' : 'config.protocolProbeBoth', {
        protocol: available[0]?.protocol ?? '',
        protocols: available.map(item => providerProtocolLabel(item.protocol)).join(' / '),
      }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const probeAllModelProtocols = async () => {
    if (busy !== null) return
    const baseURL = effectiveBaseURL
    const modelIds = models.flatMap(model => typeof model.id === 'string' && model.id.trim() !== '' ? [model.id.trim()] : [])
    if (baseURL === '') {
      setError(t('config.baseUrlRequired'))
      return
    }
    if (!hasApiKey) {
      setError(t('config.apiKeyValidationKeyRequired'))
      return
    }
    if (modelIds.length === 0) {
      setError(t('config.protocolProbeModelRequired'))
      return
    }
    if (!window.confirm(t('config.protocolScanConfirm', { count: modelIds.length, requests: modelIds.length * PROTOCOLS.length }))) return
    setBusy('protocol-scan')
    setProtocolScanProgress({ done: 0, total: modelIds.length })
    setError(null)
    setFeedback(null)
    try {
      const results: ModelProtocolProbeResult[] = []
      const chunkSize = Math.min(PROTOCOL_SCAN_BATCH_SIZE, 12)
      for (let offset = 0; offset < modelIds.length; offset += chunkSize) {
        const batch = modelIds.slice(offset, offset + chunkSize)
        results.push(...await probeProviderModelProtocols({
          baseURL,
          credentialRef,
          models: batch,
          protocols: PROTOCOLS,
          ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
        }))
        setProtocolScanProgress({ done: Math.min(modelIds.length, offset + batch.length), total: modelIds.length })
      }
      setModelProtocolResults(results)
      const completionsOnly = results.filter(result => result.classification === 'completions-only').length
      const anthropicOnly = results.filter(result => result.classification === 'anthropic-only').length
      const googleOnly = results.filter(result => result.classification === 'google-only').length
      const unsupported = results.filter(result => result.classification === 'unsupported').length
      const authenticationFailure = results.some(result =>
        result.responses.failure === 'authentication'
        || result.completions.failure === 'authentication'
        || result.anthropic?.failure === 'authentication'
        || result.google?.failure === 'authentication',
      )
      setFeedback(t(authenticationFailure ? 'config.protocolScanAuthentication' : 'config.protocolScanDone', {
        count: results.length,
        completionsOnly,
        anthropicOnly,
        googleOnly,
        unsupported,
      }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
      setProtocolScanProgress(null)
    }
  }

  const applyWholeRouteCompletions = () => {
    const profile: Record<string, unknown> = { ...materializeProviderModels(draft, models), api: 'openai-completions' }
    const sanitized = sanitizeProviderCompatForProtocol(profile, 'openai-completions').profile
    sanitized.models = models.map(model => applyReasoningDispatchDefaults(providerId || 'provider', sanitized, model))
    const repaired = repairProviderCompatibility(sanitized).profile
    setDraft(repaired)
    setProtocolResults(null)
    setApiKeyValidation(null)
    setFeedback(t('config.protocolWholeCompletionsApplied') + protocolUrlNote(draft, repaired, 'openai-completions'))
  }

  const applyWholeRouteAnthropic = () => {
    const profile: Record<string, unknown> = { ...materializeProviderModels(draft, models), api: 'anthropic-messages' }
    const sanitized = sanitizeProviderCompatForProtocol(profile, 'anthropic-messages').profile
    setDraft(sanitized)
    setProtocolResults(null)
    setApiKeyValidation(null)
    setFeedback(t('config.protocolWholeAnthropicApplied') + protocolUrlNote(draft, sanitized, 'anthropic-messages'))
  }

  const applyWholeRouteGoogle = () => {
    const profile: Record<string, unknown> = { ...materializeProviderModels(draft, models), api: 'google-generative-ai' }
    const sanitized = sanitizeProviderCompatForProtocol(profile, 'google-generative-ai').profile
    setDraft(sanitized)
    setProtocolResults(null)
    setApiKeyValidation(null)
    setFeedback(t('config.protocolWholeGoogleApplied'))
  }

  const removeUnsupportedScannedModels = () => {
    if (modelProtocolResults === null) return
    const unsupportedIds = new Set(modelProtocolResults.filter(result => result.classification === 'unsupported').map(result => result.model))
    if (unsupportedIds.size === 0) return
    if (!window.confirm(t('config.protocolRemoveUnsupportedConfirm', { count: unsupportedIds.size }))) return
    const remaining = models.filter(model => !unsupportedIds.has(typeof model.id === 'string' ? model.id.trim() : ''))
    setModels(remaining)
    setModelProtocolResults(current => current === null ? null : current.filter(item => !unsupportedIds.has(item.model)))
    setFeedback(t('config.protocolRemoveUnsupportedDone', { count: unsupportedIds.size }))
  }

  const probeReasoningLevelsFor = async (modelRecord: Record<string, unknown>, target: 'modal' | 'panel') => {
    if (busy !== null || reasoningProbeBusy !== null) return
    const baseURL = effectiveBaseURL
    const apiProtocol = effectiveProtocol
    const modelId = typeof modelRecord.id === 'string' ? modelRecord.id.trim() : ''
    const setTargetError = target === 'modal' ? setModalError : setError
    if (baseURL === '') { setTargetError(t('config.baseUrlRequired')); return }
    if (!PROTOCOLS.includes(apiProtocol as WireProtocol)) { setTargetError(t('config.protocolRequired')); return }
    if (!hasApiKey) { setTargetError(t('config.apiKeyValidationKeyRequired')); return }
    if (modelId === '') { setTargetError(t('config.protocolProbeModelRequired')); return }
    const thinkingFormat = typeof compatValue(modelRecord, 'thinkingFormat') === 'string'
      ? String(compatValue(modelRecord, 'thinkingFormat'))
      : undefined
    if (!window.confirm(t('config.reasoningProbeConfirm', { model: modelId, count: REASONING_LEVELS.length }))) return
    setReasoningProbeBusy('levels')
    setTargetError(null)
    if (target === 'panel') setFeedback(null)
    try {
      const result = await probeModelReasoningLevels({
        baseURL,
        protocol: apiProtocol as WireProtocol,
        model: modelId,
        credentialRef,
        ...(thinkingFormat === undefined ? {} : { thinkingFormat }),
        ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
      })
      setReasoningLevelsProbe(result)
      const observedCount = result.reasoningObservedLevels.length
      const acceptedCount = result.supportedLevels.length
      if (target === 'panel') {
        setFeedback(acceptedCount === 0
          ? t('config.reasoningProbeNone')
          : t('config.reasoningProbeDone', { accepted: acceptedCount, observed: observedCount, canDisable: result.canDisable ? t('config.reasoningProbeYes') : t('config.reasoningProbeNo') }))
      }
    } catch (cause) {
      setTargetError(messageOf(cause))
    } finally {
      setReasoningProbeBusy(null)
    }
  }

  const probeReasoningFormatsFor = async (modelRecord: Record<string, unknown>, target: 'modal' | 'panel') => {
    if (busy !== null || reasoningProbeBusy !== null) return
    const baseURL = effectiveBaseURL
    const apiProtocol = effectiveProtocol
    const modelId = typeof modelRecord.id === 'string' ? modelRecord.id.trim() : ''
    const setTargetError = target === 'modal' ? setModalError : setError
    if (apiProtocol !== 'openai-completions') return
    if (baseURL === '') { setTargetError(t('config.baseUrlRequired')); return }
    if (!hasApiKey) { setTargetError(t('config.apiKeyValidationKeyRequired')); return }
    if (modelId === '') { setTargetError(t('config.protocolProbeModelRequired')); return }
    if (!window.confirm(t('config.reasoningDialectConfirm', { model: modelId, count: 6 }))) return
    setReasoningProbeBusy('formats')
    setTargetError(null)
    try {
      const result = await probeModelReasoningFormats({
        baseURL,
        model: modelId,
        credentialRef,
        ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
      })
      setReasoningFormatsProbe(result)
    } catch (cause) {
      setTargetError(messageOf(cause))
    } finally {
      setReasoningProbeBusy(null)
    }
  }

  const applyProbedReasoningLevels = (index: number) => {
    if (reasoningLevelsProbe?.recommendedEfforts === undefined) return
    const current = models[index]
    if (current === undefined) return
    const next = structuredClone(current)
    next.reasoningEfforts = structuredClone(reasoningLevelsProbe.recommendedEfforts)
    updateModel(index, next)
    setFeedback(t('config.reasoningProbeApplied', { count: Object.keys(reasoningLevelsProbe.recommendedEfforts).length }))
  }

  const applyDetectedThinkingFormat = (index: number, format: string) => {
    const current = models[index]
    if (current === undefined) return
    updateModel(index, setCompatField(current, 'thinkingFormat', format))
    setReasoningLevelsProbe(null)
    setFeedback(t('config.reasoningDialectApplied', { format }))
  }

  const quickTestModel = async (modelId: string) => {
    const id = modelId.trim()
    if (busy !== null || modelPingBusy || id === '') return
    const baseURL = effectiveBaseURL
    const apiProtocol = effectiveProtocol
    if (baseURL === '') { setModalError(t('config.baseUrlRequired')); return }
    if (!PROTOCOLS.includes(apiProtocol as WireProtocol)) { setModalError(t('config.protocolRequired')); return }
    if (!hasApiKey) { setModalError(t('config.apiKeyValidationKeyRequired')); return }
    setModelPingBusy(true)
    setModalError(null)
    try {
      const result = await validateProviderApiKey({
        baseURL,
        credentialRef,
        protocol: apiProtocol as WireProtocol,
        model: id,
        ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
      })
      setModelQuickPing({ modelId: id, result })
    } catch (cause) {
      setModalError(messageOf(cause))
    } finally {
      setModelPingBusy(false)
    }
  }

  const copyModelId = (id: string) => {
    if (id === '') return
    void navigator.clipboard?.writeText(id).then(() => {
      setCopiedModelId(id)
      window.setTimeout(() => setCopiedModelId(current => current === id ? null : current), 1600)
    }).catch(() => {})
  }

  const splitProtocols = async () => {
    if (namespace === null || retryNamespace === null || busy !== null || protocolSplitPreview === null) return
    const id = providerId.trim()
    const ref = credentialRef.trim()
    let splitModels = models
    if (catalogBacked) {
      try {
        splitModels = await enrichCatalogModels(id, models)
      } catch (cause) {
        setError(t('config.protocolCatalogMetadataFailed', { error: messageOf(cause) }))
        return
      }
    }
    const presetResult = applyMissingPresets(splitModels, registry.presets, presetContext(providerId || 'provider', draft))
    const normalizedModels = presetResult.models.map(model => ({ ...model, id: String(model.id).trim() }))
    if (!PROVIDER_ID_PATTERN.test(id)) {
      setError(t('config.providerIdInvalid'))
      return
    }
    if (creating && profiles[id] !== undefined) {
      setError(t('config.providerExists'))
      return
    }
    if (!CREDENTIAL_REF_PATTERN.test(ref)) {
      setError(t('config.credentialRefInvalid'))
      return
    }
    if (stringField(draft, 'baseURL').trim() === '') {
      setError(t('config.baseUrlRequired'))
      return
    }
    if (normalizedModels.some(model => typeof model.id !== 'string' || model.id === '')) {
      setError(t('config.modelIdRequired'))
      return
    }
    const duplicateIds = duplicateModelIds(normalizedModels)
    if (duplicateIds.length > 0) {
      setError(t('config.modelIdDuplicate', { ids: duplicateIds.join(', ') }))
      return
    }
    const key = keyDraft.trim()
    if (key !== '' && !LEGAL_API_KEY.test(key)) {
      setError(t('config.keyInvalid'))
      return
    }
    const split = splitProviderByProtocol({
      providerId: id,
      profile: { ...materializeProviderModels(draft, normalizedModels), apiKeyEnv: ref },
      retry: retryDraft,
      completionsOnlyIds: modelProtocolResults?.filter(result => result.classification === 'completions-only').map(result => result.model) ?? [],
      existingProviderIds: providerIds,
    })
    if (!window.confirm(t('config.protocolSplitConfirm', {
      provider: split.completionsProviderId,
      count: modelProtocolSummary.completionsOnly,
    }))) return
    setBusy('protocol-split')
    setError(null)
    setFeedback(null)
    try {
      if (key !== '') {
        const stored = await api.credentials.set({ ref, value: key })
        if (!stored.result.ok) throw new Error(stored.result.error.message)
      }
      const response = await api.settings.mutate({
        ns: namespace.ns,
        ops: [
          { op: 'set', path: ['providers', split.responsesProviderId], value: split.responsesProfile },
          { op: 'set', path: ['providers', split.completionsProviderId], value: split.completionsProfile },
        ],
        expectedRevision: namespace.revision,
      })
      if (!response.result.ok) throw new Error(response.result.error.message)
      let nextRetryNamespace = retryNamespace
      let retryWarning = ''
      const retryResponse = await api.settings.mutate({
        ns: retryNamespace.ns,
        ops: [
          { op: 'set', path: ['requestRetries', 'providers', split.responsesProviderId], value: split.responsesRetry },
          { op: 'set', path: ['requestRetries', 'providers', split.completionsProviderId], value: split.completionsRetry },
        ],
        expectedRevision: retryNamespace.revision,
      })
      if (retryResponse.result.ok) nextRetryNamespace = retryResponse.result.value
      else retryWarning = t('config.protocolSplitRetryWarning', { error: retryResponse.result.error.message })
      setNamespace(response.result.value)
      setRetryNamespace(nextRetryNamespace)
      openProvider(split.responsesProviderId, response.result.value, nextRetryNamespace)
      const splitFeedback = t('config.protocolSplitDone', {
        responses: split.responsesProviderId,
        completions: split.completionsProviderId,
        count: modelProtocolSummary.completionsOnly,
      })
      setFeedback(retryWarning === '' ? splitFeedback : `${splitFeedback} ${retryWarning}`)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const applyRecommendedProtocol = () => {
    if (recommendedProtocol === undefined) return
    switchProtocol(recommendedProtocol)
  }

  const chooseProtocolTestModel = (modelId: string) => {
    setProtocolTestModelId(modelId)
    setProtocolResults(null)
    setApiKeyValidation(null)
  }

  const validateApiKey = async () => {
    if (busy !== null) return
    const baseURL = effectiveBaseURL
    const apiProtocol = effectiveProtocol
    if (baseURL === '') {
      setError(t('config.baseUrlRequired'))
      return
    }
    if (!PROTOCOLS.includes(apiProtocol as typeof PROTOCOLS[number])) {
      setError(t('config.protocolRequired'))
      return
    }
    if (!hasApiKey) {
      setError(t('config.apiKeyValidationKeyRequired'))
      return
    }
    if (protocolTestModelValue === '') {
      setError(t('config.protocolProbeModelRequired'))
      return
    }
    if (!window.confirm(t('config.apiKeyValidationConfirm', { model: protocolTestModelValue }))) return
    setBusy('api-key-validation')
    setError(null)
    setFeedback(null)
    try {
      const result = await validateProviderApiKey({
        baseURL,
        credentialRef,
        protocol: apiProtocol as ApiKeyValidationResult['protocol'],
        ...(protocolTestModelValue === '' ? {} : { model: protocolTestModelValue }),
        ...(keyDraft.trim() === '' ? {} : { apiKey: keyDraft.trim() }),
      })
      setApiKeyValidation(result)
      setFeedback(t('config.apiKeyValidationDone'))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const validateAllApiKeys = async () => {
    if (busy !== null || providerIds.length === 0) return
    if (!window.confirm(t('config.apiKeyBatchConfirm', { count: providerIds.length }))) return
    setBusy('api-key-batch')
    setError(null)
    setFeedback(null)
    try {
      const localResults: BatchApiKeyValidationResult[] = []
      const requests: Parameters<typeof validateProviderApiKeys>[0]['providers'] = []
      for (const id of providerIds) {
        const profile = profiles[id] ?? {}
        const tpl = catalogTemplateOf(id)
        const displayName = stringField(profile, 'displayName') || id
        const baseURL = stringField(profile, 'baseURL').trim() || tpl?.baseURL || ''
        const apiProtocol = stringField(profile, 'api').trim() || tpl?.api || ''
        const ref = stringField(profile, 'apiKeyEnv') || deriveCredentialRef(id)
        const model = firstConfiguredModelId(profile)
        let localMessage = ''
        if (baseURL === '') localMessage = t('config.apiKeyBatchNoBaseUrl')
        else {
          try { new URL(baseURL) } catch { localMessage = t('config.apiKeyBatchInvalidBaseUrl') }
        }
        if (!PROTOCOLS.includes(apiProtocol as typeof PROTOCOLS[number])) localMessage = t('config.apiKeyBatchInvalidProtocol')
        if (localMessage !== '') {
          localResults.push({
            provider: id,
            displayName,
            baseURL,
            credentialRef: ref,
            protocol: PROTOCOLS.includes(apiProtocol as typeof PROTOCOLS[number])
              ? apiProtocol as BatchApiKeyValidationResult['protocol']
              : 'openai-responses',
            model,
            status: 'unknown',
            checkedBy: 'request',
            message: localMessage,
          })
          continue
        }
        requests.push({
          provider: id,
          displayName,
          baseURL,
          credentialRef: ref,
          protocol: apiProtocol as BatchApiKeyValidationResult['protocol'],
          model,
        })
      }
      const remoteResults = requests.length === 0 ? [] : await validateProviderApiKeys({ providers: requests })
      const resultByProvider = new Map([...localResults, ...remoteResults].map(result => [result.provider, result]))
      const ordered = providerIds.flatMap(id => resultByProvider.get(id) ?? [])
      setBatchApiKeyValidation(ordered)
      const problems = ordered.filter(result => result.status !== 'valid').length
      setFeedback(t(problems === 0 ? 'config.apiKeyBatchAllValid' : 'config.apiKeyBatchProblems', { count: problems }))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const reveal = async () => {
    if (busy !== null) return
    if (!isLoopback) {
      setError(t('config.revealLoopbackOnly'))
      return
    }
    setBusy('reveal')
    setError(null)
    try {
      setKeyDraft(await revealCredential(credentialRef))
      setKeyVisible(true)
      setApiKeyValidation(null)
      setModelProtocolResults(null)
      setFeedback(t('config.revealSuccess'))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const deleteProvider = async () => {
    if (namespace === null || retryNamespace === null || creating || busy !== null || !confirmDiscard()) return
    if (!window.confirm(t('config.deleteConfirm', { provider: providerId }))) return
    setBusy('delete')
    setError(null)
    setFeedback(null)
    try {
      const response = await api.settings.mutate({
        ns: namespace.ns,
        ops: [{ op: 'unset', path: ['providers', providerId] }],
        expectedRevision: namespace.revision,
      })
      if (!response.result.ok) throw new Error(response.result.error.message)
      const retryResponse = await api.settings.mutate({
        ns: retryNamespace.ns,
        ops: [{ op: 'unset', path: ['requestRetries', 'providers', providerId] }],
        expectedRevision: retryNamespace.revision,
      })
      if (!retryResponse.result.ok) throw new Error(retryResponse.result.error.message)
      setNamespace(response.result.value)
      setRetryNamespace(retryResponse.result.value)
      const remaining = Object.keys(providerProfiles(response.result.value.user ?? response.result.value.value))
        .filter(id => id !== providerId)
        .sort((left, right) => left.localeCompare(right))
      const next = remaining[0]
      if (next === undefined) {
        const empty = { api: 'openai-responses', models: [] }
        const emptyRetry = { enabled: false, maxRetries: 0, models: {} }
        setCreating(true)
        setProviderId('')
        setDraft(empty)
        setBaselineSignature(draftSignature('', empty))
        setRetryDraft(emptyRetry)
        setRetryBaselineSignature(requestRetrySignature(emptyRetry))
        setPreviousProviderId('')
        setModelQuery('')
        setCredential(null)
        setKeyDraft('')
        setKeyVisible(false)
        setProtocolResults(null)
        setModelProtocolResults(null)
        setProtocolTestModelId('')
        setApiKeyValidation(null)
      } else {
        openProvider(next, response.result.value, retryResponse.result.value)
      }
      setFeedback(t('config.deleted'))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const save = async () => {
    if (namespace === null || retryNamespace === null || busy !== null) return
    setBusy('save')
    setError(null)
    setFeedback(null)
    try {
      const id = providerId.trim()
      const ref = credentialRef.trim()
      const catalogRoute = isCatalogDraft
      const rawBaseURL = stringField(draft, 'baseURL').trim()
      const rawProtocol = stringField(draft, 'api').trim()
      if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t('config.providerIdInvalid'))
      if (creating && profiles[id] !== undefined) throw new Error(t('config.providerExists'))
      if (!CREDENTIAL_REF_PATTERN.test(ref)) throw new Error(t('config.credentialRefInvalid'))
      if (!catalogRoute && rawBaseURL === '') throw new Error(t('config.baseUrlRequired'))
      if ((!catalogRoute || rawProtocol !== '') && !PROTOCOLS.includes(rawProtocol as typeof PROTOCOLS[number])) {
        throw new Error(t('config.protocolRequired'))
      }
      if (!catalogRoute && (models.length === 0 || models.some(model => typeof model.id !== 'string' || model.id.trim() === ''))) {
        throw new Error(t('config.modelIdRequired'))
      }
      const duplicateIds = duplicateModelIds(models)
      if (duplicateIds.length > 0) throw new Error(t('config.modelIdDuplicate', { ids: duplicateIds.join(', ') }))
      const key = keyDraft.trim()
      if (key !== '' && !LEGAL_API_KEY.test(key)) throw new Error(t('config.keyInvalid'))
      const profile = structuredClone(draft)
      profile.apiKeyEnv = ref
      if (typeof profile.displayName === 'string') {
        const trimmedName = profile.displayName.trim()
        if (trimmedName === '') delete profile.displayName
        else profile.displayName = trimmedName
      }
      if (rawBaseURL === '') delete profile.baseURL
      else profile.baseURL = rawBaseURL
      if (rawProtocol === '') delete profile.api
      else profile.api = rawProtocol
      const normalizedModels = models.map(model => {
        const next: Record<string, unknown> = { ...model, id: String(model.id).trim() }
        if (typeof next.name === 'string') {
          const trimmed = next.name.trim()
          if (trimmed === '') delete next.name
          else next.name = trimmed
        }
        return next
      })
      const overrides = catalogBacked ? catalogOverrides(liveCatalogModels[id] ?? [], normalizedModels) : undefined
      if (catalogRoute && normalizedModels.length === 0) {
        delete profile.models
        delete profile.modelOverrides
      } else if (catalogBacked && overrides !== undefined) {
        delete profile.models
        if (Object.keys(overrides).length === 0) delete profile.modelOverrides
        else profile.modelOverrides = overrides
      } else {
        profile.models = normalizedModels
        delete profile.modelOverrides
      }
      const savedModelIds = new Set(normalizedModels.map(model => String(model.id)))
      const savedRetryDraft: RequestRetryDraft = {
        ...retryDraft,
        models: Object.fromEntries(Object.entries(retryDraft.models)
          .filter(([modelId]) => savedModelIds.has(modelId.trim()))
          .map(([modelId, maxRetries]) => [modelId.trim(), maxRetries])),
      }
      const repaired = repairProviderCompatibility(profile)
      const savedProfile = repaired.profile
      const response = await api.settings.mutate({
        ns: namespace.ns,
        ops: [{ op: 'set', path: ['providers', id], value: savedProfile }],
        expectedRevision: namespace.revision,
      })
      if (!response.result.ok) throw new Error(response.result.error.message)
      let nextRetryNamespace = retryNamespace
      if (retryDirty) {
        const retryResponse = await api.settings.mutate({
          ns: retryNamespace.ns,
          ops: [{ op: 'set', path: ['requestRetries', 'providers', id], value: savedRetryDraft }],
          expectedRevision: retryNamespace.revision,
        })
        if (!retryResponse.result.ok) throw new Error(retryResponse.result.error.message)
        nextRetryNamespace = retryResponse.result.value
        setRetryNamespace(nextRetryNamespace)
      }
      setNamespace(response.result.value)
      setDraft(savedProfile)
      setBaselineSignature(draftSignature(id, savedProfile))
      const appliedRetryDraft = cloneRequestRetryDraft(requestRetryProfiles(nextRetryNamespace.value)[id])
      setRetryDraft(appliedRetryDraft)
      setRetryBaselineSignature(requestRetrySignature(appliedRetryDraft))
      setApiKeyValidation(null)
      setModelProtocolResults(null)
      if (key !== '') {
        const stored = await api.credentials.set({ ref, value: key })
        if (!stored.result.ok) throw new Error(`${t('config.settingsSavedKeyFailed')}: ${stored.result.error.message}`)
      }
      setCreating(false)
      setPreviousProviderId(id)
      setKeyDraft('')
      setKeyVisible(false)
      await describeCredential(ref)
      setFeedback(repaired.changed
        ? t('config.savedWithCompatibilityRepair', { count: repaired.repairedModels.length })
        : t('config.saved'))
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  const readOnly = namespace === null || retryNamespace === null || busy !== null
  const presetStatusText = presetState === 'online'
    ? t('config.presetsOnline', { date: registry.updatedAt, count: registry.presets.length })
    : presetState === 'loading'
      ? t('config.presetsLoading')
      : presetState === 'error'
        ? t('config.presetsFallback', { date: registry.updatedAt, count: registry.presets.length })
        : t('config.presetsBundled', { date: registry.updatedAt, count: registry.presets.length })

  // ---- layout state: detail tabs and the dialogs layered above the panel ----
  const [detailTab, setDetailTab] = useState<'connection' | 'models' | 'advanced'>('connection')
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [editingModelIndex, setEditingModelIndex] = useState<number | null>(null)
  const [presetInput, setPresetInput] = useState('')
  const [modalError, setModalError] = useState<string | null>(null)
  const [batchMenuOpen, setBatchMenuOpen] = useState(false)
  const batchMenuRef = useRef<HTMLButtonElement>(null)
  const detailBodyRef = useRef<HTMLDivElement>(null)
  // Selecting another provider (or starting a new one) lands on its connection form,
  // unless we are deep-linking straight to a specific model from the palette/favorites.
  useEffect(() => {
    const pending = pendingInitialModelRef.current
    if (!creating && pending !== null && pending.providerId === providerId) {
      setDetailTab('models')
      return
    }
    if (providerId !== '' && pending !== null && pending.providerId !== providerId) {
      pendingInitialModelRef.current = null
    }
    setDetailTab('connection')
    setEditingModelIndex(null)
  }, [providerId, creating])
  // Open the requested model editor modal once the provider's model list is available.
  useEffect(() => {
    const pending = pendingInitialModelRef.current
    if (creating || pending === null || pending.providerId !== providerId) return
    const targetIndex = models.findIndex(model => typeof model.id === 'string' && model.id.trim() === pending.modelId)
    if (targetIndex < 0) return
    pendingInitialModelRef.current = null
    setDetailTab('models')
    setEditingModelIndex(targetIndex)
  }, [creating, models, providerId])
  // The form opens at its top instead of at the scroll offset left by the previous provider.
  useEffect(() => {
    detailBodyRef.current?.scrollTo({ top: 0 })
  }, [providerId, creating, detailTab])
  useEffect(() => {
    if (editingModelIndex !== null && editingModelIndex >= models.length) setEditingModelIndex(null)
  }, [editingModelIndex, models.length])
  // Sync preset search text and clear per-model live probes whenever a different model opens in the modal.
  useEffect(() => {
    setModalError(null)
    setReasoningLevelsProbe(null)
    setReasoningFormatsProbe(null)
    setModelQuickPing(null)
    if (editingModelIndex === null) {
      setPresetInput('')
      return
    }
    const target = models[editingModelIndex]
    const matched = target === undefined ? undefined : sourcePreset(target, registry.presets)
    const manualId = manualPresets[editingModelIndex]
    const picked = manualId === undefined ? matched : registry.presets.find(preset => preset.id === manualId)
    setPresetInput(picked?.name ?? '')
  }, [editingModelIndex])

  const activeCard = creating ? undefined : configuredProviderCards.find(card => card.id === providerId)
  const detailIcon = activeCard?.icon ?? providerMeta(providerId, draft).icon
  const detailName = creating
    ? stringField(draft, 'displayName') || t('config.newProvider')
    : activeCard?.displayName ?? providerId
  const detailMeta = providerId === ''
    ? t('config.templateBlankHint')
    : [providerId, protocol === '' ? '—' : providerProtocolLabel(protocol), baseURLHost(draft)].filter(Boolean).join(' · ')
  const detailTabs = [
    { id: 'connection' as const, label: t('config.tabConnection') },
    { id: 'models' as const, label: t('config.tabModels'), count: models.length },
    { id: 'advanced' as const, label: t('config.tabAdvanced') },
  ]
  const editingModel = editingModelIndex === null ? undefined : models[editingModelIndex]

  const reasoningSummary = (model: Record<string, unknown>): { state: 'inherit' | 'off' | 'custom'; levels: string } => {
    const efforts = reasoningEffortsValue(model)
    if (efforts === undefined) return { state: 'inherit', levels: '' }
    if (efforts === false) return { state: 'off', levels: '' }
    return { state: 'custom', levels: REASONING_LEVELS.filter(level => Object.hasOwn(efforts, level)).join(' / ') }
  }

  const templateGroups = [
    { key: 'custom', label: t('config.templateCustom'), templates: filterTemplates(CUSTOM_TEMPLATES, templateQuery), blank: true },
    { key: 'subscription', label: t('config.templateSubscription'), templates: filterTemplates(SUBSCRIPTION_TEMPLATES, templateQuery), blank: false },
    { key: 'catalog', label: t('config.templateCatalog'), templates: filterTemplates(CATALOG_TEMPLATES, templateQuery), blank: false },
  ]

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLocaleLowerCase() !== 's') return
      event.preventDefault()
      if (busy === null && !readOnly && (dirty || creating)) void save()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [busy, creating, dirty, readOnly, save])

  return (
    <main className="dmp-config" data-narrow-pane={narrowPane}>
      {/* Master list: every configured provider; selecting one swaps the form on the right. */}
      <aside className="dmp-config-rail">
        <div className="dmp-search is-compact">
          <Icon name="search" size={14} />
          <input
            value={providerQuery}
            onChange={event => setProviderQuery(event.currentTarget.value)}
            placeholder={t('config.providerSearch')}
            aria-label={t('config.providerSearch')}
          />
          {/* Re-read every provider from DSH; a dirty form asks before its draft is dropped. */}
          <button type="button" disabled={busy !== null} onClick={() => void load()} title={t('config.reload')} aria-label={t('config.reload')}>
            <Icon name="refresh" size={13} />
          </button>
        </div>
        <div className="dmp-chips" role="group" aria-label={t('config.providerFilterLabel')}>
          {([
            ['all', t('config.providerFilterAll'), providerIds.length],
            ['needs-key', t('config.providerFilterNeedsKey'), configuredProviderCards.filter(card => card.keyDot === 'missing').length],
            ['free-sync', t('config.providerFilterFreeSync'), configuredProviderCards.filter(card => card.freeSync).length],
          ] as const).map(([filter, label, count]) => (
            <button key={filter} type="button" className={`dmp-chip${providerFilter === filter ? ' is-active' : ''}`} aria-pressed={providerFilter === filter} onClick={() => setProviderFilter(filter)}>
              {label}<small>{count}</small>
            </button>
          ))}
        </div>
        <div className="dmp-config-rail-list">
          {creating && (
            <div className="dmp-config-provider is-active is-new">
              <span className="dmp-config-provider-icon"><Icon name="plus" size={18} /></span>
              <span className="dmp-config-provider-main">
                <strong>{t('config.newProvider')}</strong>
                <small>{t('config.unsaved')}</small>
              </span>
            </div>
          )}
          {filteredProviderCards.map(card => (
            <button
              key={card.id}
              type="button"
              className={`dmp-config-provider${card.active ? ' is-active' : ''}`}
              disabled={busy !== null}
              aria-current={card.active ? 'true' : undefined}
              onClick={() => selectProvider(card.id)}
              title={`${card.displayName} · ${card.id}`}
            >
              <span className="dmp-config-provider-icon" style={tileStyle(card.icon, card.displayName)}><ProviderIcon id={card.icon} label={card.displayName} size={18} colored /></span>
              <span className="dmp-config-provider-main">
                <strong>{card.displayName}</strong>
                <small>
                  {protocolShortBadge(card.protocol) !== ''
                    ? <><em className={`dmp-proto-tag is-${card.protocol}`}>{protocolShortBadge(card.protocol)}</em><span>{t('palette.modelCount', { count: card.modelCount })}</span></>
                    : <span>{t('config.providerCardMeta', { count: card.modelCount, protocol: providerProtocolLabel(card.protocol || '—') })}</span>}
                </small>
              </span>
              {card.freeSync && <em className="dmp-pill is-free">{t('config.freeBadge')}</em>}
              <i className={`dmp-key-dot is-${card.keyDot}`} title={t(card.keyDot === 'configured' ? 'config.keyDotConfigured' : card.keyDot === 'missing' ? 'config.keyDotMissing' : 'config.keyDotNone')} aria-hidden="true" />
            </button>
          ))}
          {filteredProviderCards.length === 0 && providerIds.length > 0 && <p className="dmp-config-rail-empty">{t('config.providerSearchEmpty')}</p>}
          {providerIds.length === 0 && !creating && <p className="dmp-config-rail-empty">{t('config.emptyTitle')}</p>}
        </div>
        <div className="dmp-config-rail-foot">
          <button type="button" className="dmp-btn is-primary is-block" disabled={busy !== null} onClick={() => setCatalogOpen(true)}>
            <Icon name="plus" size={15} />{t('config.addProvider')}
          </button>
          <div className="dmp-config-rail-foot-row">
            <button type="button" className="dmp-btn" disabled={busy !== null || namespace === null || retryNamespace === null} onClick={() => setTransferOpen(true)}>{t('config.transferShort')}</button>
            <button type="button" className="dmp-btn" disabled={busy !== null || providerIds.length === 0} onClick={() => void validateAllApiKeys()}>{busy === 'api-key-batch' ? t('config.apiKeyBatchRunning') : t('config.checkKeysShort')}</button>
          </div>
        </div>
      </aside>

      {/* Detail: the selected provider's form. Switching providers never scrolls. */}
      <section className="dmp-config-detail" aria-label={detailName}>
        <header className="dmp-config-detail-head">
          <button type="button" className="dmp-btn dmp-narrow-back" onClick={() => setNarrowPane('list')}>← {t('config.backToProviders')}</button>
          <span className="dmp-config-detail-icon" style={tileStyle(detailIcon, detailName)}><ProviderIcon id={detailIcon} label={detailName} size={22} colored /></span>
          <div className="dmp-config-detail-title">
            <h3>{detailName}</h3>
            <p>{detailMeta}</p>
          </div>
          {dirty && <span className="dmp-dirty">{t('config.unsaved')}</span>}
          <div className="dmp-config-detail-actions">
            {creating && providerIds.length > 0 && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={cancelCreate}>{t('config.cancelCreate')}</button>}
            {!creating && providerIds.length > 0 && <>
              <button type="button" className="dmp-btn" disabled={busy !== null} onClick={duplicateProvider}>{t('config.duplicateProvider')}</button>
              <button type="button" className="dmp-btn is-danger-quiet" disabled={busy !== null} onClick={() => void deleteProvider()}>{busy === 'delete' ? t('config.deleting') : t('config.deleteProvider')}</button>
            </>}
          </div>
          {dirty && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={() => void load()}>{t('config.discardChanges')}</button>}
          <button type="button" className="dmp-btn is-primary" disabled={busy !== null || readOnly} title={t('config.saveShortcutHint')} onClick={() => void save()}>{busy === 'save' ? t('config.saving') : t('config.save')}</button>
        </header>

        <nav className="dmp-subtabs" role="tablist" aria-label={t('config.title')}>
          {detailTabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={detailTab === tab.id}
              className={`dmp-subtab${detailTab === tab.id ? ' is-active' : ''}`}
              onClick={() => setDetailTab(tab.id)}
            >{tab.label}{tab.count !== undefined && <small>{tab.count}</small>}</button>
          ))}
        </nav>

        <div className="dmp-config-detail-body" ref={detailBodyRef}>
          {error !== null && <div className="dmp-banner is-error" role="alert">{error}</div>}
          {feedback !== null && <div className="dmp-banner is-ok" role="status" aria-live="polite">{feedback}</div>}

          {providerIds.length === 0 && !creating && (
            <div className="dmp-welcome">
              <strong>{t('config.emptyTitle')}</strong>
              <span>{t('config.emptyHint')}</span>
              <button type="button" className="dmp-btn is-primary" disabled={busy !== null} onClick={() => setCatalogOpen(true)}>{t('config.addProvider')}</button>
            </div>
          )}

          {!(providerIds.length === 0 && !creating) && detailTab === 'connection' && (
            <>
              <h4 className="dmp-section-title">{t('config.providerTitle')}</h4>
              <div className="dmp-form">
                <label className="dmp-field">
                  <span>{t('config.displayName')}</span>
                  <input value={stringField(draft, 'displayName')} disabled={readOnly} onChange={event => updateProfileString('displayName', event.currentTarget.value)} placeholder={providerId || 'My Provider'} />
                </label>
                <label className="dmp-field">
                  <span>{t('config.providerId')}</span>
                  <input className="is-mono" value={providerId} disabled={!creating || busy !== null} onChange={event => { setProviderId(event.currentTarget.value.toLocaleLowerCase()); setProtocolResults(null); setModelProtocolResults(null); setApiKeyValidation(null) }} placeholder="my-provider" spellCheck={false} />
                </label>
                <div className="dmp-field dmp-span-2">
                  <span>{t('config.protocol')}</span>
                  <div className="dmp-protocol-grid" role="radiogroup" aria-label={t('config.protocol')}>
                    {(isCatalogDraft || protocol === '') && (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={protocol === ''}
                        className={`dmp-protocol-card is-catalog-default${protocol === '' ? ' is-active' : ''}`}
                        disabled={readOnly}
                        onClick={() => switchProtocol('')}
                      >
                        <span className="dmp-protocol-card-head">
                          <Icon name="providers" size={14} />
                          <strong>{t('config.protocolCatalogDefault')}</strong>
                          {protocol === '' && <Icon name="check" size={13} className="dmp-protocol-card-check" />}
                        </span>
                        <code>DSH built-in</code>
                      </button>
                    )}
                    {PROTOCOL_CARDS.map(card => {
                      const active = protocol === card.id
                      return (
                        <button
                          key={card.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`dmp-protocol-card${active ? ' is-active' : ''}`}
                          disabled={readOnly}
                          onClick={() => switchProtocol(card.id)}
                        >
                          <span className="dmp-protocol-card-head">
                            <ProviderIcon id={card.icon} size={15} colored />
                            <strong>{card.title}</strong>
                            {active && <Icon name="check" size={13} className="dmp-protocol-card-check" />}
                          </span>
                          <code>{card.endpoint}</code>
                        </button>
                      )
                    })}
                  </div>
                  {!creating && hasBaseURL && (
                    <div className="dmp-protocol-branches">
                      <span>{t('config.protocolBranchLabel')}</span>
                      {PROTOCOL_CARDS.filter(card => card.id !== protocol).map(card => (
                        <button
                          key={card.id}
                          type="button"
                          className="dmp-chip"
                          disabled={busy !== null || readOnly}
                          onClick={() => cloneAsProtocol(card.id)}
                        >
                          <ProviderIcon id={card.icon} size={12} colored />
                          {t('config.protocolBranchAction', { protocol: card.title })}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <label className="dmp-field dmp-span-2">
                  <span>{t('config.baseUrl')}</span>
                  <input className="is-mono" value={stringField(draft, 'baseURL')} disabled={readOnly} onChange={event => updateProfileString('baseURL', event.currentTarget.value)} placeholder={isCatalogDraft ? t('config.protocolCatalogDefault') : protocol === 'google-generative-ai' ? 'https://generativelanguage.googleapis.com/v1beta' : 'https://api.example.com/v1'} spellCheck={false} />
                </label>
                {protocol !== 'anthropic-messages' && protocol !== 'google-generative-ai' && <p className="dmp-note dmp-span-2">{t('config.protocolNote')}</p>}
                {protocol === 'anthropic-messages' && <p className="dmp-note dmp-span-2">{t('config.anthropicProtocolNote')}</p>}
                {protocol === 'google-generative-ai' && <p className="dmp-note dmp-span-2">{t('config.googleGenAiProtocolNote')}</p>}
                <label className="dmp-field">
                  <span>{t('config.providerDefaultInput')}</span>
                  <select value={inputMode(draft, 'defaultInput')} disabled={readOnly} onChange={event => setDraft(current => setInputMode(current, event.currentTarget.value as ReturnType<typeof inputMode>, 'defaultInput'))}>
                    <option value="inherit">{t('config.inputDshDefault')}</option>
                    <option value="text">{t('config.inputText')}</option>
                    <option value="text-image">{t('config.inputTextImage')}</option>
                    <option value="image">{t('config.inputImageOnly')}</option>
                  </select>
                </label>
                <label className="dmp-field">
                  <span>{t('config.credentialRef')}</span>
                  <input className="is-mono" value={stringField(draft, 'apiKeyEnv')} disabled={readOnly} onChange={event => updateProfileString('apiKeyEnv', event.currentTarget.value)} placeholder={deriveCredentialRef(providerId || 'provider')} spellCheck={false} />
                </label>
                <label className="dmp-field dmp-span-2">
                  <span>{t('config.apiKey')}</span>
                  <span className="dmp-key-input">
                    <input
                      className="is-mono"
                      type={keyVisible ? 'text' : 'password'}
                      value={keyDraft}
                      disabled={readOnly || credential?.writable === false}
                      onChange={event => { setKeyDraft(event.currentTarget.value); setProtocolResults(null); setModelProtocolResults(null); setApiKeyValidation(null) }}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder={credential?.configured ? t('config.keyConfigured') : t('config.keyNotConfigured')}
                    />
                    <button type="button" disabled={busy !== null || keyDraft === ''} onClick={() => setKeyVisible(value => !value)}>{keyVisible ? t('config.hide') : t('config.show')}</button>
                    <button type="button" disabled={busy !== null || !isLoopback || credential?.configured !== true} onClick={() => void reveal()}>{t('config.loadStoredKey')}</button>
                  </span>
                </label>
              </div>
              <div className="dmp-statusline">
                <span className={credential?.configured ? 'is-ok' : 'is-missing'}>
                  <i className={`dmp-key-dot is-${credential?.configured ? 'configured' : 'missing'}`} aria-hidden="true" />
                  {credential?.configured
                    ? (typeof credential.source === 'string' && credential.source.trim() !== ''
                      ? t('config.credentialStatusConfigured', { source: credential.source })
                      : t('config.credentialStatusConfiguredNoSource'))
                    : t('config.credentialStatusMissing')}
                </span>
                <span>{isLoopback ? t('config.revealLocalReady') : t('config.revealLoopbackOnly')}</span>
              </div>

              <h4 className="dmp-section-title">{t('config.actionsTitle')}</h4>
              <div className="dmp-action-groups">
                <div className="dmp-action-group">
                  <span className="dmp-action-label">{t('config.actionConnection')}</span>
                  <button type="button" className="dmp-btn is-tinted" disabled={busy !== null} onClick={() => void probe()}>{busy === 'probe' ? t('config.probing') : t('config.probe')}</button>
                </div>
                <div className="dmp-action-group">
                  <span className="dmp-action-label">{t('config.actionKey')}</span>
                  <select value={protocolTestModelValue} disabled={busy !== null || protocolTestModel === undefined} onChange={event => chooseProtocolTestModel(event.currentTarget.value)} aria-label={t('config.protocolProbeModel')}>
                    {models.filter(model => typeof model.id === 'string' && model.id.trim() !== '').map(model => <option key={model.id as string} value={model.id as string}>{modelTitle(model.id as string, typeof model.name === 'string' ? model.name : undefined)}</option>)}
                  </select>
                  <button type="button" className="dmp-btn" disabled={busy !== null || !hasApiKey} onClick={() => void validateApiKey()}>{busy === 'api-key-validation' ? t('config.apiKeyValidating') : t('config.validateApiKey')}</button>
                </div>
                <div className="dmp-action-group">
                  <span className="dmp-action-label">{t('config.actionProtocol')}</span>
                  <button type="button" className="dmp-btn" disabled={busy !== null || protocolTestModel === undefined || !hasBaseURL} title={hasBaseURL ? undefined : t('config.baseUrlRequired')} onClick={() => void probeProtocols()}>{busy === 'protocol-probe' ? t('config.protocolProbing') : t('config.protocolProbe')}</button>
                  <button type="button" className="dmp-btn" disabled={busy !== null || models.length === 0 || !hasApiKey || !hasBaseURL} title={hasBaseURL ? undefined : t('config.baseUrlRequired')} onClick={() => void probeAllModelProtocols()}>
                    {busy === 'protocol-scan' && protocolScanProgress !== null
                      ? t('config.protocolScanningProgress', protocolScanProgress)
                      : busy === 'protocol-scan' ? t('config.protocolScanning') : t('config.protocolScan')}
                  </button>
                  <button
                    type="button"
                    className="dmp-btn"
                    disabled={busy !== null || reasoningProbeBusy !== null || protocolTestModel === undefined || !hasApiKey || !hasBaseURL || !PROTOCOLS.includes(effectiveProtocol as WireProtocol)}
                    title={hasBaseURL ? t('config.reasoningProbeHint') : t('config.baseUrlRequired')}
                    onClick={() => { if (protocolTestModel !== undefined) void probeReasoningLevelsFor(protocolTestModel, 'panel') }}
                  >
                    {reasoningProbeBusy === 'levels' ? t('config.reasoningProbing') : t('config.reasoningProbeShort')}
                  </button>
                  {recommendedProtocol !== undefined && recommendedProtocol !== protocol && <button type="button" className="dmp-btn is-tinted" disabled={busy !== null} onClick={applyRecommendedProtocol}>{t('config.protocolApplyRecommended', { protocol: providerProtocolLabel(recommendedProtocol) })}</button>}
                </div>
              </div>

              {reasoningLevelsProbe !== null && editingModelIndex === null && (
                <section className="dmp-card dmp-reasoning-probe-card" aria-label={t('config.reasoningProbeResultsTitle')}>
                  <div className="dmp-card-head">
                    <div>
                      <strong>{t('config.reasoningProbeResultsTitle')} · {reasoningLevelsProbe.model}</strong>
                      <span>{t('config.reasoningProbeSummary', {
                        accepted: reasoningLevelsProbe.supportedLevels.length,
                        observed: reasoningLevelsProbe.reasoningObservedLevels.length,
                        canDisable: reasoningLevelsProbe.canDisable ? t('config.reasoningProbeYes') : t('config.reasoningProbeNo'),
                      })}</span>
                    </div>
                    <div className="dmp-card-actions">
                      {(() => {
                        const targetIdx = models.findIndex(item => typeof item.id === 'string' && item.id.trim() === reasoningLevelsProbe.model)
                        if (targetIdx < 0 || reasoningLevelsProbe.recommendedEfforts === undefined) return null
                        return (
                          <button type="button" className="dmp-btn is-primary" disabled={readOnly} onClick={() => applyProbedReasoningLevels(targetIdx)}>
                            {t('config.reasoningProbeApply')}
                          </button>
                        )
                      })()}
                      <button type="button" className="dmp-btn" onClick={() => setReasoningLevelsProbe(null)}>{t('config.apiKeyBatchClose')}</button>
                    </div>
                  </div>
                  <div className="dmp-probe-pills">
                    {reasoningLevelsProbe.results.map(item => (
                      <span
                        key={item.level}
                        className={`dmp-probe-pill${item.accepted ? (item.emittedReasoning ? ' is-reasoning' : ' is-ok') : ' is-error'}`}
                        title={`${item.wireSummary}${item.reasoningField ? ` → ${item.reasoningField}` : ''}${item.error ? ` · ${item.error}` : ''}`}
                      >
                        <strong>{item.level}</strong>
                        <em>{item.accepted ? (item.emittedReasoning ? t('config.reasoningProbeObserved') : t('config.reasoningProbeAccepted')) : `✗ ${item.httpStatus ?? ''}`}</em>
                        {item.latencyMs !== undefined && <small>{item.latencyMs}ms</small>}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {protocolResults !== null && (
                <div className="dmp-result-list">
                  {protocolResults.map(result => (
                    <span key={result.protocol} className={`dmp-result-item ${result.available ? 'is-ok' : 'is-error'}`}>
                      <span className="dmp-result-item-main">
                        <strong>{providerProtocolLabel(result.protocol)}</strong>
                        <code>{result.protocol}</code>
                        {result.latencyMs !== undefined && <em className="dmp-latency">{result.latencyMs}ms</em>}
                        <span>{result.available ? t('config.protocolAvailable') : t('config.protocolUnavailable', { error: result.error ?? '?' })}</span>
                      </span>
                      {result.available && (result.protocol === protocol
                        ? <em className="dmp-pill is-free">{t('config.protocolCurrentBadge')}</em>
                        : <button type="button" className="dmp-btn" disabled={busy !== null || readOnly} onClick={() => switchProtocol(result.protocol)}>{t('config.protocolUse')}</button>)}
                    </span>
                  ))}
                </div>
              )}
              {modelProtocolResults !== null && (
                <section className="dmp-card" aria-label={t('config.protocolScanResults')}>
                  <div className="dmp-card-head">
                    <div><strong>{t('config.protocolScanResults')}</strong><span>{t('config.protocolScanSummary', modelProtocolSummary)}</span></div>
                    <div className="dmp-card-actions">
                      {protocolSplitPreview !== null && <button type="button" className="dmp-btn is-primary" disabled={busy !== null} onClick={() => void splitProtocols()}>{busy === 'protocol-split' ? t('config.protocolSplitting') : t('config.protocolSplit')}</button>}
                      {modelProtocolSummary.completionsOnly === modelProtocolResults.length && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={applyWholeRouteCompletions}>{t('config.protocolWholeCompletions')}</button>}
                      {modelProtocolSummary.anthropicOnly === modelProtocolResults.length && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={applyWholeRouteAnthropic}>{t('config.protocolWholeAnthropic')}</button>}
                      {modelProtocolSummary.googleOnly === modelProtocolResults.length && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={applyWholeRouteGoogle}>{t('config.protocolWholeGoogle')}</button>}
                      {modelProtocolSummary.unsupported > 0 && <button type="button" className="dmp-btn is-danger-quiet" disabled={busy !== null || readOnly} onClick={removeUnsupportedScannedModels}>{t('config.protocolRemoveUnsupported', { count: modelProtocolSummary.unsupported })}</button>}
                    </div>
                  </div>
                  {protocolSplitPreview !== null && <p className="dmp-note">{t('config.protocolSplitPreview', {
                    responses: protocolSplitPreview.responsesProviderId,
                    completions: protocolSplitPreview.completionsProviderId,
                    count: modelProtocolSummary.completionsOnly,
                  })}</p>}
                  <div className="dmp-card-list">
                    {modelProtocolResults.map(result => (
                      <div key={result.model} className={`dmp-card-row is-${result.classification}`}>
                        <span><strong>{modelTitle(result.model)}</strong><code>{result.model}</code><small>{t(protocolClassificationLabel(result.classification))}</small></span>
                        <span className="dmp-card-row-side">
                          <em className={`dmp-pill ${result.responses.available ? 'is-free' : 'is-muted'}`}>Resp {result.responses.available ? '✓' : '✗'}</em>
                          <em className={`dmp-pill ${result.completions.available ? 'is-free' : 'is-muted'}`}>ChatC {result.completions.available ? '✓' : '✗'}</em>
                          {result.anthropic !== undefined && <em className={`dmp-pill ${result.anthropic.available ? 'is-free' : 'is-muted'}`}>Ath {result.anthropic.available ? '✓' : '✗'}</em>}
                          {result.google !== undefined && <em className={`dmp-pill ${result.google.available ? 'is-free' : 'is-muted'}`}>GenAI {result.google.available ? '✓' : '✗'}</em>}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {apiKeyValidation !== null && (
                <div className={`dmp-statusbox is-${apiKeyValidation.status}`} role="status">
                  <strong>
                    {t(apiKeyValidationLabel(apiKeyValidation.status))}
                    {apiKeyValidation.latencyMs !== undefined && <em className="dmp-latency"> {apiKeyValidation.latencyMs}ms</em>}
                  </strong>
                  <span>{apiKeyValidation.credentialTarget === 'runtime'
                    ? t('config.apiKeyValidationRuntimeTarget', { source: apiKeyValidation.credentialSource ?? '?' })
                    : t('config.apiKeyValidationDraftTarget')}</span>
                  <span>{apiKeyValidation.message}</span>
                  {apiKeyValidation.runtimeConfigured === false && <span>{t('config.apiKeyValidationDraftOnly')}</span>}
                  {apiKeyValidation.runtimeMatchesDraft === false && <span>{t('config.apiKeyValidationMismatch')}</span>}
                  {apiKeyValidation.draft !== undefined && (
                    <span>{t('config.apiKeyValidationDraftResult')}: {t(apiKeyValidationLabel(apiKeyValidation.draft.status))} · {apiKeyValidation.draft.message}</span>
                  )}
                  {apiKeyValidation.status === 'valid' && <span>{t('config.apiKeyValidationScope')}</span>}
                </div>
              )}
            </>
          )}

          {!(providerIds.length === 0 && !creating) && detailTab === 'models' && (
            <>
              <div className="dmp-models-toolbar">
                <div className="dmp-search is-compact">
                  <Icon name="search" size={14} />
                  <input value={modelQuery} onChange={event => setModelQuery(event.currentTarget.value)} placeholder={t('config.searchModels')} aria-label={t('config.searchModels')} />
                </div>
                <button type="button" className="dmp-btn is-primary" disabled={busy !== null} onClick={() => void readModelList()}>{t('config.modelListRead')}</button>
                {openRouterProfile && <button type="button" className="dmp-btn" disabled={busy !== null} onClick={() => void scanOpenRouterFreeModels()}>{busy === 'openrouter-free' ? t('config.openRouterFreeScanning') : t('config.openRouterFreeScan')}</button>}
                <button type="button" className="dmp-btn" disabled={busy !== null || readOnly} onClick={addModel}><Icon name="plus" size={15} />{t('config.addModel')}</button>
                <button
                  ref={batchMenuRef}
                  type="button"
                  className={`dmp-btn${batchMenuOpen ? ' is-open' : ''}`}
                  aria-haspopup="menu"
                  aria-expanded={batchMenuOpen}
                  disabled={busy !== null || readOnly}
                  onClick={() => setBatchMenuOpen(current => !current)}
                >{t('config.batchActions')}<Icon name="chevron" size={14} /></button>
                <Popover open={batchMenuOpen} anchorRef={batchMenuRef} onClose={() => setBatchMenuOpen(false)} width={232} align="right" role="menu" className="dmp-route-menu" label={t('config.batchActions')}>
                  <button type="button" role="menuitem" className="dmp-route-item" disabled={busy !== null || models.length === 0} onClick={() => { setBatchMenuOpen(false); autoApplyPresets() }}>{t('config.autoPreset')}</button>
                  <button type="button" role="menuitem" className="dmp-route-item" disabled={busy !== null || models.length === 0} onClick={() => { setBatchMenuOpen(false); enableReasoningForProvider() }}>{t('config.reasoningProviderEnable')}</button>
                  <button type="button" role="menuitem" className="dmp-route-item" disabled={busy !== null || presetState === 'loading'} onClick={() => { setBatchMenuOpen(false); void refreshPresets() }}>{t('config.refreshPresets')}</button>
                </Popover>
              </div>
              <div className="dmp-chips dmp-model-filters" role="group" aria-label={t('config.modelFilterLabel')}>
                {([
                  ['all', t('config.modelFilterAll'), modelFilterCounts.all],
                  ['reasoning', t('config.modelFilterReasoning'), modelFilterCounts.reasoning],
                  ['vision', t('config.modelFilterVision'), modelFilterCounts.vision],
                  ['incomplete', t('config.modelFilterIncomplete'), modelFilterCounts.incomplete],
                ] as const).map(([filter, label, count]) => (
                  <button
                    key={filter}
                    type="button"
                    className={`dmp-chip${modelFilter === filter ? ' is-active' : ''}`}
                    aria-pressed={modelFilter === filter}
                    onClick={() => setModelFilter(filter)}
                  >
                    {label}<small>{count}</small>
                  </button>
                ))}
              </div>
              <p className="dmp-note">
                {t('config.modelsDescription')}
                {presetStatusText === '' ? '' : ` ${presetStatusText}`}
                {catalogBacked ? ` · ${t('config.catalogModelsManaged')}` : ''}
              </p>
              {models.length === 0 && <div className="dmp-empty"><span>{t('config.noModels')}</span></div>}
              {models.length > 0 && visibleModels.length === 0 && <div className="dmp-empty"><span>{t('config.noMatchingModels')}</span></div>}
              <div className="dmp-model-list">
                {renderedModels.map(({ model, index }) => {
                  const modelId = typeof model.id === 'string' ? model.id.trim() : ''
                  const name = typeof model.name === 'string' ? model.name : undefined
                  const reasoning = reasoningSummary(model)
                  return (
                    <div className="dmp-model-row" key={`${modelId}-${index}`}>
                      <button type="button" className="dmp-model-open" disabled={readOnly} onClick={() => setEditingModelIndex(index)} title={t('config.editModel')}>
                        <span className="dmp-model-title">
                          <strong>{modelId === '' ? `${t('config.model')} ${index + 1}` : modelTitle(modelId, name)}</strong>
                          {modelId !== '' && modelAlias(modelId, name) !== undefined && <code>{modelId}</code>}
                        </span>
                        <span className="dmp-model-badges">
                          {typeof model.contextWindow === 'number' && Number.isFinite(model.contextWindow) && <em title={t('config.contextWindow')}>{formatTokenCount(model.contextWindow)}</em>}
                          {typeof model.maxTokens === 'number' && Number.isFinite(model.maxTokens) && <em title={t('config.maxTokens')}>→ {formatTokenCount(model.maxTokens)}</em>}
                          {inputMode(model) === 'text-image' && <em title={t('config.inputTextImage')}><Icon name="eye" size={13} /></em>}
                          {reasoning.state === 'custom' && <em className="is-reasoning" title={t('config.reasoningTitle')}>{t('config.reasoningTitle')} {reasoning.levels}</em>}
                          {reasoning.state === 'off' && <em title={t('config.reasoningTitle')}>{t('config.reasoningDisabled')}</em>}
                          {modelKind(modelId) !== 'chat' && <em className="is-kind">{t(`modelKind.${modelKind(modelId)}`)}</em>}
                          {openRouterProfile && modelId.toLocaleLowerCase().endsWith(':free') && <em className="is-free">{t('config.freeModelBadge')}</em>}
                        </span>
                        <span className="dmp-model-edit-cue" aria-hidden="true"><Icon name="edit" size={13} /></span>
                      </button>
                      {modelId !== '' && (
                        <button
                          type="button"
                          className={`dmp-id-copy-btn${copiedModelId === modelId ? ' is-copied' : ''}`}
                          title={copiedModelId === modelId ? t('config.modelIdCopied') : t('config.copyModelId')}
                          aria-label={t('config.copyModelId')}
                          onClick={() => copyModelId(modelId)}
                        >
                          {copiedModelId === modelId ? <Icon name="check" size={13} /> : 'ID'}
                        </button>
                      )}
                      <button type="button" className="dmp-icon-btn" disabled={busy !== null || readOnly} title={t('config.duplicateModel')} aria-label={t('config.duplicateModel')} onClick={() => duplicateModel(index)}><Icon name="copy" size={15} /></button>
                      <button type="button" className="dmp-icon-btn is-danger" disabled={busy !== null || readOnly} title={t('config.remove')} aria-label={t('config.remove')} onClick={() => removeModel(index)}><Icon name="trash" size={15} /></button>
                    </div>
                  )
                })}
                {hiddenModels > 0 && (
                  <button type="button" className="dmp-btn is-ghost is-block" disabled={busy !== null} onClick={() => setShowAllModels(true)}>
                    {t('config.showAllModels', { count: hiddenModels + renderedModels.length })}
                  </button>
                )}
              </div>
            </>
          )}

          {!(providerIds.length === 0 && !creating) && detailTab === 'advanced' && (
            <>
              {compatibilityRepair.changed && (
                <div className="dmp-card is-warn" role="status">
                  <div className="dmp-card-head">
                    <div><strong>{t('config.reasoningRepairTitle')}</strong><span>{t('config.reasoningRepairDescription', {
                      count: compatibilityRepair.repairedModels.length,
                      models: compatibilityRepair.repairedModels.join(', '),
                    })}</span></div>
                    <button type="button" className="dmp-btn is-primary" disabled={busy !== null} onClick={() => void save()}>
                      {busy === 'save' ? t('config.saving') : t('config.reasoningRepairApply')}
                    </button>
                  </div>
                </div>
              )}

              <h4 className="dmp-section-title">
                {t('config.retryTitle')}
                <span className="dmp-pill is-muted">{retryDraft.enabled ? t('config.retryFoldOn', { retries: retryDraft.maxRetries }) : t('config.retryFoldOff')}</span>
                {retryDraft.enabled && retryDraft.maxRetries === 50 && <span className="dmp-pill is-muted">{t('config.retryPreset50')}</span>}
              </h4>
              <p className="dmp-note">{t('config.retryDescription')}</p>
              <div className="dmp-form">
                <label className="dmp-field">
                  <span>{t('config.retryProviderMode')}</span>
                  <select value={retryDraft.enabled ? 'custom' : 'inherit'} disabled={readOnly} onChange={event => setRetryDraft(current => ({
                    ...current,
                    enabled: event.currentTarget.value === 'custom',
                    maxRetries: event.currentTarget.value === 'custom' && current.maxRetries === 0 ? 3 : current.maxRetries,
                  }))}>
                    <option value="inherit">{t('config.retryProviderInherit')}</option>
                    <option value="custom">{t('config.retryProviderCustom')}</option>
                  </select>
                </label>
                <label className="dmp-field">
                  <span>{t('config.retryProviderCount')}</span>
                  <input type="number" min="0" max={MAX_REQUEST_RETRIES} step="1" value={retryDraft.maxRetries} disabled={readOnly || !retryDraft.enabled} onChange={event => updateProviderRetryCount(event.currentTarget.value)} />
                </label>
                <p className="dmp-note is-warn dmp-span-2"><strong>{t('config.retrySafetyTitle')}</strong>{t('config.retrySafetyDescription', { retries: retryDraft.maxRetries, attempts: retryDraft.maxRetries + 1 })}</p>
              </div>

              {openRouterProfile && !creating && (
                <>
                  <h4 className="dmp-section-title">
                    {t('config.freeSyncTitle')}
                    <span className={`dmp-pill ${freeSyncDraft?.enabled === true ? 'is-free' : ''}`}>{freeSyncDraft?.enabled === true ? t('config.freeSyncOnShort') : t('config.freeSyncOffShort')}</span>
                  </h4>
                  <p className="dmp-note">
                    {t('config.freeSyncDescription')}
                    {freeSyncInfo?.lastSyncAt !== undefined && typeof freeSyncInfo.lastSyncAt === 'string' && (typeof freeSyncInfo.total === 'number'
                      ? ` ${t('config.freeSyncStateOk', {
                        time: new Date(String(freeSyncInfo.lastSyncAt)).toLocaleString(),
                        total: freeSyncInfo.total,
                        added: typeof freeSyncInfo.added === 'number' ? freeSyncInfo.added : 0,
                        removed: typeof freeSyncInfo.removed === 'number' ? freeSyncInfo.removed : 0,
                      })}`
                      : ` ${t('config.freeSyncStateAt', { time: new Date(String(freeSyncInfo.lastSyncAt)).toLocaleString() })}`)}
                  </p>
                  {typeof freeSyncInfo?.error === 'string' && <div className="dmp-banner is-error" role="alert">{freeSyncInfo.error}</div>}
                  <div className="dmp-form">
                    <label className="dmp-field">
                      <span>{t('config.freeSyncToggle')}</span>
                      <select
                        value={freeSyncDraft?.enabled ? 'on' : 'off'}
                        disabled={readOnly}
                        onChange={event => toggleFreeSync(event.currentTarget.value === 'on')}
                      >
                        <option value="off">{t('config.freeSyncOff')}</option>
                        <option value="on">{t('config.freeSyncOn')}</option>
                      </select>
                    </label>
                    <label className="dmp-field">
                      <span>{t('config.freeSyncInterval')}</span>
                      <input
                        type="number"
                        min="0"
                        max="168"
                        step="1"
                        value={freeSyncDraft?.intervalHours ?? 6}
                        disabled={readOnly || freeSyncDraft?.enabled !== true}
                        onChange={event => updateFreeSyncInterval(Number(event.currentTarget.value))}
                      />
                    </label>
                    <div className="dmp-action-group dmp-span-2">
                      <span className="dmp-action-label">{t('config.freeSyncBehaviorTitle')}</span>
                      <span className="dmp-note">{freeSyncDraft?.enabled === true ? t(freeSyncDraft.intervalHours === 0 ? 'config.freeSyncStartupOnly' : 'config.freeSyncActive') : t('config.freeSyncIdle')}</span>
                      <button type="button" className="dmp-btn" disabled={busy !== null} onClick={() => void runFreeSyncNow()}>
                        {busy === 'free-sync' ? t('config.freeSyncRunning') : t('config.freeSyncRun')}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>

      {catalogOpen && (
        <Modal title={t('config.templateTitle')} closeLabel={t('palette.close')} onClose={() => setCatalogOpen(false)} wide>
          <p className="dmp-note">{t('config.templateHint')}</p>
          <div className="dmp-search is-compact">
            <Icon name="search" size={14} />
            <input
              autoFocus
              value={templateQuery}
              onChange={event => setTemplateQuery(event.currentTarget.value)}
              placeholder={t('config.templateSearch')}
              aria-label={t('config.templateSearch')}
            />
          </div>
          {templateGroups.map(group => (
            <section key={group.key} className="dmp-template-group">
              <h4>{group.label}</h4>
              <div className="dmp-template-grid">
                {group.templates.map(template => (
                  <button
                    key={template.id}
                    type="button"
                    className="dmp-template-card"
                    disabled={busy !== null}
                    onClick={() => startCreateFromTemplate(template)}
                    title={`${template.displayName}${template.hint === undefined ? '' : ` · ${template.hint}`}`}
                  >
                    <span className="dmp-template-icon" style={tileStyle(template.icon, template.displayName)}><ProviderIcon id={template.icon} label={template.displayName} size={22} colored /></span>
                    <span className="dmp-template-main">
                      <strong>{template.displayName}</strong>
                      <small>{(() => {
                        const liveCount = template.catalog === true ? liveCatalogModels[template.id]?.length : undefined
                        if (liveCount !== undefined) return t('config.templateModelCount', { count: liveCount })
                        return template.hint ?? (template.models === undefined
                          ? t('config.templateOauth')
                          : t('config.templateModelCount', { count: template.models }))
                      })()}</small>
                    </span>
                  </button>
                ))}
                {group.blank && templateQuery.trim() === '' && (
                  <button type="button" className="dmp-template-card is-blank" disabled={busy !== null} onClick={() => { setCatalogOpen(false); startCreate() }}>
                    <span className="dmp-template-icon"><Icon name="plus" size={20} /></span>
                    <span className="dmp-template-main">
                      <strong>{t('config.templateBlank')}</strong>
                      <small>{t('config.templateBlankHint')}</small>
                    </span>
                  </button>
                )}
                {group.templates.length === 0 && !group.blank && <div className="dmp-empty"><span>{t('config.providerSearchEmpty')}</span></div>}
              </div>
            </section>
          ))}
        </Modal>
      )}

      {transferOpen && namespace !== null && retryNamespace !== null && (
        <Modal title={t('transfer.title')} closeLabel={t('palette.close')} onClose={() => setTransferOpen(false)} wide>
          <ConfigTransferPanel
            api={api}
            namespace={namespace}
            pluginNamespace={retryNamespace}
            disabled={busy !== null}
            beforeImport={confirmDiscard}
            onBusy={value => setBusy(value ? 'transfer' : null)}
            onApplied={(next, nextPlugin) => {
              setNamespace(next)
              setRetryNamespace(nextPlugin)
              const selected = Object.keys(providerProfiles(next.user ?? next.value)).sort()
              const id = selected.includes(providerId) ? providerId : selected[0]
              if (id !== undefined) openProvider(id, next, nextPlugin)
            }}
            t={t}
          />
        </Modal>
      )}

      {batchApiKeyValidation !== null && (
        <Modal title={t('config.apiKeyBatchResults')} closeLabel={t('config.apiKeyBatchClose')} onClose={() => setBatchApiKeyValidation(null)} wide
          footer={<span className="dmp-note">{batchProblemCount === 0 ? t('config.apiKeyBatchAllValid') : t('config.apiKeyBatchProblems', { count: batchProblemCount })}</span>}>
          <div className="dmp-card-list">
            {batchApiKeyValidation.map(result => {
              const icon = providerMeta(result.provider, { baseURL: result.baseURL }).icon
              return (
              <div key={result.provider} className={`dmp-card-row is-${result.status}`}>
                <span className="dmp-batch-row-title">
                  <ProviderIcon id={icon} label={result.displayName} size={18} colored />
                  <span>
                    <strong>{result.displayName}</strong>
                    <code>{result.provider} · {result.credentialRef} · {providerProtocolLabel(result.protocol)} · {result.model}</code>
                    <small>{result.message}</small>
                  </span>
                </span>
                <span className="dmp-card-row-side">
                  <em className={`dmp-pill is-${result.status === 'valid' ? 'free' : result.status === 'invalid' || result.status === 'blocked' ? 'danger' : 'muted'}`}>{t(apiKeyValidationLabel(result.status))}</em>
                  {result.credentialSource !== undefined && <small>{result.credentialSource}</small>}
                  <button type="button" className="dmp-btn" disabled={busy !== null} onClick={() => { setBatchApiKeyValidation(null); selectProvider(result.provider) }}>{t('config.apiKeyBatchEdit')}</button>
                </span>
              </div>
              )
            })}
          </div>
        </Modal>
      )}

      {openRouterFreeCatalog !== null && (
        <Modal
          title={t('config.openRouterFreePickerTitle')}
          closeLabel={t('config.openRouterFreeClose')}
          onClose={() => { setOpenRouterFreeCatalog(null); setOpenRouterFreeSelection([]); setOpenRouterFreeQuery('') }}
          wide
          footer={(
            <>
              <span className="dmp-note">{t('config.openRouterFreeImportHint')}</span>
              <button type="button" className="dmp-btn is-primary" disabled={openRouterFreeSelection.length === 0} onClick={() => { importOpenRouterFreeModels(); setDetailTab('models') }}>{t('config.openRouterFreeImportSelected', { count: openRouterFreeSelection.length })}</button>
            </>
          )}
        >
          <p className="dmp-note">{t('config.openRouterFreePickerSummary', {
            count: openRouterFreeCatalog.models.length,
            selected: openRouterFreeSelection.length,
            checkedAt: new Date(openRouterFreeCatalog.checkedAt).toLocaleString(),
          })}</p>
          <div className="dmp-picker-toolbar">
            <div className="dmp-search is-compact">
              <Icon name="search" size={14} />
              <input value={openRouterFreeQuery} onChange={event => setOpenRouterFreeQuery(event.currentTarget.value)} placeholder={t('config.openRouterFreeSearch')} aria-label={t('config.openRouterFreeSearch')} />
            </div>
            <button type="button" className="dmp-btn" onClick={selectVisibleOpenRouterFreeModels}>{t('config.openRouterFreeSelectVisible')}</button>
            <button type="button" className="dmp-btn" onClick={selectUnconfiguredOpenRouterFreeModels}>{t('config.openRouterFreeSelectNew')}</button>
            <button type="button" className="dmp-btn" disabled={openRouterFreeSelection.length === 0} onClick={() => setOpenRouterFreeSelection([])}>{t('config.openRouterFreeClear')}</button>
          </div>
          <div className="dmp-picker-list">
            {visibleOpenRouterFreeModels.map(model => (
              <label key={model.id} className={openRouterFreeSelection.includes(model.id) ? 'is-checked' : undefined}>
                <input type="checkbox" checked={openRouterFreeSelection.includes(model.id)} onChange={() => toggleOpenRouterFreeModel(model.id)} />
                <span className="dmp-picker-main">
                  <strong>{modelTitle(model.id, model.name)}{model.reasoning === true && <em className="dmp-pill is-reasoning">{t('palette.reasoningBadge')}</em>}</strong>
                  <small>{model.id}</small>
                </span>
                <span className="dmp-picker-meta">
                  {configuredModelIds.has(model.id) && <em className="dmp-pill is-muted">{t('config.openRouterFreeConfigured')}</em>}
                  <small>{t('config.openRouterFreeContext', { value: model.contextWindow?.toLocaleString() ?? '?' })}</small>
                  <small>{t('config.openRouterFreeOutput', { value: model.maxTokens?.toLocaleString() ?? '?' })}</small>
                  <small>{model.input.join(' + ')}</small>
                </span>
              </label>
            ))}
            {visibleOpenRouterFreeModels.length === 0 && <div className="dmp-empty"><span>{t('config.openRouterFreeEmpty')}</span></div>}
          </div>
        </Modal>
      )}

      {modelImport !== null && (
        <Modal
          title={t('config.modelImportTitle')}
          closeLabel={t('config.openRouterFreeClose')}
          onClose={() => setModelImport(null)}
          wide
          footer={(
            <>
              <span className="dmp-note">{t('config.modelImportHint')}</span>
              <button type="button" className="dmp-btn is-primary" disabled={modelImport.selection.length === 0} onClick={() => { importSelectedModels(); setDetailTab('models') }}>{t('config.modelImportSelected', { count: modelImport.selection.length })}</button>
            </>
          )}
        >
          <p className="dmp-note">{t('config.modelImportSummary', { count: modelImport.models.length, selected: modelImport.selection.length })}</p>
          <div className="dmp-picker-toolbar">
            <div className="dmp-search is-compact">
              <Icon name="search" size={14} />
              <input value={modelImport.query} onChange={event => setModelImport(current => current === null ? null : { ...current, query: event.currentTarget.value })} placeholder={t('config.modelImportSearch')} aria-label={t('config.modelImportSearch')} />
            </div>
            <button type="button" className="dmp-btn" onClick={() => setModelImport(current => current === null ? null : {
              ...current,
              selection: [...new Set([...current.selection, ...visibleModelImport.map(model => String(model.id))])],
            })}>{t('config.openRouterFreeSelectVisible')}</button>
            <button type="button" className="dmp-btn" onClick={() => setModelImport(current => current === null ? null : {
              ...current,
              selection: visibleModelImport.map(model => String(model.id)).filter(id => !configuredModelIds.has(id)),
            })}>{t('config.openRouterFreeSelectNew')}</button>
            <button type="button" className="dmp-btn" disabled={modelImport.selection.length === 0} onClick={() => setModelImport(current => current === null ? null : { ...current, selection: [] })}>{t('config.openRouterFreeClear')}</button>
          </div>
          <div className="dmp-picker-list">
            {visibleModelImport.map(model => {
              const id = String(model.id)
              return (
                <label key={id} className={modelImport.selection.includes(id) ? 'is-checked' : undefined}>
                  <input
                    type="checkbox"
                    checked={modelImport.selection.includes(id)}
                    onChange={() => setModelImport(current => current === null ? null : {
                      ...current,
                      selection: current.selection.includes(id) ? current.selection.filter(item => item !== id) : [...current.selection, id],
                    })}
                  />
                  <span className="dmp-picker-main">
                    <strong>{modelTitle(id, typeof model.name === 'string' ? model.name : undefined)}</strong>
                    <small>{id}</small>
                  </span>
                  <span className="dmp-picker-meta">
                    {configuredModelIds.has(id) && <em className="dmp-pill is-muted">{t('config.openRouterFreeConfigured')}</em>}
                    <small>{t('config.openRouterFreeContext', { value: typeof model.contextWindow === 'number' ? model.contextWindow.toLocaleString() : '?' })}</small>
                    <small>{t('config.openRouterFreeOutput', { value: typeof model.maxTokens === 'number' ? model.maxTokens.toLocaleString() : '?' })}</small>
                    {Array.isArray(model.input) && model.input.length > 0 && <small>{model.input.join(' + ')}</small>}
                  </span>
                </label>
              )
            })}
            {visibleModelImport.length === 0 && <div className="dmp-empty"><span>{t('config.openRouterFreeEmpty')}</span></div>}
          </div>
        </Modal>
      )}

      {editingModelIndex !== null && editingModel !== undefined && (() => {
        const index = editingModelIndex
        const model = editingModel
        const modelId = typeof model.id === 'string' ? model.id.trim() : ''
        const automatic = sourcePreset(model, registry.presets)
        const resolvedFromInput = resolvePresetInput(presetInput, registry.presets)
        const selectedPresetId = resolvedFromInput?.id ?? manualPresets[index] ?? (presetInput.trim() === '' ? (automatic?.id ?? '') : '')
        const selectedPreset = registry.presets.find(preset => preset.id === selectedPresetId)
        const presetCandidates = selectedPreset === undefined ? findPresetCandidates(presetInput, registry.presets) : []
        const modelInputMode = inputMode(model)
        const retryMode = modelRetryMode(retryDraft, modelId)
        const reasoningEfforts = reasoningEffortsValue(model)
        const reasoningMode = reasoningEfforts === undefined ? 'inherit' : reasoningEfforts === false ? 'disabled' : 'custom'
        const title = modelId === '' ? `${t('config.model')} ${index + 1}` : modelTitle(modelId, typeof model.name === 'string' ? model.name : undefined)
        return (
          <Modal
            title={`${t('config.editModel')} · ${title}`}
            closeLabel={t('config.done')}
            onClose={() => setEditingModelIndex(null)}
            wide
            footer={(
              <>
                <button type="button" className="dmp-btn is-danger-quiet" disabled={busy !== null || readOnly} onClick={() => { removeModel(index); setEditingModelIndex(null) }}>{t('config.remove')}</button>
                <button type="button" className="dmp-btn" disabled={busy !== null || readOnly} onClick={() => { duplicateModel(index); setEditingModelIndex(null) }}>{t('config.duplicateModel')}</button>
                <button type="button" className="dmp-btn is-primary" onClick={() => setEditingModelIndex(null)}>{t('config.done')}</button>
              </>
            )}
          >
            <datalist id="dmp-preset-options">
              {registry.presets.map(preset => <option key={preset.id} value={preset.name}>{preset.id}</option>)}
            </datalist>

            {modalError !== null && <div className="dmp-banner is-error" role="alert"><span>{modalError}</span><button type="button" onClick={() => setModalError(null)} aria-label={t('palette.close')}>×</button></div>}

            <h4 className="dmp-section-title">
              {t('config.model')}
              {modelQuickPing !== null && modelQuickPing.modelId === modelId && (
                <span className={`dmp-pill ${modelQuickPing.result.status === 'valid' ? 'is-free' : 'is-danger'}`} title={modelQuickPing.result.message}>
                  {modelQuickPing.result.status === 'valid'
                    ? `${t('config.modelQuickTestOk')}${modelQuickPing.result.latencyMs === undefined ? '' : ` · ${modelQuickPing.result.latencyMs}ms`}`
                    : t('config.modelQuickTestFailed')}
                </span>
              )}
            </h4>
            <div className="dmp-form">
              <label className="dmp-field dmp-span-2">
                <span>{t('config.modelId')}</span>
                <span className="dmp-key-input">
                  <input className="is-mono" value={typeof model.id === 'string' ? model.id : ''} disabled={readOnly} spellCheck={false} onChange={event => updateModel(index, setOptionalString(model, 'id', event.currentTarget.value))} />
                  <button type="button" disabled={modelId === ''} onClick={() => copyModelId(modelId)} title={t('config.copyModelId')}>
                    {copiedModelId === modelId ? t('config.modelIdCopied') : t('config.copyModelIdShort')}
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null || modelPingBusy || modelId === '' || !hasApiKey || !hasBaseURL || !PROTOCOLS.includes(effectiveProtocol as WireProtocol)}
                    onClick={() => void quickTestModel(modelId)}
                    title={t('config.modelQuickTestHint')}
                  >
                    {modelPingBusy ? t('config.modelQuickTesting') : t('config.modelQuickTest')}
                  </button>
                </span>
              </label>
              {modelQuickPing !== null && modelQuickPing.modelId === modelId && modelQuickPing.result.status !== 'valid' && (
                <div className="dmp-banner is-error dmp-span-2" role="status">{modelQuickPing.result.message}</div>
              )}
              <label className="dmp-field dmp-span-2">
                <span>{t('config.modelName')}</span>
                <input value={typeof model.name === 'string' ? model.name : ''} disabled={readOnly} onChange={event => updateModel(index, setEditableString(model, 'name', event.currentTarget.value))} placeholder={t('config.optional')} />
              </label>
              <label className="dmp-field">
                <span>{t('config.contextWindow')}</span>
                <input className="is-mono" inputMode="numeric" value={positiveIntegerText(model.contextWindow)} disabled={readOnly} placeholder="262144" onChange={event => {
                  try { updateModel(index, setOptionalPositiveInteger(model, 'contextWindow', event.currentTarget.value.replace(/,/gu, ''))); setModalError(null) } catch (cause) { setModalError(messageOf(cause)) }
                }} />
              </label>
              <label className="dmp-field">
                <span>{t('config.maxTokens')}</span>
                <input className="is-mono" inputMode="numeric" value={positiveIntegerText(model.maxTokens)} disabled={readOnly} placeholder="32768" onChange={event => {
                  try { updateModel(index, setOptionalPositiveInteger(model, 'maxTokens', event.currentTarget.value.replace(/,/gu, ''))); setModalError(null) } catch (cause) { setModalError(messageOf(cause)) }
                }} />
              </label>
              <label className="dmp-field">
                <span>{t('config.inputTypes')}</span>
                <select value={modelInputMode} disabled={readOnly} onChange={event => updateModel(index, setInputMode(model, event.currentTarget.value as ReturnType<typeof inputMode>))}>
                  <option value="inherit">{t('config.inputInherit')}</option>
                  <option value="text">{t('config.inputText')}</option>
                  <option value="text-image">{t('config.inputTextImage')}</option>
                  <option value="image">{t('config.inputImageOnly')}</option>
                </select>
              </label>
              <label className="dmp-field">
                <span>{t('config.retryModelMode')}</span>
                <span className="dmp-inline-fields">
                  <select value={retryMode} disabled={readOnly || modelId === ''} onChange={event => updateModelRetryMode(modelId, event.currentTarget.value as 'inherit' | 'disabled' | 'custom')}>
                    <option value="inherit">{t('config.retryModelInherit')}</option>
                    <option value="disabled">{t('config.retryModelDisabled')}</option>
                    <option value="custom">{t('config.retryModelCustom')}</option>
                  </select>
                  {retryMode === 'custom' && <input type="number" min="1" max={MAX_REQUEST_RETRIES} step="1" value={retryDraft.models[modelId]} disabled={readOnly || modelId === ''} onChange={event => updateModelRetryCount(modelId, event.currentTarget.value)} aria-label={t('config.retryModelCount')} />}
                </span>
              </label>
            </div>

            <h4 className="dmp-section-title">{t('config.preset')}</h4>
            <div className="dmp-form">
              <label className="dmp-field dmp-span-2">
                <span>{t('config.preset')}</span>
                <input
                  list="dmp-preset-options"
                  value={presetInput}
                  disabled={readOnly}
                  placeholder={t('config.noPreset')}
                  onChange={event => {
                    const raw = event.currentTarget.value
                    setPresetInput(raw)
                    const preset = resolvePresetInput(raw, registry.presets)
                    setManualPresets(current => ({ ...current, [index]: preset?.id ?? '' }))
                  }}
                />
              </label>
              {presetCandidates.length > 0 && (
                <div className="dmp-preset-suggestions dmp-span-2" role="group" aria-label={t('config.presetMatches')}>
                  {presetCandidates.map(candidate => (
                    <button
                      key={candidate.id}
                      type="button"
                      className="dmp-chip"
                      onClick={() => {
                        setPresetInput(candidate.name)
                        setManualPresets(current => ({ ...current, [index]: candidate.id }))
                      }}
                    >{candidate.name}</button>
                  ))}
                </div>
              )}
              <div className="dmp-field is-actions dmp-span-2">
                <button type="button" className="dmp-btn" disabled={readOnly || selectedPreset === undefined} onClick={() => { if (selectedPreset !== undefined) applyPreset(index, selectedPreset.id) }}>{t('config.applyPreset')}</button>
                {selectedPreset !== undefined && <a href={selectedPreset.sourceUrl} target="_blank" rel="noreferrer">{selectedPreset.sourceLabel}</a>}
                {selectedPreset !== undefined && <small>{[
                  selectedPreset.input?.join(' + '),
                  selectedPreset.contextWindow === undefined ? undefined : t('config.presetContext', { value: selectedPreset.contextWindow.toLocaleString() }),
                  selectedPreset.maxTokens === undefined ? undefined : t('config.presetMaxTokens', { value: selectedPreset.maxTokens.toLocaleString() }),
                  selectedPreset.reasoningEfforts === undefined ? undefined : t('config.presetReasoningLevels', { count: Object.keys(selectedPreset.reasoningEfforts).length }),
                ].filter(Boolean).join(' · ')}</small>}
              </div>
            </div>

            <h4 className="dmp-section-title">{t('config.reasoningTitle')}</h4>
            <p className="dmp-note">{t('config.reasoningDescription')}</p>
            <div className="dmp-form">
              <label className="dmp-field">
                <span>{t('config.reasoningMode')}</span>
                <select value={reasoningMode} disabled={readOnly} onChange={event => {
                  const mode = event.currentTarget.value
                  if (mode === 'inherit' || mode === 'disabled') updateModel(index, setReasoningMode(model, mode))
                  else enableReasoningForModel(index)
                }}>
                  <option value="inherit">{t('config.reasoningInherit')}</option>
                  <option value="disabled">{t('config.reasoningDisabled')}</option>
                  <option value="custom">{t('config.reasoningAll')}</option>
                </select>
              </label>
              <div className="dmp-field is-actions">
                <button type="button" className="dmp-btn" disabled={readOnly} onClick={() => enableReasoningForModel(index)}>{t('config.reasoningEnableAll')}</button>
                <button
                  type="button"
                  className="dmp-btn is-tinted"
                  disabled={busy !== null || reasoningProbeBusy !== null || modelId === '' || !hasApiKey || !hasBaseURL || !PROTOCOLS.includes(effectiveProtocol as WireProtocol)}
                  title={t('config.reasoningProbeHint')}
                  onClick={() => void probeReasoningLevelsFor(model, 'modal')}
                >
                  {reasoningProbeBusy === 'levels' ? t('config.reasoningProbing') : t('config.reasoningProbe')}
                </button>
                {effectiveProtocol === 'openai-completions' && (
                  <button
                    type="button"
                    className="dmp-btn"
                    disabled={busy !== null || reasoningProbeBusy !== null || modelId === '' || !hasApiKey || !hasBaseURL}
                    title={t('config.reasoningDialectHint')}
                    onClick={() => void probeReasoningFormatsFor(model, 'modal')}
                  >
                    {reasoningProbeBusy === 'formats' ? t('config.reasoningDialectProbing') : t('config.reasoningDialectProbe')}
                  </button>
                )}
              </div>
              {reasoningLevelsProbe !== null && reasoningLevelsProbe.model === modelId && (
                <div className="dmp-card dmp-reasoning-probe-card dmp-span-2" role="status">
                  <div className="dmp-card-head">
                    <div>
                      <strong>{t('config.reasoningProbeResultsTitle')}</strong>
                      <span>{t('config.reasoningProbeSummary', {
                        accepted: reasoningLevelsProbe.supportedLevels.length,
                        observed: reasoningLevelsProbe.reasoningObservedLevels.length,
                        canDisable: reasoningLevelsProbe.canDisable ? t('config.reasoningProbeYes') : t('config.reasoningProbeNo'),
                      })}</span>
                    </div>
                    {reasoningLevelsProbe.recommendedEfforts !== undefined && (
                      <button type="button" className="dmp-btn is-primary" disabled={readOnly} onClick={() => applyProbedReasoningLevels(index)}>
                        {t('config.reasoningProbeApply')}
                      </button>
                    )}
                  </div>
                  <div className="dmp-probe-pills">
                    {reasoningLevelsProbe.results.map(item => (
                      <span
                        key={item.level}
                        className={`dmp-probe-pill${item.accepted ? (item.emittedReasoning ? ' is-reasoning' : ' is-ok') : ' is-error'}`}
                        title={`${item.wireSummary}${item.reasoningField ? ` → ${item.reasoningField}` : ''}${item.error ? ` · ${item.error}` : ''}`}
                      >
                        <strong>{item.level}</strong>
                        <em>{item.accepted ? (item.emittedReasoning ? t('config.reasoningProbeObserved') : t('config.reasoningProbeAccepted')) : `✗ ${item.httpStatus ?? ''}`}</em>
                        {item.latencyMs !== undefined && <small>{item.latencyMs}ms</small>}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {reasoningFormatsProbe !== null && reasoningFormatsProbe.model === modelId && (
                <div className="dmp-card dmp-reasoning-probe-card dmp-span-2" role="status">
                  <div className="dmp-card-head">
                    <div>
                      <strong>{t('config.reasoningDialectResultsTitle')}</strong>
                      <span>{reasoningFormatsProbe.recommendedFormat !== undefined
                        ? t('config.reasoningDialectRecommended', { format: reasoningFormatsProbe.recommendedFormat })
                        : t('config.reasoningDialectNone')}</span>
                    </div>
                    {reasoningFormatsProbe.recommendedFormat !== undefined && (
                      <button type="button" className="dmp-btn is-primary" disabled={readOnly} onClick={() => applyDetectedThinkingFormat(index, reasoningFormatsProbe.recommendedFormat!)}>
                        {t('config.reasoningDialectApply', { format: reasoningFormatsProbe.recommendedFormat })}
                      </button>
                    )}
                  </div>
                  <div className="dmp-probe-pills">
                    {reasoningFormatsProbe.results.map(item => {
                      const active = compatValue(model, 'thinkingFormat') === item.format
                      return (
                        <button
                          key={item.format}
                          type="button"
                          className={`dmp-probe-pill is-clickable${item.accepted ? (item.emittedReasoning ? ' is-reasoning' : ' is-ok') : ' is-error'}${active ? ' is-active' : ''}`}
                          disabled={readOnly || !item.accepted}
                          title={`${item.wireSummary}${item.reasoningField ? ` → ${item.reasoningField}` : ''}${item.error ? ` · ${item.error}` : ''}`}
                          onClick={() => applyDetectedThinkingFormat(index, item.format)}
                        >
                          <strong>{item.format}</strong>
                          <em>{item.accepted ? (item.emittedReasoning ? `${t('config.reasoningProbeObserved')}${item.reasoningField ? ` (${item.reasoningField})` : ''}` : t('config.reasoningProbeAccepted')) : `✗ ${item.httpStatus ?? ''}`}</em>
                          {item.latencyMs !== undefined && <small>{item.latencyMs}ms</small>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              {reasoningEfforts !== undefined && reasoningEfforts !== false && (
                <div className="dmp-reasoning-grid dmp-span-2">
                  {REASONING_LEVELS.map(level => {
                    const enabled = Object.hasOwn(reasoningEfforts, level)
                    const wireValue = reasoningEfforts[level]
                    return (
                      <label key={level} className={enabled ? 'is-on' : undefined}>
                        <span>
                          <input type="checkbox" checked={enabled} disabled={readOnly} onChange={event => updateModel(index, setReasoningEffort(model, level, event.currentTarget.checked))} />
                          {level}
                        </span>
                        <input
                          value={wireValue ?? ''}
                          disabled={readOnly || !enabled}
                          spellCheck={false}
                          placeholder={level === 'off' ? t('config.reasoningOffWire') : level}
                          aria-label={t('config.reasoningWireValue', { level })}
                          onChange={event => updateModel(index, setReasoningEffort(model, level, true, event.currentTarget.value))}
                        />
                      </label>
                    )
                  })}
                </div>
              )}
            </div>

            <details className="dmp-fold">
              <summary>{t('config.compatibility')}</summary>
              {protocol === 'openai-completions' ? (
                <div className="dmp-form is-3">
                  {([
                    ['supportsDeveloperRole', 'boolean'], ['supportsReasoningEffort', 'boolean'], ['maxTokensField', 'tokens'],
                    ['thinkingFormat', 'thinking'], ['requiresReasoningContentOnAssistantMessages', 'boolean'], ['supportsStore', 'boolean'],
                    ['supportsStrictMode', 'boolean'], ['promptCacheKeyMode', 'cacheKey'], ['requiresNonNullAssistantContent', 'boolean'],
                    ['requiresToolsWithToolHistory', 'boolean'],
                  ] as const).map(([field, kind]) => (
                    <label className="dmp-field" key={field}>
                      <span>{field}</span>
                      <select
                        value={kind === 'boolean' ? booleanChoice(compatValue(model, field)) : typeof compatValue(model, field) === 'string' ? String(compatValue(model, field)) : ''}
                        disabled={readOnly}
                        onChange={event => updateModel(index, setCompatField(model, field, kind === 'boolean'
                          ? (event.currentTarget.value === '' ? undefined : event.currentTarget.value === 'true')
                          : (event.currentTarget.value || undefined)))}
                      >
                        {kind === 'boolean' && <><option value="">{t('config.inherit')}</option><option value="true">true</option><option value="false">false</option></>}
                        {kind === 'tokens' && <><option value="">{t('config.inherit')}</option><option value="max_tokens">max_tokens</option><option value="max_completion_tokens">max_completion_tokens</option></>}
                        {kind === 'thinking' && <><option value="">{t('config.inherit')}</option>{THINKING_FORMATS.map(value => <option key={value} value={value}>{value}</option>)}</>}
                        {kind === 'cacheKey' && <><option value="">{t('config.inherit')}</option><option value="auto">auto</option><option value="enabled">enabled</option><option value="disabled">disabled</option></>}
                      </select>
                    </label>
                  ))}
                </div>
              ) : protocol === 'openai-responses' ? (
                <div className="dmp-form is-3">
                  {([
                    ['supportsDeveloperRole', 'boolean'], ['supportsMaxOutputTokens', 'boolean'], ['supportsStrictMode', 'boolean'],
                    ['supportsLongCacheRetention', 'boolean'], ['promptCacheKeyMode', 'cacheKey'],
                  ] as const).map(([field, kind]) => (
                    <label className="dmp-field" key={field}>
                      <span>{field}</span>
                      <select
                        value={kind === 'boolean' ? booleanChoice(compatValue(model, field)) : typeof compatValue(model, field) === 'string' ? String(compatValue(model, field)) : ''}
                        disabled={readOnly}
                        onChange={event => updateModel(index, setCompatField(model, field, kind === 'boolean'
                          ? (event.currentTarget.value === '' ? undefined : event.currentTarget.value === 'true')
                          : (event.currentTarget.value || undefined)))}
                      >
                        {kind === 'boolean' && <><option value="">{t('config.inherit')}</option><option value="true">true</option><option value="false">false</option></>}
                        {kind === 'cacheKey' && <><option value="">{t('config.inherit')}</option><option value="auto">auto</option><option value="enabled">enabled</option><option value="disabled">disabled</option></>}
                      </select>
                    </label>
                  ))}
                </div>
              ) : protocol === 'anthropic-messages' ? (
                <div className="dmp-form is-3">
                  {([
                    'forceAdaptiveThinking', 'allowEmptySignature', 'supportsTemperature',
                    'supportsCacheControlOnTools', 'supportsLongCacheRetention', 'supportsEagerToolInputStreaming',
                    'supportsStrictTools', 'supportsMessageThreads', 'supportsMidConvoSystemMessages', 'supportsMidConvoToolChanges',
                  ] as const).map(field => (
                    <label className="dmp-field" key={field}>
                      <span>{field}</span>
                      <select value={booleanChoice(compatValue(model, field))} disabled={readOnly} onChange={event => updateModel(index, setCompatField(model, field, event.currentTarget.value === '' ? undefined : event.currentTarget.value === 'true'))}>
                        <option value="">{t('config.inherit')}</option><option value="true">true</option><option value="false">false</option>
                      </select>
                    </label>
                  ))}
                </div>
              ) : protocol === 'google-generative-ai' ? (
                <>
                  <div className="dmp-form is-3">
                    <label className="dmp-field">
                      <span>supportsStrictMode</span>
                      <select value={booleanChoice(compatValue(model, 'supportsStrictMode'))} disabled={readOnly} onChange={event => updateModel(index, setCompatField(model, 'supportsStrictMode', event.currentTarget.value === '' ? undefined : event.currentTarget.value === 'true'))}>
                        <option value="">{t('config.inherit')}</option><option value="true">true</option><option value="false">false</option>
                      </select>
                    </label>
                  </div>
                  <p className="dmp-note">{t('config.compatGoogleGenAiNote')}</p>
                </>
              ) : <p className="dmp-note">{t('config.compatNone')}</p>}
            </details>
          </Modal>
        )
      })()}
    </main>
  )
}

/** Host of a provider's endpoint, for its detail heading. */
function baseURLHost(profile: Record<string, unknown>): string {
  const value = stringField(profile, 'baseURL')
  if (value === '') return ''
  try {
    return new URL(value).host
  } catch {
    return value
  }
}
