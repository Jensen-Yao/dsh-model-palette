interface ConfigApiSuccess<T> {
  ok: true
  value: T
}

interface ConfigApiFailure {
  ok: false
  error?: { message?: string }
}

const CONFIG_API_BASE = '/model-palette/api/config'

export type WireProtocol = 'openai-completions' | 'openai-responses' | 'anthropic-messages' | 'google-generative-ai'

export type ProtocolProbeResult = {
  protocol: WireProtocol
  available: boolean
  httpStatus?: number
  failure?: 'authentication' | 'blocked' | 'unavailable' | 'rejected' | 'transport'
  error?: string
  latencyMs?: number
}

export type ModelProtocolProbeResult = {
  model: string
  responses: ProtocolProbeResult
  completions: ProtocolProbeResult
  anthropic?: ProtocolProbeResult
  google?: ProtocolProbeResult
  classification: 'responses-preferred' | 'completions-only' | 'anthropic-only' | 'google-only' | 'both' | 'unsupported'
}

export type ReasoningProbeLevel = 'off' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export type ReasoningLevelProbeResult = {
  level: ReasoningProbeLevel
  wireSummary: string
  accepted: boolean
  emittedReasoning: boolean
  emittedText: boolean
  reasoningField?: string
  httpStatus?: number
  failure?: 'authentication' | 'blocked' | 'unavailable' | 'rejected' | 'transport'
  error?: string
  latencyMs?: number
}

export type ReasoningFormatProbeResult = {
  format: string
  wireSummary: string
  accepted: boolean
  emittedReasoning: boolean
  emittedText: boolean
  reasoningField?: string
  httpStatus?: number
  failure?: 'authentication' | 'blocked' | 'unavailable' | 'rejected' | 'transport'
  error?: string
  latencyMs?: number
}

export type ReasoningLevelsProbeResponse = {
  mode: 'levels'
  protocol: WireProtocol
  model: string
  thinkingFormat?: string
  results: ReasoningLevelProbeResult[]
  supportedLevels: ReasoningProbeLevel[]
  reasoningObservedLevels: ReasoningProbeLevel[]
  canDisable: boolean
  recommendedEfforts?: Partial<Record<ReasoningProbeLevel, string | null>>
}

export type ReasoningFormatsProbeResponse = {
  mode: 'formats'
  protocol: 'openai-completions'
  model: string
  results: ReasoningFormatProbeResult[]
  recommendedFormat?: string
}

export type ApiKeyValidationResult = {
  protocol: WireProtocol
  model: string
  status: 'valid' | 'invalid' | 'blocked' | 'unavailable' | 'unknown'
  checkedBy: 'request'
  httpStatus?: number
  latencyMs?: number
  message: string
  credentialTarget: 'runtime' | 'draft'
  runtimeConfigured: boolean
  credentialSource?: string
  runtimeMatchesDraft?: boolean
  draft?: {
    status: ApiKeyValidationResult['status']
    httpStatus?: number
    message: string
  }
}

export type BatchApiKeyValidationResult = {
  provider: string
  displayName: string
  baseURL: string
  credentialRef: string
  protocol: ApiKeyValidationResult['protocol']
  model: string
  status: ApiKeyValidationResult['status'] | 'missing'
  checkedBy: 'request'
  httpStatus?: number
  message: string
  credentialSource?: string
}

export type OpenRouterFreeModel = {
  id: string
  name?: string
  contextWindow?: number
  maxTokens?: number
  input: Array<'text' | 'image'>
  reasoning?: boolean
  free: true
}

export type FreeModelRefreshSummary = {
  total: number
  available: number
  added: number
  removed: number
  checkedAt: string
  missing?: string[]
  unsupported?: string[]
  filteredStale?: number
  filteredNonReasoning?: number
}

export type OpenRouterFreeModelCatalog = {
  checkedAt: string
  models: OpenRouterFreeModel[]
}

export type ResolvedProviderModel = {
  id: string
  name?: string
  contextWindow?: number
  maxTokens?: number
  input?: Array<'text' | 'image'>
}

/** Reveal one stored credential through the plugin's direct-loopback-only route. */
export async function revealCredential(ref: string): Promise<string> {
  const response = await fetch(`${CONFIG_API_BASE}/credentials/reveal`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ref }),
  })
  let payload: ConfigApiSuccess<{ value: string }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ value: string }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok
      ? `Configuration API returned HTTP ${response.status}`
      : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value.value
}

/** Test live wire protocols (Responses, Chat Completions, Anthropic, Google GenAI) against one model. */
export async function probeProviderProtocols(input: {
  baseURL: string
  credentialRef: string
  model: string
  protocols?: readonly WireProtocol[]
  apiKey?: string
}): Promise<ProtocolProbeResult[]> {
  const response = await fetch(`${CONFIG_API_BASE}/protocols/probe`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  let payload: ConfigApiSuccess<{ results: ProtocolProbeResult[] }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ results: ProtocolProbeResult[] }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value.results
}

/** Classify every configured model across live wire protocols. */
export async function probeProviderModelProtocols(input: {
  baseURL: string
  credentialRef: string
  models: string[]
  protocols?: readonly WireProtocol[]
  apiKey?: string
}): Promise<ModelProtocolProbeResult[]> {
  const response = await fetch(`${CONFIG_API_BASE}/protocols/probe`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  let payload: ConfigApiSuccess<{ results: ModelProtocolProbeResult[] }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ results: ModelProtocolProbeResult[] }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value.results
}

