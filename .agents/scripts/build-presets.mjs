// Rebuild assets/model-presets.json from live sources ranked by authority:
//   1. hand-verified vendor rows  (.agents/scripts/model-vendors.mjs, official docs)
//   2. the pi-ai catalog DSH ships (first-party provider rows only)
//   3. models.dev                 (first-party provider rows only)
//   4. the OpenRouter catalog     (limits, and the effort list its gateway accepts)
// A relay's own capped numbers never win over the vendor's, which is what let
// the old registry claim 1M context for a 200K model.
//   node .agents/scripts/build-presets.mjs [--pi-ai <pi-ai dist dir>] [--out <file>] [--cache <dir>]
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { LEVELS, PROVIDER_VENDOR, VENDORS, displayNameOf, effortsFor, matchVendor } from './model-vendors.mjs'

const PI_AI_VERSION = '1.10.0'
const MODELS_DEV_URL = 'https://models.dev/api.json'
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/models'
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : fallback
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const outFile = path.resolve(root, option('--out', 'assets/model-presets.json'))
const cacheDir = path.resolve(root, option('--cache', 'output/presets-cache'))
const today = new Date().toISOString().slice(0, 10)

/** models.dev providers that publish their own models; a reseller's plan does not count. */
const DEV_FIRST_PARTY = /^(deepseek|zai|zhipuai|moonshotai|moonshotai-cn|minimax|minimax-cn|xiaomi|alibaba|alibaba-cn|aliyun|dashscope|bailing|volcengine|bytedance|openai|anthropic|google|google-vertex|xai|stepfun|stepfun-ai|sensenova|agnes|mistral|cohere|perplexity|meta|nvidia|tencent|hunyuan|inclusionai|longcat)$|^(volcengine|alibaba|xiaomi|kimi|moonshot|zai|minimax|deepseek)[a-z-]*-(coding|token)-plan/u
/** compat switches the plugin keeps for OpenAI-chat-completions routes (omit supportsStrictMode so relays are not forced into strict tool schemas). */
const COMPLETIONS_COMPAT = ['supportsStore', 'supportsDeveloperRole', 'supportsReasoningEffort', 'supportsUsageInStreaming', 'supportsFinishReason', 'maxTokensField', 'requiresToolResultName', 'requiresAssistantAfterToolResult', 'requiresNonNullAssistantContent', 'requiresToolsWithToolHistory', 'requiresThinkingAsText', 'requiresReasoningContentOnAssistantMessages', 'thinkingFormat', 'chatTemplateKwargs', 'cacheControlFormat', 'promptCacheKeyMode', 'supportsLongCacheRetention']
/** OpenRouter's effort vocabulary, for models that take "all gateway values". */
const GATEWAY_LEVELS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max']

/** Lower-case key of a model id; an OpenRouter variant suffix (`:free`, `:batch`, `:tee`) names the same model. */
const normalize = value => String(value).trim().toLocaleLowerCase().replace(/[._\s]+/gu, '-').replace(/-+/gu, '-').replace(/~$/u, '').replace(/:[a-z]+$/u, '')
const positive = value => Number.isSafeInteger(value) && value > 0 ? value : undefined
const tail = id => normalize(id.split('/').at(-1) ?? id)
const modalities = list => {
  const seen = new Set((list ?? ['text']).filter(modality => modality === 'text' || modality === 'image'))
  return ['text', 'image'].filter(modality => seen.has(modality))
}
const openRouterVariantRank = id => (!id.includes(':') ? 1.3 : id.endsWith(':free') ? 1.2 : 1.1)

