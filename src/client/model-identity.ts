/**
 * Model identity helpers: what a model is (chat or media), which models are
 * "the same model" across providers, who makes it, and how to title it.
 *
 * Everything here is a pure function of the model id (and optional display
 * name) so the palette can tidy up large catalogs without touching config.
 */

export type ModelKind = 'chat' | 'image' | 'video' | 'audio' | 'embedding' | 'rerank'

/** Upstream listings mix non-chat models into chat routes; these ids mark them. */
const KIND_PATTERNS: ReadonlyArray<readonly [ModelKind, RegExp]> = [
  ['rerank', /rerank/i],
  ['embedding', /embed|minilm|(^|[/\-_.])bge-|(^|[/\-_.])gte-|(^|[/\-_.])e5-\d/i],
  ['audio', /whisper|\btts\b|text-to-speech|\bspeech\b|transcribe|audio|(^|[/\-_.])realtime/i],
  ['video', /(^|[/\-_.])sora(-|\b)|veo-?\d|(^|[/\-_.])kling|hailuo|seedance|cogvideo|runway|(^|[/\-_.])pika\b|luma-|video|(^|[/\-_.])[ti]2v\b/i],
  ['image', /image|dall-?e|(^|[/\-_.])imagen\b|seedream|midjourney|(^|[/\-_.])niji\b|(^|[/\-_.])flux([.\-]|\b)|stable-?diffusion|(^|[/\-_.])sdxl\b|(^|[/\-_.])sd3\b|nano-?banana|recraft|ideogram|firefly/i],
]

/** Coarse modality of a model id. Anything unrecognized counts as a chat model. */
export function modelKind(modelId: string): ModelKind {
  for (const [kind, pattern] of KIND_PATTERNS) {
    if (pattern.test(modelId)) return kind
  }
  return 'chat'
}

/** `kilo-auto/free` names a lane whose id merely ends in a variant word. */
const VARIANT_WORDS = new Set(['free', 'beta', 'latest', 'online', 'thinking', 'auto', 'chat', 'preview'])

/**
 * Identity of a model across providers: `openai/gpt-5.6-sol`, `gpt-5.6-sol`
 * and `GPT_5.6_Sol:free` all resolve to `gpt-5.6-sol`. Dots stay as written:
 * they separate version numbers (`5.6`) from name parts.
 */
export function modelFamilyKey(modelId: string): string {
  let id = modelId.trim().toLocaleLowerCase().replace(/^~+/, '')
  const slash = id.indexOf('/')
  if (slash >= 0 && !VARIANT_WORDS.has(id.slice(slash + 1).replace(/:[a-z0-9-]+$/u, ''))) id = id.slice(slash + 1)
  return id
    .replace(/:[a-z0-9-]+$/u, '')
    .replace(/[_\s/]+/gu, '-')
    .replace(/-+/gu, '-')
    .replace(/^-|-$/gu, '')
}

/** Canonical spelling for tokens that plain capitalization would get wrong. */
const TOKEN_CASING: Record<string, string> = {
  gpt: 'GPT-', claude: 'Claude', gemini: 'Gemini', gemma: 'Gemma', chatgpt: 'ChatGPT', codex: 'Codex', openai: 'OpenAI',
  deepseek: 'DeepSeek', glm: 'GLM', kimi: 'Kimi', moonshot: 'Moonshot', qwen: 'Qwen', qwq: 'QwQ', lfm: 'LFM',
  minimax: 'MiniMax', doubao: 'Doubao', llama: 'Llama', grok: 'Grok', mistral: 'Mistral',
  magistral: 'Magistral', devstral: 'Devstral', codestral: 'Codestral', pixtral: 'Pixtral', ministral: 'Ministral',
  nemotron: 'Nemotron', mimo: 'MiMo', hunyuan: 'Hunyuan', step: 'Step', ernie: 'ERNIE',
  agnes: 'Agnes', sensenova: 'SenseNova', inkling: 'Inkling', command: 'Command', phi: 'Phi', nova: 'Nova',
  cohere: 'Cohere', longcat: 'LongCat', aion: 'AION', muse: 'Muse', particle: 'Particle', ling: 'Ling',
  granite: 'Granite', olmo: 'OLMo', smollm: 'SmolLM', hermes: 'Hermes', opus: 'Opus', sonnet: 'Sonnet',
  haiku: 'Haiku', fable: 'Fable', exaone: 'EXAONE', kilo: 'Kilo', wizardlm: 'WizardLM', openhermes: 'OpenHermes',
  tinyllama: 'TinyLlama', bloom: 'BLOOM', starcoder: 'StarCoder', zephyr: 'Zephyr',
  vl: 'VL', moe: 'MoE', sft: 'SFT', rl: 'RL', cot: 'CoT', oss: 'OSS', sql: 'SQL', html: 'HTML', css: 'CSS',
  cpp: 'C++', ui: 'UI', api: 'API', it: 'IT', gpu: 'GPU', tpu: 'TPU', ml: 'ML', ai: 'AI', nlp: 'NLP', xs: 'XS',
  of: 'of', and: 'and', the: 'the', for: 'for', de: 'de', ds: 'DS', dsv: 'DSV', bge: 'BGE',
}

