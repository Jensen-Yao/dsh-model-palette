const CONFIG_API_PATH = '/model-palette/api/config'
const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models'
const REQUEST_BODY_LIMIT = 65_536
const PROBE_MAX_OUTPUT_TOKENS = 16
const REASONING_PROBE_PROMPT = 'What is 17 * 23? Answer with just the number.'
const REASONING_PROBE_STREAM_LIMIT = 32_768
const REASONING_PROBE_CONCURRENCY = 3
const REASONING_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
const REASONING_FORMATS = ['openai', 'deepseek', 'openrouter', 'together', 'zai', 'qwen', 'qwen-chat-template', 'chat-template', 'string-thinking', 'ant-ling']
const REASONING_DETECT_FORMATS = ['openai', 'deepseek', 'openrouter', 'zai', 'qwen', 'qwen-chat-template']
const CATALOG_TIMEOUT_MS = 20_000
const BATCH_PROVIDER_LIMIT = 100
const PROTOCOL_MODEL_LIMIT = 100
const PROTOCOL_PROBE_CONCURRENCY = 4
const MODEL_RESOLVE_CONCURRENCY = 8
const DIAGNOSTIC_LENGTH_LIMIT = 240
const CLOUDFLARE_BLOCK_PATTERN = /(?:Attention Required!\s*\|\s*Cloudflare|cdn-cgi\/styles\/cf\.errors\.css|cf-error-details)/iu
const CREDENTIAL_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
const PROTOCOLS = ['openai-completions', 'openai-responses']
const API_KEY_PROTOCOLS = ['openai-completions', 'openai-responses', 'anthropic-messages', 'google-generative-ai']

/** Register the loopback-only credential reveal route used by the configuration panel. */
export function registerModelConfigApi(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: CONFIG_API_PATH,
    handler: createModelConfigApiHandler(ctx),
  }), 'dsh-model-palette: model configuration API')
}

/** Create the model-configuration HTTP handler. */
export function createModelConfigApiHandler(ctx) {
  return async (req, res) => {
    if (req.method !== 'POST') {
      writeJson(res, 405, { ok: false, error: { message: 'method not allowed' } })
      return
    }
    if (!isTrustedBrowserRequest(req)) {
      writeJson(res, 403, { ok: false, error: { message: 'cross-site request rejected' } })
      return
    }
    if (!String(req.headers['content-type'] ?? '').toLocaleLowerCase().startsWith('application/json')) {
      writeJson(res, 415, { ok: false, error: { message: 'application/json is required' } })
      return
    }
    let pathname
    try {
      pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname
    } catch {
      writeJson(res, 400, { ok: false, error: { message: 'invalid request path' } })
      return
    }
    if (pathname === `${CONFIG_API_PATH}/protocols/probe`) {
      await probeProtocols(ctx, req, res)
      return
    }
    if (pathname === `${CONFIG_API_PATH}/reasoning/probe`) {
      await probeReasoning(ctx, req, res)
      return
    }
    if (pathname === `${CONFIG_API_PATH}/credentials/validate`) {
      await validateApiKey(ctx, req, res)
      return
    }
    if (pathname === `${CONFIG_API_PATH}/credentials/validate-batch`) {
      await validateApiKeysBatch(ctx, req, res)
      return
    }
    if (pathname === `${CONFIG_API_PATH}/models/openrouter/free`) {
      await listOpenRouterFreeModels(res)
      return
    }
    if (pathname === `${CONFIG_API_PATH}/models/resolve`) {
      await resolveProviderModels(ctx, req, res)
      return
    }
    if (pathname !== `${CONFIG_API_PATH}/credentials/reveal`) {
      writeJson(res, 404, { ok: false, error: { message: 'unknown configuration action' } })
      return
    }
    if (!isDirectLoopbackRequest(req)) {
      writeJson(res, 403, { ok: false, error: { message: 'credential reveal is available only on direct localhost access' } })
      return
    }
    try {
      const body = await readJsonBody(req)
      const ref = requireCredentialRef(body?.ref)
      const resolved = await ctx.credentials.resolve(ref)
      if (resolved === undefined) {
        writeJson(res, 404, { ok: false, error: { message: `credential ${ref} is not configured` } })
        return
      }
      writeJson(res, 200, { ok: true, value: { value: resolved.value } })
    } catch (error) {
      writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
    }
  }
}