async function fetchJson(url, file) {
  mkdirSync(cacheDir, { recursive: true })
  const cached = path.join(cacheDir, file)
  try {
    const response = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(120_000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const text = await response.text()
    const parsed = JSON.parse(text)
    writeFileSync(cached, text)
    return parsed
  } catch (error) {
    if (!existsSync(cached)) throw error
    console.warn(`${url} unavailable (${error.message}); using the cached ${file}`)
    return JSON.parse(readFileSync(cached, 'utf8'))
  }
}

/** The pi-ai catalog: an installed dist dir when given, else the npm tarball. */
async function loadPiAi() {
  let dist = option('--pi-ai', process.env.PI_AI_DIST)
  if (dist === undefined || !existsSync(path.join(dist, 'models.generated.js'))) {
    dist = path.join(cacheDir, `pi-ai-${PI_AI_VERSION}`, 'package', 'dist')
    if (!existsSync(path.join(dist, 'models.generated.js'))) {
      mkdirSync(cacheDir, { recursive: true })
      const tgz = path.join(cacheDir, `pi-ai-${PI_AI_VERSION}.tgz`)
      if (!existsSync(tgz)) {
        const response = await fetch(`https://registry.npmjs.org/@earendil-works/pi-ai/-/pi-ai-${PI_AI_VERSION}.tgz`, { signal: AbortSignal.timeout(180_000) })
        if (!response.ok) throw new Error(`pi-ai tarball HTTP ${response.status}`)
        writeFileSync(tgz, Buffer.from(await response.arrayBuffer()))
      }
      execFileSync('tar', ['-xzf', tgz, '-C', path.dirname(path.dirname(dist))], { stdio: 'ignore' })
    }
    console.log(`pi-ai ${PI_AI_VERSION} catalog: npm tarball`)
  } else console.log(`pi-ai catalog: ${dist}`)
  const generated = await import(`${pathToFileURL(path.join(dist, 'models.generated.js')).href}?v=${Date.now()}`)
  return generated.MODELS ?? Object.values(generated).find(value => value !== null && typeof value === 'object')
}

// ---- collect ----------------------------------------------------------------------------------
const entries = new Map()
const entry = key => {
  if (!entries.has(key)) entries.set(key, { key, id: key, name: key, aliases: new Set(), idRank: 0, limitsRank: 0, reasoningRank: 0 })
  return entries.get(key)
}
const identify = (current, rank, id, name) => {
  if (rank >= current.idRank) {
    current.idRank = rank
    current.id = id
    if (typeof name === 'string' && name.trim() !== '') current.name = name
  }
}

// OpenRouter (rank 1.1–1.3): unsuffixed rows beat :free, which beat :batch/:tee.
const router = await fetchJson(OPENROUTER_URL, `openrouter-${today}.json`)
let routerRows = 0
for (const row of router.data ?? []) {
  const id = String(row.id ?? '')
  if (id === '' || id.startsWith('~')) continue
  const output = Array.isArray(row.architecture?.output_modalities) ? row.architecture.output_modalities : []
  if (output.length > 0 && !output.includes('text')) continue
  const current = entry(tail(id))
  const vRank = openRouterVariantRank(id)
  routerRows += 1
  current.aliases.add(id)
  const name = String(row.name ?? '').replace(/^[^:]{1,48}:\s*/u, '').replace(/\s*\((?:free|batch|tee|exacto|nitro|floor|online)\)\s*$/iu, '').trim()
  if (vRank > current.idRank) identify(current, vRank, id, name === '' ? undefined : name)
  if (vRank > current.limitsRank && positive(row.context_length) !== undefined) {
    current.limitsRank = vRank
    current.contextWindow = positive(row.context_length)
    current.maxTokens = positive(row.top_provider?.max_completion_tokens ?? row.top_provider?.max_output_tokens)
    current.input = modalities(row.architecture?.input_modalities)
    current.sourceLabel = 'OpenRouter catalog'
    current.sourceUrl = OPENROUTER_URL
  }
  if (current.vendor === undefined) current.vendor = matchVendor(tail(id), row.name) ?? PROVIDER_VENDOR[id.split('/')[0]]
  const reasoning = row.reasoning
  const efforts = Array.isArray(reasoning?.supported_efforts) ? reasoning.supported_efforts : reasoning?.supported_efforts === null ? GATEWAY_LEVELS : undefined
  if (vRank > (current.routerRank ?? 0)) {
    if (reasoning !== undefined && typeof reasoning === 'object') {
      // OpenRouter states the off switch itself only where it lists efforts or a default;
      // otherwise the model's own switch applies there too.
      const off = reasoning.mandatory === true ? false
        : efforts !== undefined ? (efforts.includes('none') ? 'none' : false)
        : reasoning.default_enabled === false ? 'none' : undefined
      current.router = { levels: efforts?.filter(level => level !== 'none'), off }
      current.routerRank = vRank
    } else if (Array.isArray(row.supported_parameters) && row.supported_parameters.includes('reasoning')) {
      current.router = { levels: undefined, off: undefined }
      current.routerRank = vRank
    }
  }
}
console.log(`OpenRouter: ${routerRows} text models`)

// models.dev, first-party rows (rank 2).
const dev = await fetchJson(MODELS_DEV_URL, `models-dev-${today}.json`)
let devRows = 0
for (const [providerId, provider] of Object.entries(dev)) {
  if (!DEV_FIRST_PARTY.test(providerId)) continue
  for (const [modelId, model] of Object.entries(provider.models ?? {})) {
    if (model?.status === 'deprecated') continue
    const vendor = matchVendor(tail(modelId), model.name)
    if (PROVIDER_VENDOR[providerId] !== undefined && vendor !== PROVIDER_VENDOR[providerId]) continue
    const current = entry(tail(modelId))
    devRows += 1
    current.aliases.add(modelId)
    if (current.vendor === undefined) current.vendor = vendor ?? PROVIDER_VENDOR[providerId]
    if (current.limitsRank <= 2 && positive(model.limit?.context) !== undefined) {
      current.limitsRank = 2
      current.contextWindow = positive(model.limit?.context)
      current.maxTokens = positive(model.limit?.output)
      current.input = modalities(model.modalities?.input)
      identify(current, 2, modelId, model.name)
      current.sourceLabel = `models.dev ${providerId}`
      current.sourceUrl = 'https://models.dev'
    }
    if (current.reasoningRank <= 2 && model.reasoning === true) {
      current.reasoningRank = 2
      current.reasoning = true
    }
  }
}
console.log(`models.dev first-party: ${devRows} rows`)

// The pi-ai catalog, first-party rows (rank 3): limits, level maps, and compat.
const piai = await loadPiAi()
let piaiRows = 0
for (const [providerId, models] of Object.entries(piai)) {
  for (const model of Object.values(models ?? {})) {
    const vendor = matchVendor(String(model.id), model.name)
    if (PROVIDER_VENDOR[providerId] === undefined || vendor !== PROVIDER_VENDOR[providerId]) continue
    const current = entry(tail(String(model.id)))
    piaiRows += 1
    current.aliases.add(String(model.id))
    current.vendor = vendor
    if (current.limitsRank <= 3 && positive(model.contextWindow) !== undefined) {
      current.limitsRank = 3
      current.contextWindow = positive(model.contextWindow)
      current.maxTokens = positive(model.maxTokens)
      current.input = modalities(model.input)
      identify(current, 3, String(model.id), model.name)
      current.sourceLabel = 'DSH 内置目录 pi-ai'
      current.sourceUrl = 'https://www.npmjs.com/package/@earendil-works/pi-ai'
    }
    if (current.reasoningRank > 3 || model.reasoning !== true) continue
    current.reasoningRank = 3
    current.reasoning = true
    // pi-ai spells an unsupported level as null, and `off: null` means "send nothing".
    const map = model.thinkingLevelMap
    if (map !== undefined && typeof map === 'object') {
      const levels = Object.keys(map).filter(level => level !== 'off' && typeof map[level] === 'string')
      current.levels = levels.length > 0 ? levels : Object.keys(map).length === 0 ? ['low', 'medium', 'high'] : undefined
      if (map.off === null || typeof map.off === 'string') current.off = 'none'
    } else if (map === undefined) current.levels = ['low', 'medium', 'high']
    current.compat = Object.fromEntries(COMPLETIONS_COMPAT.filter(field => model.compat?.[field] !== undefined).map(field => [field, model.compat[field]]))
    current.compatRank = 3
  }
}
console.log(`pi-ai first-party: ${piaiRows} rows`)

// Hand-verified vendor rows (rank 4).
let curatedRows = 0
for (const [vendorId, vendor] of Object.entries(VENDORS)) {
  for (const model of vendor.models) {
    const current = entry(tail(model.id))
    curatedRows += 1
    current.vendor = vendorId
    identify(current, 4, model.id, displayNameOf(model))
    for (const alias of [model.id, ...(model.also ?? [])]) current.aliases.add(alias)
    if (model.contextWindow !== undefined) {
      current.limitsRank = 4
      current.contextWindow = model.contextWindow
      current.maxTokens = model.maxTokens
      current.input = model.input
    }
    current.reasoningRank = 4
    current.reasoning = true
    current.levels = model.levels
    current.off = model.off
    current.compatRank = 4
    current.sourceLabel = `${vendor.label} 官方文档`
    current.sourceUrl = model.source ?? vendor.docs
  }
}
console.log(`hand-verified: ${curatedRows} rows`)

// A verified alias that is itself a catalog entry (`gpt-5.6` → `gpt-5.6-sol`)
// folds that entry into the model it names, so one preset answers for both.
const redirects = new Map()
for (const vendor of Object.values(VENDORS)) {
  for (const model of vendor.models) {
    for (const alias of model.also ?? []) redirects.set(tail(alias), tail(model.id))
  }
}
let folded = 0
for (const [key, current] of [...entries]) {
  const target = redirects.get(key)
  if (target === undefined || target === key || !entries.has(target)) continue
  const keeper = entries.get(target)
  for (const alias of [current.id, ...current.aliases]) keeper.aliases.add(alias)
  entries.delete(key)
  folded += 1
}
console.log(`aliases folded: ${folded}`)

// The registry on disk keeps what no live source lists any more (a retired
// OpenRouter model, a host's own slug). Its limits stay; an id that merely
// prefixes a host to a model the live sources already know folds into that model.
const legacyFile = path.resolve(root, option('--legacy', 'assets/model-presets.json'))
const HOST = /^(openrouter-free|openrouter|anthropic|openai|google-vertex|google|deepseek|moonshotai|zhipu|zai-coding-cn|zai|minimax|xiaomi|qwen-token-plan|qwen|xai|mistral|nvidia|together|fireworks|groq|baseten|cerebras|huggingface|ant-ling|opencode-go|opencode|vercel-ai-gateway|cloudflare-ai-gateway|cloudflare-workers-ai|amazon-bedrock(-[a-z]+)?|azure-openai-responses|azure|github-copilot|kimi-coding|kimi-for-coding|sensenova)[.-]/u
const unhosted = id => {
  const text = normalize(id)
  let rest = text
  // A route may stack hosts (`amazon-bedrock-us.anthropic.claude-…`).
  for (let depth = 0; depth < 3; depth += 1) {
    const next = rest.replace(HOST, '')
    if (next === rest) break
    rest = next
  }
  return rest === text ? undefined : tail(rest)
}
if (existsSync(legacyFile)) {
  const legacy = JSON.parse(readFileSync(legacyFile, 'utf8'))
  const covered = new Set(entries.keys())
  let kept = 0
  let attached = 0
  // A vendor-qualified id (`vendor/model`) names the kept model; host slugs of it follow.
  const onDisk = [...(legacy.presets ?? [])].sort((left, right) => Number(/[/=]/u.test(right.id ?? '')) - Number(/[/=]/u.test(left.id ?? '')))
  for (const preset of onDisk) {
    const hosts = [preset.id, ...(preset.aliases ?? [])].flatMap(alias => [tail(alias), unhosted(alias)])
      .map(key => key === undefined ? undefined : entries.has(key) ? key : redirects.get(key))
      .find(key => key !== undefined && entries.has(key))
    if (hosts !== undefined) {
      for (const alias of [preset.id, ...(preset.aliases ?? [])]) entries.get(hosts).aliases.add(alias)
      attached += 1
      continue
    }
    const key = tail(preset.id)
    if (covered.has(key) || !Array.isArray(preset.aliases) || typeof preset.id !== 'string') continue
    const current = entry(key)
    if (current.idRank === 0.5) {
      // A second spelling of a model the registry already kept: fold its aliases in.
      for (const alias of [preset.id, ...preset.aliases]) current.aliases.add(alias)
      continue
    }
    kept += 1
    current.aliases.add(preset.id)
    for (const alias of preset.aliases) current.aliases.add(alias)
    identify(current, 0.5, preset.id, preset.name)
    if (positive(preset.contextWindow) !== undefined) {
      current.limitsRank = 0.5
      current.contextWindow = positive(preset.contextWindow)
      current.maxTokens = positive(preset.maxTokens)
      current.input = modalities(preset.input)
      current.sourceLabel = preset.sourceLabel
      current.sourceUrl = preset.sourceUrl
    }
    const efforts = preset.reasoningEfforts
    const levels = Array.isArray(preset.levels) ? preset.levels : efforts !== undefined && typeof efforts === 'object'
      ? Object.keys(efforts).filter(level => level !== 'off' && typeof efforts[level] === 'string')
      : []
    if (levels.length > 0) {
      current.reasoningRank = 0.5
      current.reasoning = true
      current.levels = levels
      current.off = preset.off !== undefined ? preset.off : efforts?.off === undefined ? false : 'none'
    }
  }
  console.log(`registry on disk (v${legacy.version}): ${attached} ids attached, ${kept} entries kept`)
}

// ---- derive -----------------------------------------------------------------------------------
const presets = []
const stats = { levels: 0, router: 0, unknownVendor: 0, plainFallback: 0 }
for (const current of entries.values()) {
  const vendor = current.vendor === undefined ? undefined : VENDORS[current.vendor]
  const curated = current.compatRank === 4
  const model = curated ? [...(vendor?.models ?? [])].find(row => tail(row.id) === current.key) : undefined
  const dialect = vendor?.dialect ?? {}
  // pi-ai's own switches describe the vendor's endpoint until a verified row replaces them.
  const catalog = current.compatRank === 3 ? current.compat : {}
  const format = curated ? (model?.format !== undefined ? model.format : dialect.format) : catalog.thinkingFormat ?? dialect.format
  const effort = curated ? (model?.effort ?? dialect.effort ?? true) : catalog.supportsReasoningEffort ?? dialect.effort ?? true
  const compat = Object.fromEntries(Object.entries({ ...dialect.compat, ...(current.compat ?? {}) }).filter(([field]) => COMPLETIONS_COMPAT.includes(field)))
  if (curated) for (const field of ['thinkingFormat', 'supportsReasoningEffort']) delete compat[field]
  const reasoning = current.reasoning === true || current.levels !== undefined || current.router !== undefined
  if (reasoning && current.levels === undefined && !curated) {
    // Nothing stronger than OpenRouter names the levels; its list is what the model takes.
    const levels = current.router?.levels
    if (levels !== undefined && levels.length > 0) {
      current.levels = levels
      if (current.router.off === 'none') current.off = 'none'
    } else {
      current.levels = ['high']
      current.off = current.router?.off === 'none' ? 'none' : false
      if (format === undefined) stats.plainFallback += 1
    }
  }
  if (reasoning) {
    if (format !== undefined) {
      compat.thinkingFormat = format
      compat.supportsReasoningEffort = effort
    } else if (catalog.supportsReasoningEffort !== undefined) compat.supportsReasoningEffort = catalog.supportsReasoningEffort
    else compat.supportsReasoningEffort = true
  }
  if (current.vendor === undefined) stats.unknownVendor += 1
  const native = effortsFor(current.levels, current.off, 'openai-completions', { format })
  const viaRouter = reasoning ? effortsFor(current.router?.levels ?? current.levels, current.router?.off ?? current.off, 'openai-completions', { format: 'openrouter' }) : undefined
  const aliases = new Set()
  for (const alias of [current.id, ...current.aliases]) {
    if (typeof alias !== 'string' || alias === '') continue
    aliases.add(alias)
    aliases.add(normalize(alias))
    if (alias.includes('/')) {
      const bare = alias.slice(alias.lastIndexOf('/') + 1)
      aliases.add(bare)
      aliases.add(normalize(bare))
    }
  }
  if (native !== undefined) stats.levels += 1
  if (viaRouter !== undefined) stats.router += 1
  presets.push({
    id: current.id,
    rank: current.compatRank === 4 ? 4 : current.limitsRank,
    name: current.name,
    aliases: [...aliases],
    ...(current.vendor === undefined ? {} : { vendor: current.vendor }),
    ...(current.contextWindow === undefined ? {} : { contextWindow: current.contextWindow }),
    ...(current.maxTokens === undefined ? {} : { maxTokens: current.maxTokens }),
    ...(current.input === undefined || current.input.length === 0 ? {} : { input: [...new Set(current.input)] }),
    ...(current.levels === undefined ? {} : { levels: current.levels }),
    ...(current.off === undefined ? {} : { off: current.off }),
    ...(native === undefined ? {} : { reasoningEfforts: native }),
    ...(viaRouter === undefined ? {} : { routerEfforts: viaRouter }),
    ...(Object.keys(compat).length === 0 ? {} : { compat }),
    sourceLabel: current.sourceLabel ?? 'OpenRouter catalog',
    sourceUrl: current.sourceUrl ?? OPENROUTER_URL,
  })
}
presets.sort((left, right) => left.id.localeCompare(right.id))

// Every client must read a preset the same way: levels and maps agree, and an
// alias resolves to one preset — the one with the stronger source.
const owners = new Map()
const ranked = [...presets].sort((left, right) => right.rank - left.rank)
for (const preset of ranked) {
  if (preset.levels !== undefined) {
    if (preset.levels.length === 0 || preset.levels.some(level => !LEVELS.includes(level) || level === 'off')) throw new Error(`${preset.id}: invalid levels`)
    if (preset.reasoningEfforts === undefined) throw new Error(`${preset.id}: levels without reasoningEfforts`)
  }
  preset.aliases = preset.aliases.filter(alias => {
    const owner = owners.get(alias)
    if (owner !== undefined && owner !== preset.id) return false
    owners.set(alias, preset.id)
    return true
  })
}
let dropped = 0
for (let index = ranked.length - 1; index >= 0; index -= 1) {
  if (ranked[index].aliases.length > 0) continue
  ranked.splice(index, 1)
  dropped += 1
}
if (dropped > 0) console.log(`${dropped} presets dropped: every alias belongs to a stronger source`)
presets.length = 0
presets.push(...ranked.map(({ rank, ...preset }) => preset))

// One preset per line keeps the file reviewable without pretty-printing overhead.
const registry = { version: 7, updatedAt: today, presets }
const lines = presets.map(preset => ` ${JSON.stringify(preset)}`)
writeFileSync(outFile, `${JSON.stringify({ version: registry.version, updatedAt: registry.updatedAt }).slice(0, -1)},"presets":[\n${lines.join(',\n')}\n]}\n`)
console.log(`wrote ${path.relative(root, outFile)}: ${presets.length} presets, ${(readFileSync(outFile).length / 1024).toFixed(0)} KB, ${stats.levels} with levels, ${stats.router} with an OpenRouter map, ${stats.unknownVendor} without a vendor`)