/** Lowercase spellings that are the model's real name (`GPT-4o`, `o3`). */
const LOWERCASE_TOKENS = new Set(['o1', 'o2', 'o3', 'o4', '4o', 'e5', 'r1'])

function humanizeToken(token: string): string {
  if (LOWERCASE_TOKENS.has(token)) return token
  const known = TOKEN_CASING[token]
  if (known !== undefined) return known
  // Short size/version codes are written in caps: m3 → M3, a4b → A4B, 27b → 27B.
  if (/\d/u.test(token) && /[a-z]/iu.test(token) && token.length <= 5) return token.toLocaleUpperCase()
  if (/^\d/u.test(token)) return token
  return token.charAt(0).toLocaleUpperCase() + token.slice(1)
}

/**
 * Readable title for a raw model id: `glm-5.3-flash` → `GLM 5.3 Flash`,
 * `openai/gpt-5.6-sol` → `GPT-5.6 Sol`. Nothing is looked up, so unknown
 * models still get a consistent, scannable title.
 */
export function humanizeModelId(modelId: string): string {
  const tokens = modelFamilyKey(modelId).split('-').filter(Boolean)
  const out: string[] = []
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!
    const next = tokens[index + 1]
    // GPT- and o-series names hyphenate the version that follows.
    if ((token === 'gpt' || /^o[1-4]$/u.test(token)) && next !== undefined) {
      out.push(`${token === 'gpt' ? 'GPT' : token}-${humanizeToken(next)}`)
      index += 1
      continue
    }
    out.push(humanizeToken(token))
  }
  return out.join(' ')
}

const compact = (value: string): string => value.replace(/[^0-9a-z\p{L}]+/giu, '').toLocaleLowerCase()

/** Vendor prefix OpenRouter adds to display names (`Anthropic: Claude Sonnet 5`). */
const VENDOR_PREFIX = /^[^:]{1,48}:\s+/
const TRAILING_VARIANT = /\s*\((?:free|batch|online|exact|floor|thinking|nitro)\)$/i
const TRAILING_DATE = /\s*\(\d{4}-\d{2}-\d{2}\)$/

/**
 * A configured display name that says more than the id does (`牛来` for
 * `glm-5.3-flash`), or undefined when the name only respells the id.
 */
export function modelAlias(modelId: string, name: string | undefined): string | undefined {
  const raw = (name ?? '').trim()
  if (raw === '') return undefined
  let cleaned = raw
  if (modelId.includes('/')) cleaned = cleaned.replace(VENDOR_PREFIX, '')
  cleaned = cleaned.replace(TRAILING_VARIANT, '').replace(TRAILING_DATE, '').trim()
  if (cleaned === '') return undefined
  const humanized = compact(humanizeModelId(modelId))
  const candidate = compact(cleaned)
  if (candidate === compact(modelFamilyKey(modelId)) || candidate === humanized) return undefined
  return cleaned
}

/**
 * Title for a model row. A display name that carries extra meaning wins;
 * otherwise the id is humanized so every row reads the same way.
 */
export function modelTitle(modelId: string, ...names: Array<string | undefined>): string {
  for (const name of names) {
    const alias = modelAlias(modelId, name)
    if (alias !== undefined) return alias
  }
  return humanizeModelId(modelId)
}

export interface ModelVendor {
  id: string
  label: string
  /** ProviderIcon key for the vendor's glyph. */
  icon: string
}

interface VendorRule extends ModelVendor {
  /** Matched against the id without its vendor path. */
  family: RegExp
  /** Matched against the vendor path segment (`openai/gpt-5.6`). */
  path: RegExp
}