async function listOpenRouterFreeModels(res) {
  try {
    const response = await fetch(OPENROUTER_MODELS_URL, {
      headers: {
        'accept': 'application/json',
        'user-agent': 'DSH-Model-Palette/0.7',
      },
      signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(await responseMessage(response))
    const payload = await response.json()
    const models = parseOpenRouterFreeModels(payload)
    writeJson(res, 200, { ok: true, value: { checkedAt: new Date().toISOString(), models } })
  } catch (error) {
    writeJson(res, 502, { ok: false, error: { message: `OpenRouter model catalog failed: ${errorMessage(error)}` } })
  }
}

/** Convert the public OpenRouter catalog into DSH-compatible free text-model candidates. */
export function parseOpenRouterFreeModels(value) {
  if (value === null || typeof value !== 'object' || !Array.isArray(value.data)) {
    throw new Error('OpenRouter returned an invalid model catalog')
  }
  const models = []
  const seen = new Set()
  for (const entry of value.data) {
    if (entry === null || typeof entry !== 'object') continue
    const id = typeof entry.id === 'string' ? entry.id.trim() : ''
    if (!id.toLocaleLowerCase().endsWith(':free') || seen.has(id)) continue
    const architecture = entry.architecture !== null && typeof entry.architecture === 'object' ? entry.architecture : {}
    const output = stringArray(architecture.output_modalities)
    if (output.length > 0 && !output.includes('text')) continue
    const input = stringArray(architecture.input_modalities).filter(modality => modality === 'text' || modality === 'image')
    if (input.length === 0) continue
    const topProvider = entry.top_provider !== null && typeof entry.top_provider === 'object' ? entry.top_provider : {}
    const contextWindow = positiveInteger(entry.context_length)
    const maxTokens = positiveInteger(topProvider.max_completion_tokens)
    const supported = stringArray(entry.supported_parameters)
    models.push({
      id,
      ...(typeof entry.name === 'string' && entry.name.trim() !== '' ? { name: entry.name.trim() } : {}),
      ...(contextWindow === undefined ? {} : { contextWindow }),
      ...(maxTokens === undefined ? {} : { maxTokens }),
      input,
      ...(supported.includes('reasoning') ? { reasoning: true } : {}),
      free: true,
    })
    seen.add(id)
  }
  return models
}

function stringArray(value) {
  return Array.isArray(value) ? [...new Set(value.filter(entry => typeof entry === 'string'))] : []
}

function positiveInteger(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : undefined
}

async function probeProtocols(ctx, req, res) {
  try {
    const body = await readJsonBody(req)
    const baseURL = requireBaseURL(body?.baseURL)
    const models = body?.models === undefined ? undefined : requireProtocolModels(body.models)
    const model = models === undefined ? requireNonEmptyString(body?.model, 'model') : undefined
    const requestedProtocols = body?.protocols === undefined ? PROTOCOLS : requireProbeProtocols(body.protocols)
    const ref = requireCredentialRef(body?.credentialRef)
    const apiKey = optionalApiKey(body?.apiKey) ?? (await ctx.credentials.resolve(ref))?.value
    if (apiKey === undefined) throw new Error(`credential ${ref} is not configured`)
    if (models !== undefined) {
      const includeAnthropic = requestedProtocols.includes('anthropic-messages')
      const includeGoogle = requestedProtocols.includes('google-generative-ai')
      const results = []
      for (let offset = 0; offset < models.length; offset += PROTOCOL_PROBE_CONCURRENCY) {
        results.push(...await Promise.all(models.slice(offset, offset + PROTOCOL_PROBE_CONCURRENCY)
          .map(model => probeModelProtocols(baseURL, model, apiKey, includeAnthropic, includeGoogle))))
      }
      writeJson(res, 200, { ok: true, value: { results } })
      return
    }
    const results = await Promise.all(requestedProtocols.map(protocol => probeProtocol(baseURL, model, apiKey, protocol)))
    writeJson(res, 200, { ok: true, value: { results } })
  } catch (error) {
    writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
  }
}

async function probeModelProtocols(baseURL, model, apiKey, includeAnthropic = false, includeGoogle = false) {
  const [completions, responses, anthropic, google] = await Promise.all([
    probeProtocol(baseURL, model, apiKey, 'openai-completions'),
    probeProtocol(baseURL, model, apiKey, 'openai-responses'),
    includeAnthropic ? probeProtocol(baseURL, model, apiKey, 'anthropic-messages') : Promise.resolve(undefined),
    includeGoogle ? probeProtocol(baseURL, model, apiKey, 'google-generative-ai') : Promise.resolve(undefined),
  ])
  const classification = responses.available
    ? completions.available ? 'both' : 'responses-preferred'
    : completions.available
      ? 'completions-only'
      : anthropic?.available === true
        ? 'anthropic-only'
        : google?.available === true
          ? 'google-only'
          : 'unsupported'
  return {
    model,
    responses,
    completions,
    ...(anthropic === undefined ? {} : { anthropic }),
    ...(google === undefined ? {} : { google }),
    classification,
  }
}

async function resolveProviderModels(ctx, req, res) {
  try {
    const body = await readJsonBody(req)
    const provider = requireNonEmptyString(body?.provider, 'provider')
    const ids = requireProtocolModels(body?.models)
    const models = []
    for (let offset = 0; offset < ids.length; offset += MODEL_RESOLVE_CONCURRENCY) {
      models.push(...await Promise.all(ids.slice(offset, offset + MODEL_RESOLVE_CONCURRENCY).map(async (id) => {
        const resolved = await ctx.llm.resolveModelInfo(provider, id)
        const input = stringArray(resolved.inputModalities).filter(modality => modality === 'text' || modality === 'image')
        const contextWindow = positiveInteger(resolved.context?.contextWindow)
        const maxTokens = positiveInteger(resolved.defaultMaxTokens)
        return {
          id,
          ...(typeof resolved.name === 'string' && resolved.name.trim() !== '' ? { name: resolved.name.trim() } : {}),
          ...(contextWindow === undefined ? {} : { contextWindow }),
          ...(maxTokens === undefined ? {} : { maxTokens }),
          ...(input.length === 0 ? {} : { input }),
        }
      })))
    }
    writeJson(res, 200, { ok: true, value: { models } })
  } catch (error) {
    writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
  }
}

async function validateApiKey(ctx, req, res) {
  try {
    const body = await readJsonBody(req)
    const baseURL = requireBaseURL(body?.baseURL)
    const protocol = requireProtocol(body?.protocol)
    const model = requireNonEmptyString(body?.model, 'model')
    const ref = requireCredentialRef(body?.credentialRef)
    const draftApiKey = optionalApiKey(body?.apiKey)
    const resolved = await ctx.credentials.resolve(ref)
    const runtimeApiKey = optionalApiKey(resolved?.value)
    if (runtimeApiKey === undefined && draftApiKey === undefined) throw new Error(`credential ${ref} is not configured`)
    const result = await validateCredential(baseURL, protocol, model, runtimeApiKey, draftApiKey, resolved?.source)
    writeJson(res, 200, { ok: true, value: result })
  } catch (error) {
    writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
  }
}

async function validateApiKeysBatch(ctx, req, res) {
  try {
    const body = await readJsonBody(req)
    const providers = requireBatchProviders(body?.providers)
    const results = []
    for (const provider of providers) {
      let model = provider.model
      if (model === '') {
        try {
          model = (await ctx.llm.listModels(provider.provider))[0]?.id ?? ''
        } catch (error) {
          results.push({
            ...provider,
            status: 'unknown',
            checkedBy: 'request',
            message: `could not resolve a runtime model for provider ${provider.provider}: ${errorMessage(error)}`,
          })
          continue
        }
        if (model === '') {
          results.push({
            ...provider,
            status: 'unknown',
            checkedBy: 'request',
            message: `provider ${provider.provider} exposes no model for a live credential check`,
          })
          continue
        }
      }
      const resolved = await ctx.credentials.resolve(provider.credentialRef)
      const apiKey = optionalApiKey(resolved?.value)
      if (apiKey === undefined) {
        results.push({
          ...provider,
          status: 'missing',
          checkedBy: 'request',
          message: `credential ${provider.credentialRef} is not configured`,
        })
        continue
      }
      const result = await validateModelRequest(provider.baseURL, provider.protocol, model, apiKey)
      results.push({
        ...provider,
        model,
        ...result,
        ...(resolved?.source === undefined ? {} : { credentialSource: resolved.source }),
      })
    }
    writeJson(res, 200, { ok: true, value: { results } })
  } catch (error) {
    writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
  }
}

function anthropicMessagesPath(baseURL) {
  const normalized = baseURL.replace(/\/+$/u, '')
  return /\/v1$/iu.test(normalized) ? '/messages' : '/v1/messages'
}

function googleGenAiStreamPath(model) {
  const resource = /^(?:models|tunedModels)\//u.test(model) ? model : `models/${model}`
  const encoded = resource.split('/').map(segment => encodeURIComponent(segment)).join('/')
  return `/${encoded}:streamGenerateContent?alt=sse`
}

function protocolRequestSpec(baseURL, protocol, model) {
  if (protocol === 'openai-completions') {
    return {
      path: '/chat/completions',
      body: { model, messages: [{ role: 'user', content: 'Reply only with OK.' }], max_tokens: PROBE_MAX_OUTPUT_TOKENS, stream: true },
    }
  }
  if (protocol === 'openai-responses') {
    return {
      path: '/responses',
      body: { model, input: 'Reply only with OK.', max_output_tokens: PROBE_MAX_OUTPUT_TOKENS, stream: true },
    }
  }
  if (protocol === 'google-generative-ai') {
    return {
      path: googleGenAiStreamPath(model),
      body: {
        contents: [{ role: 'user', parts: [{ text: 'Reply only with OK.' }] }],
        generationConfig: { maxOutputTokens: PROBE_MAX_OUTPUT_TOKENS },
      },
    }
  }
  return {
    path: anthropicMessagesPath(baseURL),
    body: { model, max_tokens: PROBE_MAX_OUTPUT_TOKENS, messages: [{ role: 'user', content: 'Reply only with OK.' }], stream: true },
  }
}

async function probeProtocol(baseURL, model, apiKey, protocol) {
  const { path, body } = protocolRequestSpec(baseURL, protocol, model)
  const started = Date.now()
  try {
    const response = await fetch(`${baseURL.replace(/\/+$/u, '')}${path}`, {
      method: 'POST',
      headers: headersForProtocol(apiKey, protocol, true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
    const latencyMs = Math.max(0, Date.now() - started)
    if (response.ok) {
      void response.body?.cancel?.()
      return { protocol, available: true, latencyMs }
    }
    const error = await responseMessage(response, apiKey)
    return {
      protocol,
      available: false,
      httpStatus: response.status,
      failure: classifyProtocolFailure(response.status, error),
      error,
      latencyMs,
    }
  } catch (error) {
    return { protocol, available: false, failure: 'transport', error: errorMessage(error, apiKey), latencyMs: Math.max(0, Date.now() - started) }
  }
}

async function probeReasoning(ctx, req, res) {
  try {
    const body = await readJsonBody(req)
    const baseURL = requireBaseURL(body?.baseURL)
    const protocol = requireProtocol(body?.protocol)
    const model = requireNonEmptyString(body?.model, 'model')
    const ref = requireCredentialRef(body?.credentialRef)
    const apiKey = optionalApiKey(body?.apiKey) ?? (await ctx.credentials.resolve(ref))?.value
    if (apiKey === undefined) throw new Error(`credential ${ref} is not configured`)
    const mode = body?.mode === 'formats' ? 'formats' : 'levels'
    if (mode === 'formats') {
      if (protocol !== 'openai-completions') {
        throw new Error('thinking format detection is only applicable to openai-completions')
      }
      const formats = body?.formats === undefined ? REASONING_DETECT_FORMATS : requireReasoningFormats(body.formats)
      const results = []
      for (let offset = 0; offset < formats.length; offset += REASONING_PROBE_CONCURRENCY) {
        results.push(...await Promise.all(formats.slice(offset, offset + REASONING_PROBE_CONCURRENCY)
          .map(format => probeSingleReasoningFormat(baseURL, model, apiKey, format))))
      }
      const bestWithReasoning = results.find(item => item.accepted && item.emittedReasoning)
      const bestAccepted = results.find(item => item.accepted)
      writeJson(res, 200, {
        ok: true,
        value: {
          mode: 'formats',
          protocol,
          model,
          results,
          ...(bestWithReasoning !== undefined
            ? { recommendedFormat: bestWithReasoning.format }
            : bestAccepted !== undefined ? { recommendedFormat: bestAccepted.format } : {}),
        },
      })
      return
    }
    const thinkingFormat = body?.thinkingFormat === undefined || body.thinkingFormat === ''
      ? 'openai'
      : requireReasoningFormat(body.thinkingFormat)
    const levels = body?.levels === undefined ? REASONING_LEVELS : requireReasoningLevels(body.levels)
    const results = []
    for (let offset = 0; offset < levels.length; offset += REASONING_PROBE_CONCURRENCY) {
      results.push(...await Promise.all(levels.slice(offset, offset + REASONING_PROBE_CONCURRENCY)
        .map(level => probeSingleReasoningLevel(baseURL, protocol, model, apiKey, level, thinkingFormat))))
    }
    const supportedLevels = results.filter(item => item.accepted && item.level !== 'off').map(item => item.level)
    const reasoningObservedLevels = results.filter(item => item.accepted && item.level !== 'off' && item.emittedReasoning).map(item => item.level)
    const offResult = results.find(item => item.level === 'off')
    const canDisable = offResult?.accepted === true
    const recommendedEfforts = buildRecommendedEfforts(protocol, thinkingFormat, supportedLevels, canDisable)
    writeJson(res, 200, {
      ok: true,
      value: {
        mode: 'levels',
        protocol,
        model,
        ...(protocol === 'openai-completions' ? { thinkingFormat } : {}),
        results,
        supportedLevels,
        reasoningObservedLevels,
        canDisable,
        ...(recommendedEfforts === undefined ? {} : { recommendedEfforts }),
      },
    })
  } catch (error) {
    writeJson(res, 400, { ok: false, error: { message: errorMessage(error) } })
  }
}

function buildRecommendedEfforts(protocol, thinkingFormat, supportedLevels, canDisable) {
  if (supportedLevels.length === 0) return undefined
  const efforts = {}
  if (canDisable) {
    efforts.off = protocol === 'openai-completions' && (thinkingFormat === 'openai' || thinkingFormat === 'openrouter' || thinkingFormat === 'string-thinking')
      ? 'none'
      : null
  }
  for (const level of supportedLevels) efforts[level] = level
  return efforts
}

function googleBudgetForLevel(level) {
  switch (level) {
    case 'minimal': return 512
    case 'low': return 1024
    case 'medium': return 2048
    case 'high': return 4096
    case 'xhigh': return 8192
    case 'max': return 16384
    default: return 1024
  }
}

function anthropicBudgetForLevel(level) {
  switch (level) {
    case 'minimal': return 1024
    case 'low': return 1024
    case 'medium': return 2048
    case 'high': return 4096
    case 'xhigh': return 6144
    case 'max': return 8192
    default: return 1024
  }
}

/** Build one live reasoning probe request aligned with pi-ai 1.10 wire conventions. */
export function reasoningRequestSpec(baseURL, protocol, model, level, thinkingFormat = 'openai') {
  const isOff = level === 'off'
  if (protocol === 'openai-completions') {
    const body = {
      model,
      messages: [{ role: 'user', content: REASONING_PROBE_PROMPT }],
      max_tokens: isOff ? 32 : 256,
      stream: true,
    }
    let wireSummary = ''
    if (thinkingFormat === 'deepseek' || thinkingFormat === 'ant-ling') {
      if (isOff) {
        body.thinking = { type: 'disabled' }
        wireSummary = 'thinking.type=disabled'
      } else {
        body.thinking = { type: 'enabled' }
        body.reasoning_effort = level
        wireSummary = `thinking.type=enabled, reasoning_effort=${level}`
      }
    } else if (thinkingFormat === 'zai') {
      if (isOff) {
        body.thinking = { type: 'disabled' }
        wireSummary = 'thinking.type=disabled'
      } else {
        body.thinking = { type: 'enabled', clear_thinking: false }
        body.reasoning_effort = level
        wireSummary = `thinking=enabled+keep, reasoning_effort=${level}`
      }
    } else if (thinkingFormat === 'openrouter') {
      body.reasoning = { effort: isOff ? 'none' : level }
      wireSummary = `reasoning.effort=${isOff ? 'none' : level}`
    } else if (thinkingFormat === 'qwen') {
      body.enable_thinking = !isOff
      if (!isOff) body.reasoning_effort = level
      wireSummary = isOff ? 'enable_thinking=false' : `enable_thinking=true, reasoning_effort=${level}`
    } else if (thinkingFormat === 'qwen-chat-template' || thinkingFormat === 'chat-template') {
      body.chat_template_kwargs = { enable_thinking: !isOff }
      wireSummary = `chat_template_kwargs.enable_thinking=${String(!isOff)}`
    } else if (thinkingFormat === 'together') {
      body.reasoning = { enabled: !isOff }
      if (!isOff) body.reasoning_effort = level
      wireSummary = isOff ? 'reasoning.enabled=false' : `reasoning.enabled=true, reasoning_effort=${level}`
    } else if (thinkingFormat === 'string-thinking') {
      body.thinking = isOff ? 'none' : level
      wireSummary = `thinking=${isOff ? 'none' : level}`
    } else {
      body.reasoning_effort = isOff ? 'none' : level
      wireSummary = `reasoning_effort=${isOff ? 'none' : level}`
    }
    return { path: '/chat/completions', body, wireSummary }
  }
  if (protocol === 'openai-responses') {
    const effort = isOff ? 'none' : level
    return {
      path: '/responses',
      body: {
        model,
        input: REASONING_PROBE_PROMPT,
        max_output_tokens: isOff ? 32 : 256,
        reasoning: isOff ? { effort: 'none' } : { effort, summary: 'auto' },
        stream: true,
      },
      wireSummary: `reasoning.effort=${effort}`,
    }
  }
  if (protocol === 'google-generative-ai') {
    const isGemini3 = /gemini-3/iu.test(model)
    const thinkingConfig = isOff
      ? { thinkingBudget: 0 }
      : isGemini3
        ? { includeThoughts: true, thinkingLevel: level.toUpperCase() }
        : { includeThoughts: true, thinkingBudget: googleBudgetForLevel(level) }
    const wireSummary = isOff
      ? 'thinkingBudget=0'
      : isGemini3 ? `thinkingLevel=${level.toUpperCase()}` : `thinkingBudget=${googleBudgetForLevel(level)}`
    return {
      path: googleGenAiStreamPath(model),
      body: {
        contents: [{ role: 'user', parts: [{ text: REASONING_PROBE_PROMPT }] }],
        generationConfig: {
          maxOutputTokens: isOff ? 32 : 256,
          thinkingConfig,
        },
      },
      wireSummary,
    }
  }
  // anthropic-messages
  if (isOff) {
    return {
      path: anthropicMessagesPath(baseURL),
      body: {
        model,
        max_tokens: 32,
        messages: [{ role: 'user', content: REASONING_PROBE_PROMPT }],
        stream: true,
      },
      wireSummary: 'no thinking block',
    }
  }
  const budget = anthropicBudgetForLevel(level)
  return {
    path: anthropicMessagesPath(baseURL),
    body: {
      model,
      max_tokens: budget + 256,
      thinking: { type: 'enabled', budget_tokens: budget },
      output_config: { effort: level },
      messages: [{ role: 'user', content: REASONING_PROBE_PROMPT }],
      stream: true,
    },
    wireSummary: `thinking.budget=${budget}, output_config.effort=${level}`,
  }
}

async function probeSingleReasoningLevel(baseURL, protocol, model, apiKey, level, thinkingFormat) {
  const { path, body, wireSummary } = reasoningRequestSpec(baseURL, protocol, model, level, thinkingFormat)
  const outcome = await executeReasoningRequest(baseURL, path, protocol, apiKey, body)
  return { level, wireSummary, ...outcome }
}

async function probeSingleReasoningFormat(baseURL, model, apiKey, format) {
  const { path, body, wireSummary } = reasoningRequestSpec(baseURL, 'openai-completions', model, 'high', format)
  const outcome = await executeReasoningRequest(baseURL, path, 'openai-completions', apiKey, body)
  return { format, wireSummary, ...outcome }
}

async function executeReasoningRequest(baseURL, path, protocol, apiKey, body) {
  const started = Date.now()
  try {
    const response = await fetch(`${baseURL.replace(/\/+$/u, '')}${path}`, {
      method: 'POST',
      headers: headersForProtocol(apiKey, protocol, true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
    const latencyMs = Math.max(0, Date.now() - started)
    if (!response.ok) {
      const error = await responseMessage(response, apiKey)
      return {
        accepted: false,
        emittedReasoning: false,
        emittedText: false,
        httpStatus: response.status,
        failure: classifyProtocolFailure(response.status, error),
        error,
        latencyMs,
      }
    }
    const inspected = await inspectReasoningStream(response, protocol)
    return {
      accepted: true,
      emittedReasoning: inspected.emittedReasoning,
      emittedText: inspected.emittedText,
      ...(inspected.reasoningField === undefined ? {} : { reasoningField: inspected.reasoningField }),
      httpStatus: response.status,
      latencyMs,
    }
  } catch (error) {
    return {
      accepted: false,
      emittedReasoning: false,
      emittedText: false,
      failure: 'transport',
      error: errorMessage(error, apiKey),
      latencyMs: Math.max(0, Date.now() - started),
    }
  }
}

/** Inspect bounded SSE or JSON response body to detect emitted reasoning/thinking tokens. */
async function inspectReasoningStream(response, protocol) {
  const state = { emittedReasoning: false, emittedText: false, reasoningField: undefined }
  if (!response.body || typeof response.body.getReader !== 'function') {
    try {
      const text = await response.text()
      inspectReasoningText(text, protocol, state)
    } catch { /* ignore read error after 200 */ }
    return state
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let bytesRead = 0
  try {
    while (bytesRead < REASONING_PROBE_STREAM_LIMIT) {
      const { value, done } = await reader.read()
      if (done) break
      bytesRead += value.byteLength
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split(/\r?\n/u)
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        inspectReasoningLine(line, protocol, state)
      }
      if (state.emittedReasoning && state.emittedText) break
    }
    if (buffer.trim() !== '') inspectReasoningText(buffer, protocol, state)
  } catch {
    // Stream aborted or ended after partial chunks; keep observed flags.
  } finally {
    void reader.cancel().catch(() => {})
  }
  return state
}

function inspectReasoningText(text, protocol, state) {
  const trimmed = text.trim()
  if (trimmed === '') return
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      inspectReasoningPayload(JSON.parse(trimmed), protocol, state)
      return
    } catch { /* fall through to line parsing */ }
  }
  for (const line of trimmed.split(/\r?\n/u)) inspectReasoningLine(line, protocol, state)
}

function inspectReasoningLine(line, protocol, state) {
  const trimmed = line.trim()
  if (trimmed === '' || trimmed.startsWith(':')) return
  const payload = trimmed.startsWith('data:') ? trimmed.slice(5).trim() : trimmed
  if (payload === '' || payload === '[DONE]' || !payload.startsWith('{') && !payload.startsWith('[')) return
  try {
    inspectReasoningPayload(JSON.parse(payload), protocol, state)
  } catch { /* incomplete JSON fragment */ }
}

function inspectReasoningPayload(data, protocol, state) {
  if (data === null || typeof data !== 'object') return
  if (Array.isArray(data)) {
    for (const item of data) inspectReasoningPayload(item, protocol, state)
    return
  }
  if (protocol === 'openai-completions') {
    const choices = Array.isArray(data.choices) ? data.choices : []
    for (const choice of choices) {
      if (choice === null || typeof choice !== 'object') continue
      for (const container of [choice.delta, choice.message]) {
        if (container === null || typeof container !== 'object') continue
        for (const field of ['reasoning_content', 'reasoning', 'reasoning_text', 'thinking']) {
          if (typeof container[field] === 'string' && container[field].trim() !== '') {
            state.emittedReasoning = true
            state.reasoningField ??= field
          }
        }
        if (typeof container.content === 'string' && container.content !== '') {
          if (/<think>|<thought>/iu.test(container.content)) {
            state.emittedReasoning = true
            state.reasoningField ??= '<think>'
          } else if (container.content.trim() !== '') {
            state.emittedText = true
          }
        }
      }
    }
    if (typeof data.usage?.completion_tokens_details?.reasoning_tokens === 'number' && data.usage.completion_tokens_details.reasoning_tokens > 0) {
      state.emittedReasoning = true
      state.reasoningField ??= 'reasoning_tokens'
    }
    return
  }
  if (protocol === 'openai-responses') {
    const type = typeof data.type === 'string' ? data.type : ''
    if (type === 'response.reasoning_summary_text.delta' || type === 'response.reasoning_text.delta' || type === 'response.reasoning_summary_part.added') {
      state.emittedReasoning = true
      state.reasoningField ??= 'reasoning_summary'
    }
    if (data.item?.type === 'reasoning') {
      state.emittedReasoning = true
      state.reasoningField ??= 'reasoning'
    }
    if (type === 'response.output_text.delta' && typeof data.delta === 'string' && data.delta.trim() !== '') {
      state.emittedText = true
    }
    const output = Array.isArray(data.output) ? data.output : Array.isArray(data.response?.output) ? data.response.output : []
    for (const item of output) {
      if (item?.type === 'reasoning') { state.emittedReasoning = true; state.reasoningField ??= 'reasoning' }
      if (item?.type === 'message') state.emittedText = true
    }
    const reasoningTokens = data.usage?.output_tokens_details?.reasoning_tokens ?? data.response?.usage?.output_tokens_details?.reasoning_tokens
    if (typeof reasoningTokens === 'number' && reasoningTokens > 0) {
      state.emittedReasoning = true
      state.reasoningField ??= 'reasoning_tokens'
    }
    return
  }
  if (protocol === 'anthropic-messages') {
    if (data.content_block?.type === 'thinking' || data.delta?.type === 'thinking_delta' || (typeof data.delta?.thinking === 'string' && data.delta.thinking !== '')) {
      state.emittedReasoning = true
      state.reasoningField ??= 'thinking'
    }
    if (data.delta?.type === 'text_delta' && typeof data.delta.text === 'string' && data.delta.text.trim() !== '') {
      state.emittedText = true
    }
    if (Array.isArray(data.content)) {
      for (const block of data.content) {
        if (block?.type === 'thinking') { state.emittedReasoning = true; state.reasoningField ??= 'thinking' }
        if (block?.type === 'text' && typeof block.text === 'string' && block.text.trim() !== '') state.emittedText = true
      }
    }
    return
  }
  if (protocol === 'google-generative-ai') {
    const candidates = Array.isArray(data.candidates) ? data.candidates : []
    for (const candidate of candidates) {
      const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : []
      for (const part of parts) {
        if (part?.thought === true) {
          state.emittedReasoning = true
          state.reasoningField ??= 'thought'
        } else if (typeof part?.text === 'string' && part.text.trim() !== '') {
          state.emittedText = true
        }
      }
    }
    if (typeof data.usageMetadata?.thoughtsTokenCount === 'number' && data.usageMetadata.thoughtsTokenCount > 0) {
      state.emittedReasoning = true
      state.reasoningField ??= 'thoughtsTokenCount'
    }
  }
}

async function validateCredential(baseURL, protocol, model, runtimeApiKey, draftApiKey, credentialSource) {
  if (runtimeApiKey === undefined) {
    const draftResult = await validateModelRequest(baseURL, protocol, model, draftApiKey)
    return { ...draftResult, credentialTarget: 'draft', runtimeConfigured: false }
  }
  const runtimeResult = await validateModelRequest(baseURL, protocol, model, runtimeApiKey)
  if (draftApiKey === undefined || draftApiKey === runtimeApiKey) {
    return {
      ...runtimeResult,
      credentialTarget: 'runtime',
      runtimeConfigured: true,
      ...(credentialSource === undefined ? {} : { credentialSource }),
      ...(draftApiKey === undefined ? {} : { runtimeMatchesDraft: true }),
    }
  }
  const draftResult = await validateModelRequest(baseURL, protocol, model, draftApiKey)
  return {
    ...runtimeResult,
    credentialTarget: 'runtime',
    runtimeConfigured: true,
    ...(credentialSource === undefined ? {} : { credentialSource }),
    runtimeMatchesDraft: false,
    draft: validationAttempt(draftResult),
  }
}

async function validateModelRequest(baseURL, protocol, model, apiKey) {
  const { path, body } = protocolRequestSpec(baseURL, protocol, model)
  const started = Date.now()
  try {
    const response = await fetch(`${baseURL.replace(/\/+$/u, '')}${path}`, {
      method: 'POST',
      headers: headersForProtocol(apiKey, protocol, true),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
    const latencyMs = Math.max(0, Date.now() - started)
    if (response.ok) void response.body?.cancel?.()
    const message = response.ok
      ? `HTTP ${response.status}: minimal model request succeeded`
      : await responseMessage(response, apiKey)
    const status = response.ok ? 'valid' : classifyApiKeyStatus(response.status, message)
    return { ...validationResult(protocol, model, status, 'request', response.status, message), latencyMs }
  } catch (error) {
    return { protocol, model, status: 'unknown', checkedBy: 'request', message: errorMessage(error, apiKey), latencyMs: Math.max(0, Date.now() - started) }
  }
}

function headersForProtocol(apiKey, protocol, includeContentType = false) {
  const headers = protocol === 'anthropic-messages'
    ? { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', accept: 'application/json' }
    : protocol === 'google-generative-ai'
      ? { 'x-goog-api-key': apiKey, accept: 'application/json' }
      : { authorization: `Bearer ${apiKey}`, accept: 'application/json' }
  if (includeContentType) headers['content-type'] = 'application/json'
  return headers
}

function classifyApiKeyStatus(status, message) {
  if (status === 401) return 'invalid'
  if (status === 403) return 'blocked'
  if (isAuthenticationFailure(message)) return 'invalid'
  if (status === 402 || status === 408 || status === 429) return 'unavailable'
  return 'unknown'
}

function classifyProtocolFailure(status, message) {
  if (status === 401 || isAuthenticationFailure(message)) return 'authentication'
  if (status === 403) return 'blocked'
  if (status === 408 || status === 429 || status >= 500) return 'unavailable'
  return 'rejected'
}

function isAuthenticationFailure(message) {
  return /API_KEY_INVALID|(?:api[\s_-]*key|token|credential).*(?:invalid|not\s+valid|incorrect|unauthori[sz]ed|expired|revoked)|(?:invalid|not\s+valid|incorrect|unauthori[sz]ed|expired|revoked).*(?:api[\s_-]*key|token|credential)|(?:missing|absent).*(?:authentication|authorization)|(?:authentication|authorization).*(?:missing|absent)/iu.test(message)
}

function validationResult(protocol, model, status, checkedBy, httpStatus, message) {
  return { protocol, model, status, checkedBy, httpStatus, message }
}

function validationAttempt(result) {
  return {
    status: result.status,
    ...(result.httpStatus === undefined ? {} : { httpStatus: result.httpStatus }),
    message: result.message,
  }
}

async function responseMessage(response, secret = '') {
  const text = redactDiagnostic(await response.text(), secret)
  const detail = boundedDiagnostic(responseDetail(text))
  return detail === '' ? `HTTP ${response.status}` : `HTTP ${response.status}: ${detail}`
}

function responseDetail(text) {
  if (CLOUDFLARE_BLOCK_PATTERN.test(text)) {
    return 'Cloudflare blocked the provider request before it reached the API; this does not prove the API key is invalid'
  }
  let value = text
  for (let attempt = 0; attempt < 2 && typeof value === 'string'; attempt += 1) {
    try {
      value = JSON.parse(value)
    } catch {
      return value
    }
  }
  const record = Array.isArray(value) && value.length > 0 ? value[0] : value
  if (record !== null && typeof record === 'object') {
    if (record.error !== null && typeof record.error === 'object' && typeof record.error.message === 'string') return record.error.message
    if (typeof record.error === 'string') return record.error
    if (typeof record.message === 'string') return record.message
  }
  return typeof value === 'string' ? value : text
}

function boundedDiagnostic(value) {
  const normalized = value.replace(/\s+/gu, ' ').trim()
  return normalized.length <= DIAGNOSTIC_LENGTH_LIMIT
    ? normalized
    : `${normalized.slice(0, DIAGNOSTIC_LENGTH_LIMIT - 1)}…`
}

function isTrustedBrowserRequest(req) {
  const site = req.headers['sec-fetch-site']
  return site === undefined || site === 'same-origin' || site === 'same-site' || site === 'none'
}

function isDirectLoopbackRequest(req) {
  if (hasHeader(req, 'forwarded') || hasHeader(req, 'x-forwarded-for') || hasHeader(req, 'cf-connecting-ip')) return false
  const remote = String(req.socket?.remoteAddress ?? '').replace(/^::ffff:/u, '').toLocaleLowerCase()
  if (!isLoopbackHost(remote)) return false
  const host = hostnameOf(req.headers.host)
  if (host === undefined || !isLoopbackHost(host)) return false
  const origin = req.headers.origin
  if (origin !== undefined) {
    const originHost = hostnameOf(origin, true)
    if (originHost === undefined || !isLoopbackHost(originHost)) return false
  }
  const referer = req.headers.referer
  if (origin === undefined && referer !== undefined) {
    const refererHost = hostnameOf(referer, true)
    if (refererHost === undefined || !isLoopbackHost(refererHost)) return false
  }
  return true
}

function hasHeader(req, name) {
  const value = req.headers[name]
  return value !== undefined && String(value).trim() !== ''
}

function hostnameOf(value, absolute = false) {
  if (value === undefined) return undefined
  try {
    return new URL(absolute ? String(value) : `http://${String(value)}`).hostname.toLocaleLowerCase()
  } catch {
    return undefined
  }
}

function isLoopbackHost(value) {
  if (value === 'localhost' || value === '::1' || value === '[::1]') return true
  const match = /^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/u.exec(value)
  return match !== null && match.slice(1).every(part => Number(part) <= 255)
}

async function readJsonBody(req) {
  let text = ''
  for await (const chunk of req) {
    text += chunk
    if (Buffer.byteLength(text) > REQUEST_BODY_LIMIT) throw new Error('request body is too large')
  }
  if (text.trim() === '') return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('request body must be valid JSON')
  }
}

function requireCredentialRef(value) {
  if (typeof value !== 'string' || !CREDENTIAL_PATTERN.test(value)) {
    throw new Error(`credential ref must match ${String(CREDENTIAL_PATTERN)}`)
  }
  return value
}

function requireBaseURL(value) {
  const baseURL = requireNonEmptyString(value, 'baseURL')
  try {
    const parsed = new URL(baseURL)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('baseURL must use http or https')
    return baseURL
  } catch (error) {
    throw new Error(error instanceof Error && error.message === 'baseURL must use http or https'
      ? error.message
      : 'baseURL must be a valid URL')
  }
}

function requireProtocol(value) {
  if (typeof value !== 'string' || !API_KEY_PROTOCOLS.includes(value)) throw new Error('protocol is invalid')
  return value
}

function requireProbeProtocols(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > API_KEY_PROTOCOLS.length) {
    throw new Error('protocols must list one to four supported protocols')
  }
  const unique = [...new Set(value.map(requireProtocol))]
  return unique
}

function requireReasoningFormat(value) {
  if (typeof value !== 'string' || !REASONING_FORMATS.includes(value)) {
    throw new Error('thinkingFormat is invalid')
  }
  return value
}

function requireReasoningFormats(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > REASONING_FORMATS.length) {
    throw new Error('formats must list one or more supported thinking formats')
  }
  return [...new Set(value.map(requireReasoningFormat))]
}

function requireReasoningLevels(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > REASONING_LEVELS.length) {
    throw new Error('levels must list one to seven reasoning levels')
  }
  return [...new Set(value.map(level => {
    if (typeof level !== 'string' || !REASONING_LEVELS.includes(level)) throw new Error('reasoning level is invalid')
    return level
  }))]
}

function requireBatchProviders(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > BATCH_PROVIDER_LIMIT) {
    throw new Error(`providers must contain from 1 to ${BATCH_PROVIDER_LIMIT} entries`)
  }
  return value.map((entry, index) => {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) throw new Error(`providers[${index}] is invalid`)
    const provider = requireNonEmptyString(entry.provider, `providers[${index}].provider`)
    if (!/^[a-z0-9][a-z0-9-]*$/u.test(provider)) throw new Error(`providers[${index}].provider is invalid`)
    const displayName = optionalDisplayName(entry.displayName) ?? provider
    return {
      provider,
      displayName,
      baseURL: requireBaseURL(entry.baseURL),
      credentialRef: requireCredentialRef(entry.credentialRef),
      protocol: requireProtocol(entry.protocol),
      model: optionalNonEmptyString(entry.model, `providers[${index}].model`) ?? '',
    }
  })
}

function requireProtocolModels(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > PROTOCOL_MODEL_LIMIT) {
    throw new Error(`models must contain from 1 to ${PROTOCOL_MODEL_LIMIT} entries`)
  }
  const models = value.map((model, index) => requireNonEmptyString(model, `models[${index}]`))
  if (new Set(models).size !== models.length) throw new Error('models must not contain duplicates')
  return models
}

function optionalDisplayName(value) {
  if (value === undefined || value === '') return undefined
  if (typeof value !== 'string' || value.trim().length > 120) throw new Error('displayName is invalid')
  return value.trim()
}

function optionalNonEmptyString(value, label) {
  if (value === undefined || value === '') return undefined
  return requireNonEmptyString(value, label)
}

function requireNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${label} is required`)
  return value.trim()
}

function optionalApiKey(value) {
  if (value === undefined || value === '') return undefined
  if (typeof value !== 'string' || /[\s\x00-\x1F\x7F]/u.test(value)) throw new Error('apiKey is invalid')
  return value
}

function writeJson(res, status, value) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(JSON.stringify(value))
}

function errorMessage(error, secret = '') {
  return redactDiagnostic(error instanceof Error ? error.message : String(error), secret)
}

function redactDiagnostic(value, secret) {
  return secret === '' ? value : value.split(secret).join('[redacted]')
}