/** Probe upstream reasoning levels (off/minimal/low/medium/high/xhigh/max) for one model. */
export async function probeModelReasoningLevels(input: {
  baseURL: string
  protocol: WireProtocol
  model: string
  credentialRef: string
  apiKey?: string
  thinkingFormat?: string
  levels?: readonly ReasoningProbeLevel[]
}): Promise<ReasoningLevelsProbeResponse> {
  const response = await fetch(`${CONFIG_API_BASE}/reasoning/probe`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...input, mode: 'levels' }),
  })
  let payload: ConfigApiSuccess<ReasoningLevelsProbeResponse> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<ReasoningLevelsProbeResponse> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

/** Auto-detect the upstream Chat Completions thinkingFormat dialect (openai/deepseek/openrouter/zai/qwen). */
export async function probeModelReasoningFormats(input: {
  baseURL: string
  model: string
  credentialRef: string
  apiKey?: string
  formats?: readonly string[]
}): Promise<ReasoningFormatsProbeResponse> {
  const response = await fetch(`${CONFIG_API_BASE}/reasoning/probe`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...input, protocol: 'openai-completions', mode: 'formats' }),
  })
  let payload: ConfigApiSuccess<ReasoningFormatsProbeResponse> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<ReasoningFormatsProbeResponse> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

/** Resolve configured model capacities and input modalities from the running DSH adapter. */
export async function resolveProviderModels(input: {
  provider: string
  models: string[]
}, signal?: AbortSignal): Promise<ResolvedProviderModel[]> {
  const response = await fetch(`${CONFIG_API_BASE}/models/resolve`, {
    signal,
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  let payload: ConfigApiSuccess<{ models: ResolvedProviderModel[] }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ models: ResolvedProviderModel[] }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value.models
}

/** Validate one provider credential without returning the credential to the browser. */
export async function validateProviderApiKey(input: {
  baseURL: string
  credentialRef: string
  protocol: ApiKeyValidationResult['protocol']
  model?: string
  apiKey?: string
}): Promise<ApiKeyValidationResult> {
  const response = await fetch(`${CONFIG_API_BASE}/credentials/validate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  let payload: ConfigApiSuccess<ApiKeyValidationResult> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<ApiKeyValidationResult> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

/** Validate all configured runtime credentials without returning any credential to the browser. */
export async function validateProviderApiKeys(input: {
  providers: Array<Pick<BatchApiKeyValidationResult, 'provider' | 'displayName' | 'baseURL' | 'credentialRef' | 'protocol' | 'model'>>
}): Promise<BatchApiKeyValidationResult[]> {
  const response = await fetch(`${CONFIG_API_BASE}/credentials/validate-batch`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  let payload: ConfigApiSuccess<{ results: BatchApiKeyValidationResult[] }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ results: BatchApiKeyValidationResult[] }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value.results
}

/** Read the live public OpenRouter catalog and return its DSH-compatible :free variants. */
export async function fetchOpenRouterFreeModels(): Promise<OpenRouterFreeModelCatalog> {
  const response = await fetch(`${CONFIG_API_BASE}/models/openrouter/free`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  let payload: ConfigApiSuccess<OpenRouterFreeModelCatalog> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<OpenRouterFreeModelCatalog> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

export type FreeSyncSummary = {
  provider: string
  lastSyncAt: string
  total: number
  added: number
  removed: number
}

/** Synchronize one provider's model list to the live OpenRouter :free catalog right now. */
export async function syncProviderFreeModels(provider: string, options: { manual?: boolean } = {}): Promise<FreeSyncSummary> {
  const response = await fetch('/model-palette/api/free-sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ provider, manual: options.manual === true }),
  })
  let payload: ConfigApiSuccess<FreeSyncSummary> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<FreeSyncSummary> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

export type FreeModelSnapshotEntry = {
  id: string
  name: string
  contextWindow: number
  maxOutput: number
  input: Array<'text' | 'image'>
  efforts: string[]
  canDisableReasoning: boolean
  channel: 'kilo' | 'opencode'
}

export type FreeModelSnapshot = {
  provider: string
  models: FreeModelSnapshotEntry[]
  verdicts: Record<string, { state: string; detail?: string; checkedAt: string }>
}

/** Read the live keyless free-lane runtime (models + availability verdicts). */
export async function fetchFreeModelSnapshot(signal?: AbortSignal): Promise<FreeModelSnapshot> {
  const response = await fetch('/model-palette/api/free-models/snapshot', { signal })
  let payload: ConfigApiSuccess<FreeModelSnapshot> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<FreeModelSnapshot> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

/** Delete confirmed-absent or confirmed-unsupported keyless models after the user agrees. */
export async function pruneFreeModelCatalog(ids: readonly string[]): Promise<{ pruned: string[]; total: number }> {
  const response = await fetch('/model-palette/api/free-models/prune', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ids: [...ids] }),
  })
  let payload: ConfigApiSuccess<{ pruned: string[]; total: number }> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<{ pruned: string[]; total: number }> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}

/** Re-read the keyless free-model catalogs (Kilo + OpenCode) behind the dsh-free-models provider. */
export async function refreshFreeModelCatalog(options: { force?: boolean; probe?: boolean } = {}): Promise<FreeModelRefreshSummary> {
  const response = await fetch('/model-palette/api/free-models/refresh', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ force: options.force === true, probe: options.probe === true }),
  })
  let payload: ConfigApiSuccess<FreeModelRefreshSummary> | ConfigApiFailure
  try {
    payload = await response.json() as ConfigApiSuccess<FreeModelRefreshSummary> | ConfigApiFailure
  } catch {
    throw new Error(`Configuration API returned HTTP ${response.status}`)
  }
  if (!response.ok || !payload.ok) {
    throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`)
  }
  return payload.value
}