const VENDOR_RULES: VendorRule[] = [
  { id: 'anthropic', label: 'Anthropic', icon: 'anthropic', family: /claude|anthropic/i, path: /^anthropic/i },
  { id: 'openai', label: 'OpenAI', icon: 'openai', family: /^gpt-|\bo[1-4](-|$)|codex|dall-?e|^sora|whisper|^tts|davinci|babbage/i, path: /^openai/i },
  { id: 'google', label: 'Google', icon: 'google', family: /gemini|gemma|imagen|^veo|palm|electra/i, path: /^google/i },
  { id: 'deepseek', label: 'DeepSeek', icon: 'deepseek', family: /deepseek|^ds-r/i, path: /^deepseek/i },
  { id: 'zhipu', label: 'Zhipu · GLM', icon: 'zai', family: /\bglm|chatglm/i, path: /^z-ai/i },
  { id: 'moonshot', label: 'Moonshot · Kimi', icon: 'moonshot', family: /kimi|moonshot/i, path: /^moonshotai/i },
  { id: 'alibaba', label: 'Alibaba · Qwen', icon: 'qwen', family: /^qw[eq]q|^qwen/i, path: /^qwen/i },
  { id: 'minimax', label: 'MiniMax', icon: 'minimax', family: /minimax|^abab|hailuo/i, path: /^minimax/i },
  { id: 'xai', label: 'xAI', icon: 'xai', family: /grok/i, path: /^x-ai/i },
  { id: 'mistral', label: 'Mistral', icon: 'mistral', family: /mistral|magistral|devstral|codestral|pixtral|ministral/i, path: /^mistralai/i },
  { id: 'meta', label: 'Meta', icon: 'meta', family: /llama|^muse-/i, path: /^meta(-|$)/i },
  { id: 'nvidia', label: 'NVIDIA', icon: 'nvidia', family: /nemotron/i, path: /^nvidia/i },
  { id: 'bytedance', label: 'ByteDance · Doubao', icon: 'bytedance', family: /doubao|seed-|seedream|seedance/i, path: /^bytedance/i },
  { id: 'tencent', label: 'Tencent · Hunyuan', icon: 'tencent', family: /hunyuan|^hy\d|^hy-/i, path: /^tencent/i },
  { id: 'xiaomi', label: 'Xiaomi · MiMo', icon: 'xiaomi', family: /mimo/i, path: /^xiaomi/i },
  { id: 'stepfun', label: 'StepFun', icon: 'stepfun', family: /^step-?\d|^step-/i, path: /^stepfun/i },
  { id: 'baidu', label: 'Baidu · ERNIE', icon: 'baidu', family: /ernie/i, path: /^baidu/i },
  { id: 'microsoft', label: 'Microsoft', icon: 'microsoft', family: /^phi-?\d/i, path: /^microsoft/i },
  { id: 'amazon', label: 'Amazon', icon: 'amazon', family: /^nova-/i, path: /^amazon/i },
  { id: 'cohere', label: 'Cohere', icon: 'cohere', family: /^command-|^north-/i, path: /^cohere/i },
  { id: 'agnes', label: 'Agnes', icon: 'agnes', family: /agnes/i, path: /^agnes/i },
  { id: 'sensenova', label: 'SenseNova', icon: 'sensenova', family: /sensenova/i, path: /^sensenova/i },
  { id: 'thinking-machines', label: 'Thinking Machines', icon: 'generic', family: /inkling/i, path: /^thinkingmachines/i },
  { id: 'liquid', label: 'Liquid AI', icon: 'liquid', family: /^lfm-?\d|^lfm-/i, path: /^liquid/i },
  { id: 'poolside', label: 'Poolside', icon: 'generic', family: /poolside/i, path: /^poolside/i },
  { id: 'arcee', label: 'Arcee', icon: 'generic', family: /^arcee|^maestro/i, path: /^arcee/i },
  { id: 'ibm', label: 'IBM', icon: 'ibm', family: /granite/i, path: /^ibm/i },
  { id: 'ai2', label: 'AI2 · OLMo', icon: 'allenai', family: /^olmo/i, path: /^allenai/i },
  { id: 'meituan', label: 'Meituan · LongCat', icon: 'meituan', family: /longcat/i, path: /^meituan/i },
  { id: 'inclusionai', label: 'InclusionAI · Ling', icon: 'antling', family: /^ling-?\d|^ring-?\d/i, path: /^inclusionai/i },
  { id: 'aion', label: 'Aion Labs', icon: 'generic', family: /^aion/i, path: /^aion/i },
  { id: 'perplexity', label: 'Perplexity', icon: 'perplexity', family: /^sonar/i, path: /^perplexity/i },
  { id: 'dots', label: 'Dots Studio', icon: 'generic', family: /^dots-/i, path: /^dots-/i },
  { id: 'particle', label: 'Particle AI', icon: 'generic', family: /^particle-/i, path: /^particle/i },
  { id: 'sakana', label: 'Sakana AI', icon: 'generic', family: /sakana/i, path: /^sakana/i },
  { id: 'openrouter', label: 'OpenRouter', icon: 'openrouter', family: /^openrouter/i, path: /^openrouter/i },
]

/** Vendor of a model, derived from its id. Unknown models fall into `other`. */
export function modelVendor(modelId: string): ModelVendor {
  const id = modelId.trim()
  const slash = id.indexOf('/')
  const tail = slash >= 0 ? id.slice(slash + 1) : id
  const head = slash >= 0 ? id.slice(0, slash) : ''
  for (const rule of VENDOR_RULES) {
    if (rule.family.test(tail)) return rule
    if (head !== '' && rule.path.test(head)) return rule
  }
  return { id: 'other', label: 'Other', icon: 'generic' }
}

/** Popular vendors first; everything else follows alphabetically, unknown last. */
export const VENDOR_ORDER: readonly string[] = [
  'anthropic', 'openai', 'google', 'deepseek', 'zhipu', 'moonshot', 'alibaba', 'minimax', 'xai', 'mistral',
  'meta', 'nvidia', 'bytedance', 'tencent', 'xiaomi', 'stepfun', 'agnes', 'sensenova', 'baidu', 'microsoft',
  'amazon', 'cohere', 'thinking-machines',
]
