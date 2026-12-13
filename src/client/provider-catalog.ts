/**
 * Provider catalog: the template list behind the visual "add provider" grid and
 * the icon/name matcher for already-configured provider cards.
 *
 * `catalog: true` templates map 1:1 to the pi-ai provider directory shipped
 * with DSH: adding such a route only names a display name and credential
 * reference — the endpoint, protocol, and model list come from the installed
 * DSH catalog until the user overrides them.
 */

export type ProviderCategory = 'custom' | 'subscription' | 'api-key'

export interface ProviderTemplate {
  /** DSH provider route id suggested for the new provider. */
  id: string
  displayName: string
  category: ProviderCategory
  /** Icon key understood by ProviderIcon. */
  icon: string
  /** Custom templates: where the route points. Catalog templates: the installed catalog's own endpoint. */
  baseURL?: string
  /** Wire protocol of the route; a catalog template without one mixes protocols. */
  api?: 'openai-completions' | 'openai-responses' | 'anthropic-messages' | 'google-generative-ai'
  credentialRef?: string
  /** Model count in the installed DSH catalog (pi-ai 1.6.1), when it ships the provider. */
  models?: number
  /** Short endpoint hint rendered under the name. */
  hint?: string
  /** Route reuses the DSH built-in catalog: no baseURL/protocol/models needed. */
  catalog?: boolean
  /** Templates the plugin cannot fully create (OAuth); clicking explains why. */
  oauthOnly?: boolean
}

export const CUSTOM_TEMPLATES: ProviderTemplate[] = [
  { id: 'openai-compatible', displayName: 'OpenAI Compatible', category: 'custom', icon: 'completions', baseURL: 'https://api.example.com/v1', api: 'openai-completions', hint: '/v1/chat/completions · openai-completions' },
  { id: 'anthropic-compatible', displayName: 'Anthropic Compatible', category: 'custom', icon: 'anthropiccompat', baseURL: 'https://api.example.com/v1', api: 'anthropic-messages', hint: '/v1/messages · anthropic-messages' },
  { id: 'openai-responses', displayName: 'OpenAI Responses', category: 'custom', icon: 'responses', baseURL: 'https://api.example.com/v1', api: 'openai-responses', hint: 'Responses API · openai-responses' },
  { id: 'google-genai', displayName: 'Google GenAI', category: 'custom', icon: 'google', baseURL: 'https://generativelanguage.googleapis.com/v1beta', api: 'google-generative-ai', credentialRef: 'GEMINI_API_KEY', hint: '/v1beta/models · google-generative-ai' },
  { id: 'openrouter-free', displayName: 'OpenRouter Free（仅免费）', category: 'custom', icon: 'openrouter', baseURL: 'https://openrouter.ai/api/v1', api: 'openai-completions', credentialRef: 'OPENROUTER_API_KEY', hint: '启动时自动同步 :free 模型' },
]

export const SUBSCRIPTION_TEMPLATES: ProviderTemplate[] = [
  { id: 'github-copilot-oauth', displayName: 'GitHub Copilot', category: 'subscription', icon: 'copilot', oauthOnly: true },
  { id: 'kimi-for-coding', displayName: 'Kimi For Coding', category: 'subscription', icon: 'kimi', oauthOnly: true },
  { id: 'chatgpt-plus-pro', displayName: 'ChatGPT Plus/Pro', category: 'subscription', icon: 'openai', oauthOnly: true },
  { id: 'openrouter-oauth', displayName: 'OpenRouter', category: 'subscription', icon: 'openrouter', oauthOnly: true },
  { id: 'radius-oauth', displayName: 'Radius', category: 'subscription', icon: 'radius', oauthOnly: true },
  { id: 'xai-oauth', displayName: 'xAI', category: 'subscription', icon: 'xai', oauthOnly: true },
]

/**
 * The full DSH built-in provider directory; each adds a catalog-backed route.
 * `models` counts what the installed catalog ships (pi-ai 1.10.0). `baseURL` and
 * `api` repeat the catalog's own endpoint and protocol for the routes that speak
 * exactly one of them: they let the panel materialize a second route with
 * another key (`deepseek` → `deepseek-2`) instead of silently editing the first.
 * Routes whose catalog mixes protocols carry neither.
 */
export const CATALOG_TEMPLATES: ProviderTemplate[] = [
  { id: 'openai', displayName: 'OpenAI', category: 'api-key', icon: 'openai', credentialRef: 'OPENAI_API_KEY', models: 42, baseURL: 'https://api.openai.com/v1', api: 'openai-responses', catalog: true },
  { id: 'anthropic', displayName: 'Anthropic', category: 'api-key', icon: 'anthropic', credentialRef: 'ANTHROPIC_API_KEY', models: 16, baseURL: 'https://api.anthropic.com', api: 'anthropic-messages', catalog: true },
  { id: 'deepseek', displayName: 'DeepSeek', category: 'api-key', icon: 'deepseek', credentialRef: 'DEEPSEEK_API_KEY', models: 2, baseURL: 'https://api.deepseek.com', api: 'openai-completions', catalog: true },
  { id: 'openrouter', displayName: 'OpenRouter', category: 'api-key', icon: 'openrouter', credentialRef: 'OPENROUTER_API_KEY', models: 412, catalog: true },
  { id: 'google', displayName: 'Google', category: 'api-key', icon: 'google', credentialRef: 'GEMINI_API_KEY', models: 24, baseURL: 'https://generativelanguage.googleapis.com/v1beta', api: 'google-generative-ai', catalog: true },
  { id: 'google-vertex', displayName: 'Google Vertex AI', category: 'api-key', icon: 'google', models: 14, hint: '内置目录 · 需配置项目与凭据', catalog: true },
  { id: 'amazon-bedrock', displayName: 'Amazon Bedrock', category: 'api-key', icon: 'bedrock', models: 211, hint: '内置目录 · 需 AWS 凭据', catalog: true },
  { id: 'azure', displayName: 'Azure OpenAI', category: 'api-key', icon: 'azure', credentialRef: 'AZURE_OPENAI_API_KEY', models: 43, hint: '内置目录 · 需资源与部署名', catalog: true },
  { id: 'meta', displayName: 'Meta', category: 'api-key', icon: 'meta', credentialRef: 'META_API_KEY', models: 8, baseURL: 'https://api.meta.ai/v1', api: 'openai-responses', catalog: true },
  { id: 'openai-codex', displayName: 'OpenAI Codex', category: 'api-key', icon: 'openai', models: 11, hint: '内置目录 · 需 Codex 令牌', catalog: true },
  { id: 'moonshotai', displayName: 'Moonshot AI', category: 'api-key', icon: 'moonshot', credentialRef: 'MOONSHOT_API_KEY', models: 6, baseURL: 'https://api.moonshot.ai/v1', api: 'openai-completions', catalog: true },
  { id: 'moonshotai-cn', displayName: 'Moonshot AI CN', category: 'api-key', icon: 'moonshot', credentialRef: 'MOONSHOT_CN_API_KEY', models: 6, hint: '内置目录 · 中国站', baseURL: 'https://api.moonshot.cn/v1', api: 'openai-completions', catalog: true },
  { id: 'kimi-coding', displayName: 'Kimi For Coding', category: 'api-key', icon: 'kimi', credentialRef: 'KIMI_API_KEY', models: 6, baseURL: 'https://api.kimi.com/coding/v1', api: 'openai-completions', catalog: true },
  { id: 'minimax', displayName: 'MiniMax', category: 'api-key', icon: 'minimax', credentialRef: 'MINIMAX_API_KEY', models: 5, hint: '内置目录 · 国际站', baseURL: 'https://api.minimax.io/anthropic', api: 'anthropic-messages', catalog: true },
  { id: 'minimax-cn', displayName: 'MiniMax CN', category: 'api-key', icon: 'minimax', credentialRef: 'MINIMAX_CN_API_KEY', models: 5, hint: '内置目录 · 中国站', baseURL: 'https://api.minimaxi.com/anthropic', api: 'anthropic-messages', catalog: true },
  { id: 'zai', displayName: 'Z.AI', category: 'api-key', icon: 'zai', credentialRef: 'ZAI_API_KEY', models: 8, hint: '内置目录 · GLM 系列', baseURL: 'https://api.z.ai/api/coding/paas/v4', api: 'openai-completions', catalog: true },
  { id: 'zai-coding-cn', displayName: 'Z.AI Coding CN', category: 'api-key', icon: 'zai', credentialRef: 'ZAI_CODING_CN_API_KEY', models: 3, hint: '内置目录 · bigmodel.cn', baseURL: 'https://open.bigmodel.cn/api/coding/paas/v4', api: 'openai-completions', catalog: true },
  { id: 'qwen-token-plan', displayName: 'Qwen Token Plan', category: 'api-key', icon: 'qwen', credentialRef: 'QWEN_TOKEN_PLAN_API_KEY', models: 19, hint: '内置目录 · 国际站', baseURL: 'https://token-plan.maas.qwencloudapi.com/compatible-mode/v1', api: 'openai-completions', catalog: true },
  { id: 'qwen-token-plan-cn', displayName: 'Qwen Token Plan CN', category: 'api-key', icon: 'qwen', credentialRef: 'QWEN_TOKEN_PLAN_CN_API_KEY', models: 19, hint: '内置目录 · 中国站', baseURL: 'https://token-plan.maas.qianwenaiapi.com/compatible-mode/v1', api: 'openai-completions', catalog: true },
  { id: 'qwen-token-plan-individual', displayName: 'Qwen Token Plan Individual', category: 'api-key', icon: 'qwen', credentialRef: 'QWEN_TOKEN_PLAN_API_KEY', models: 13, hint: '内置目录 · 个人版', baseURL: 'https://token-plan.maas.qwencloudapi.com/compatible-mode/v1', api: 'openai-completions', catalog: true },
  { id: 'qwen-token-plan-individual-cn', displayName: 'Qwen Token Plan Individual CN', category: 'api-key', icon: 'qwen', credentialRef: 'QWEN_TOKEN_PLAN_CN_API_KEY', models: 13, hint: '内置目录 · 个人版 · 中国站', baseURL: 'https://token-plan.maas.qianwenaiapi.com/compatible-mode/v1', api: 'openai-completions', catalog: true },
  { id: 'xiaomi', displayName: 'Xiaomi', category: 'api-key', icon: 'xiaomi', credentialRef: 'XIAOMI_API_KEY', models: 3, hint: '内置目录 · MiMo 系列', baseURL: 'https://api.xiaomimimo.com/v1', api: 'openai-completions', catalog: true },
  { id: 'xiaomi-token-plan-ams', displayName: 'Xiaomi Token Plan AMS', category: 'api-key', icon: 'xiaomi', credentialRef: 'XIAOMI_TOKEN_PLAN_AMS_API_KEY', models: 3, hint: '内置目录 · 阿姆斯特丹', baseURL: 'https://token-plan-ams.xiaomimimo.com/v1', api: 'openai-completions', catalog: true },
  { id: 'xiaomi-token-plan-cn', displayName: 'Xiaomi Token Plan CN', category: 'api-key', icon: 'xiaomi', credentialRef: 'XIAOMI_TOKEN_PLAN_CN_API_KEY', models: 3, hint: '内置目录 · 中国站', baseURL: 'https://token-plan-cn.xiaomimimo.com/v1', api: 'openai-completions', catalog: true },
  { id: 'xiaomi-token-plan-sgp', displayName: 'Xiaomi Token Plan SGP', category: 'api-key', icon: 'xiaomi', credentialRef: 'XIAOMI_TOKEN_PLAN_SGP_API_KEY', models: 3, hint: '内置目录 · 新加坡', baseURL: 'https://token-plan-sgp.xiaomimimo.com/v1', api: 'openai-completions', catalog: true },
  { id: 'xai', displayName: 'xAI', category: 'api-key', icon: 'xai', credentialRef: 'XAI_API_KEY', models: 4, hint: '内置目录 · Grok 系列', baseURL: 'https://api.x.ai/v1', api: 'openai-responses', catalog: true },
  { id: 'mistral', displayName: 'Mistral', category: 'api-key', icon: 'mistral', credentialRef: 'MISTRAL_API_KEY', models: 22, catalog: true },
  { id: 'nvidia', displayName: 'NVIDIA', category: 'api-key', icon: 'nvidia', credentialRef: 'NVIDIA_API_KEY', models: 13, hint: '内置目录 · NIM 目录', baseURL: 'https://integrate.api.nvidia.com/v1', api: 'openai-completions', catalog: true },
  { id: 'together', displayName: 'Together', category: 'api-key', icon: 'together', credentialRef: 'TOGETHER_API_KEY', models: 24, baseURL: 'https://api.together.ai/v1', api: 'openai-completions', catalog: true },
  { id: 'fireworks', displayName: 'Fireworks', category: 'api-key', icon: 'fireworks', credentialRef: 'FIREWORKS_API_KEY', models: 62, catalog: true },
  { id: 'groq', displayName: 'Groq', category: 'api-key', icon: 'groq', credentialRef: 'GROQ_API_KEY', models: 4, baseURL: 'https://api.groq.com/openai/v1', api: 'openai-completions', catalog: true },
  { id: 'baseten', displayName: 'Baseten', category: 'api-key', icon: 'baseten', credentialRef: 'BASETEN_API_KEY', models: 14, baseURL: 'https://inference.baseten.co/v1', api: 'openai-completions', catalog: true },
  { id: 'cerebras', displayName: 'Cerebras', category: 'api-key', icon: 'cerebras', credentialRef: 'CEREBRAS_API_KEY', models: 2, baseURL: 'https://api.cerebras.ai/v1', api: 'openai-completions', catalog: true },
  { id: 'huggingface', displayName: 'Hugging Face', category: 'api-key', icon: 'huggingface', credentialRef: 'HF_TOKEN', models: 88, hint: '内置目录 · Inference Providers', baseURL: 'https://router.huggingface.co/v1', api: 'openai-completions', catalog: true },
  { id: 'ant-ling', displayName: 'Ant Ling', category: 'api-key', icon: 'antling', credentialRef: 'ANT_LING_API_KEY', models: 5, baseURL: 'https://api.ant-ling.com/v1', api: 'openai-completions', catalog: true },
  { id: 'opencode', displayName: 'OpenCode Zen', category: 'api-key', icon: 'opencode', credentialRef: 'OPENCODE_API_KEY', models: 86, catalog: true },
  { id: 'opencode-go', displayName: 'OpenCode Go', category: 'api-key', icon: 'opencode', credentialRef: 'OPENCODE_API_KEY', models: 31, catalog: true },
  { id: 'vercel-ai-gateway', displayName: 'Vercel AI Gateway', category: 'api-key', icon: 'vercel', credentialRef: 'AI_GATEWAY_API_KEY', models: 303, baseURL: 'https://ai-gateway.vercel.sh', api: 'anthropic-messages', catalog: true },
  { id: 'cloudflare-ai-gateway', displayName: 'Cloudflare AI Gateway', category: 'api-key', icon: 'cloudflare', models: 56, hint: '内置目录 · 需账号与网关 ID', catalog: true },
  { id: 'cloudflare-workers-ai', displayName: 'Cloudflare Workers AI', category: 'api-key', icon: 'cloudflare', models: 13, hint: '内置目录 · 需账号 ID', catalog: true },
  { id: 'radius', displayName: 'Radius', category: 'api-key', icon: 'radius', models: 36, hint: '内置目录 · 需 Radius 账号', catalog: true },
  { id: 'github-copilot', displayName: 'GitHub Copilot', category: 'api-key', icon: 'copilot', credentialRef: 'COPILOT_GITHUB_TOKEN', models: 28, hint: '内置目录 · 支持令牌接入', catalog: true },
]

export const ALL_TEMPLATES: readonly ProviderTemplate[] = [
  ...CUSTOM_TEMPLATES,
  ...SUBSCRIPTION_TEMPLATES,
  ...CATALOG_TEMPLATES,
]

export function templatesByCategory(): { custom: ProviderTemplate[]; subscription: ProviderTemplate[]; catalog: ProviderTemplate[] } {
  return {
    custom: CUSTOM_TEMPLATES,
    subscription: SUBSCRIPTION_TEMPLATES,
    catalog: CATALOG_TEMPLATES,
  }
}

/** The catalog template a configured route was created from, when the installed catalog ships that provider. */
export function catalogTemplateOf(providerId: string): ProviderTemplate | undefined {
  return CATALOG_TEMPLATES.find(template => template.id === providerId)
}

/**
 * A self-contained draft for one more key on a vendor that is already
 * configured: the catalog's endpoint and protocol plus the live model list as
 * explicit entries, so the new route stands on its own. Undefined when the
 * template is not a catalog route or its catalog mixes protocols.
 */
export function materializeCatalogRoute(
  template: ProviderTemplate | undefined,
  liveModels: readonly Record<string, unknown>[],
): Record<string, unknown> | undefined {
  if (template?.catalog !== true || template.api === undefined || template.baseURL === undefined) return undefined
  return {
    api: template.api,
    baseURL: template.baseURL,
    models: liveModels.map(model => {
      const id = typeof model.id === 'string' ? model.id : ''
      const name = typeof model.name === 'string' ? model.name : ''
      return { id, ...(name === '' ? {} : { name }) }
    }),
  }
}

/** Fuzzy filter across display name, id, hint, and endpoint. */
export function filterTemplates(templates: readonly ProviderTemplate[], query: string): ProviderTemplate[] {
  const needle = query.trim().toLocaleLowerCase()
  if (needle === '') return [...templates]
  return templates.filter(template =>
    `${template.displayName} ${template.id} ${template.hint ?? ''} ${template.baseURL ?? ''}`.toLocaleLowerCase().includes(needle),
  )
}

export interface ProviderVisual {
  icon: string
  /** Display name suggestion; undefined keeps the configured name. */
  brandName?: string
}

interface BrandRule {
  icon: string
  brandName: string
  /** Matched against provider id first, then baseURL host. */
  patterns: RegExp[]
}

const BRAND_RULES: BrandRule[] = [
  { icon: 'free', brandName: '', patterns: [/^dsh-free-models$/iu] },
  { icon: 'openrouter', brandName: 'OpenRouter', patterns: [/openrouter/iu] },
  { icon: 'bankofai', brandName: 'BankOfAI', patterns: [/bankofai|^bai(?:lsb|whr|[-_]|$)|(?:^|\.)b\.ai$/iu] },
  { icon: 'agnes', brandName: 'Agnes', patterns: [/agnes/iu] },
  { icon: 'deepseek', brandName: 'DeepSeek', patterns: [/deepseek/iu] },
  { icon: 'anthropic', brandName: 'Anthropic', patterns: [/anthropic|claude/iu] },
  { icon: 'openai', brandName: 'OpenAI', patterns: [/openai|chatgpt|gpt-|^o[134](-|$)/iu] },
  { icon: 'google', brandName: 'Google', patterns: [/google|gemini|generativelanguage|vertex/iu] },
  { icon: 'kimi', brandName: 'Kimi', patterns: [/kimi/iu] },
  { icon: 'moonshot', brandName: 'Moonshot AI', patterns: [/moonshot/iu] },
  { icon: 'minimax', brandName: 'MiniMax', patterns: [/minimax/iu] },
  { icon: 'zai', brandName: 'Z.AI', patterns: [/z-?ai|bigmodel|glm|zhipu/iu] },
  { icon: 'qwen', brandName: 'Qwen', patterns: [/qwen|alibaba|aliyun|dashscope|token-plan/iu] },
  { icon: 'bytedance', brandName: 'Volcengine', patterns: [/bytedance|volcengine|volces|doubao|ark\.cn/iu] },
  { icon: 'baidu', brandName: 'Baidu', patterns: [/baidu|qianfan|ernie/iu] },
  { icon: 'meta', brandName: 'Meta', patterns: [/^meta(?:[-_]|$)|llama/iu] },
  { icon: 'microsoft', brandName: 'Microsoft', patterns: [/microsoft/iu] },
  { icon: 'cohere', brandName: 'Cohere', patterns: [/cohere/iu] },
  { icon: 'perplexity', brandName: 'Perplexity', patterns: [/perplexity/iu] },
  { icon: 'siliconflow', brandName: 'SiliconFlow', patterns: [/siliconflow/iu] },
  { icon: 'ollama', brandName: 'Ollama', patterns: [/ollama/iu] },
  { icon: 'kilo', brandName: 'Kilo', patterns: [/\bkilo\b|kilocode/iu] },
  { icon: 'pollinations', brandName: 'Pollinations', patterns: [/pollinations/iu] },
  { icon: 'xai', brandName: 'xAI', patterns: [/^x-?ai$|grok|x\.ai/iu] },
  { icon: 'xiaomi', brandName: 'Xiaomi', patterns: [/xiaomi|mimo/iu] },
  { icon: 'mistral', brandName: 'Mistral', patterns: [/mistral/iu] },
  { icon: 'nvidia', brandName: 'NVIDIA', patterns: [/nvidia|nemotron/iu] },
  { icon: 'together', brandName: 'Together', patterns: [/together/iu] },
  { icon: 'fireworks', brandName: 'Fireworks', patterns: [/fireworks/iu] },
  { icon: 'groq', brandName: 'Groq', patterns: [/groq/iu] },
  { icon: 'azure', brandName: 'Azure OpenAI', patterns: [/azure/iu] },
  { icon: 'bedrock', brandName: 'Amazon Bedrock', patterns: [/bedrock|amazon/iu] },
  { icon: 'cloudflare', brandName: 'Cloudflare', patterns: [/cloudflare/iu] },
  { icon: 'vercel', brandName: 'Vercel', patterns: [/vercel/iu] },
  { icon: 'baseten', brandName: 'Baseten', patterns: [/baseten/iu] },
  { icon: 'cerebras', brandName: 'Cerebras', patterns: [/cerebras/iu] },
  { icon: 'huggingface', brandName: 'Hugging Face', patterns: [/huggingface|hf[-_]/iu] },
  { icon: 'copilot', brandName: 'GitHub Copilot', patterns: [/copilot/iu] },
  { icon: 'opencode', brandName: 'OpenCode', patterns: [/opencode/iu] },
  { icon: 'antling', brandName: 'Ant Ling', patterns: [/ant-?ling|inclusionai/iu] },
  { icon: 'stepfun', brandName: 'StepFun', patterns: [/stepfun|step-/iu] },
  { icon: 'tencent', brandName: 'Tencent', patterns: [/tencent|hunyuan|hy[34]/iu] },
  { icon: 'sensenova', brandName: 'SenseNova', patterns: [/sensenova|sensecore/iu] },
  { icon: 'scnet', brandName: '国家超算', patterns: [/scnet|超算/iu] },
  { icon: 'meituan', brandName: 'Meituan', patterns: [/meituan|longcat/iu] },
  { icon: 'liquid', brandName: 'Liquid AI', patterns: [/liquid/iu] },
  { icon: 'ibm', brandName: 'IBM', patterns: [/\bibm\b/iu] },
  { icon: 'generic', brandName: '', patterns: [] },
]

/** Resolve the icon (and optional brand name) for a configured provider. */
export function providerMeta(providerId: string, profile?: { readonly baseURL?: unknown }): ProviderVisual {
  const id = providerId.toLocaleLowerCase()
  const host = hostOf(profile?.baseURL)
  for (const rule of BRAND_RULES) {
    if (rule.patterns.length === 0) continue
    if (rule.patterns.some(pattern => pattern.test(id) || (host !== '' && pattern.test(host)))) {
      return { icon: rule.icon, brandName: rule.brandName === '' ? undefined : rule.brandName }
    }
  }
  return { icon: 'generic' }
}

/** A configured route reduced to the fields used by the provider browser. */
export interface ProviderRouteCard {
  id: string
  displayName: string
  baseURL?: unknown
  protocol?: unknown
  modelCount: number
}

/** One endpoint family; protocol-split routes stay together beneath its heading. */
export interface ProviderRouteGroup<T extends ProviderRouteCard> {
  key: string
  title: string
  routes: T[]
  modelCount: number
  protocols: string[]
}

/**
 * Group configured routes by endpoint hostname so Responses/Chat protocol branches remain one visual family.
 * Routes without a shared endpoint stay singleton groups and never collapse unrelated catalog providers.
 * @param routes Configured provider rows in their displayed order.
 * @returns Ordered endpoint families with aggregate model counts and distinct protocols.
 */
export function providerRouteGroups<T extends ProviderRouteCard>(routes: readonly T[]): ProviderRouteGroup<T>[] {
  const groups = new Map<string, ProviderRouteGroup<T>>()
  for (const route of routes) {
    const host = hostOf(route.baseURL)
    const key = host === '' ? 'route:' + route.id : 'endpoint:' + host
    const group = groups.get(key) ?? { key, title: host === '' ? route.displayName : host, routes: [], modelCount: 0, protocols: [] }
    group.routes.push(route)
    group.modelCount += route.modelCount
    if (typeof route.protocol === 'string' && route.protocol !== '' && !group.protocols.includes(route.protocol)) group.protocols.push(route.protocol)
    groups.set(key, group)
  }
  return [...groups.values()]
}

/** Return the short protocol label shown in provider headings. */
export function providerProtocolLabel(protocol: string): 'Responses' | 'Chat' | 'Messages' | 'GenAI' | string {
  if (protocol === 'openai-responses') return 'Responses'
  if (protocol === 'openai-completions') return 'Chat'
  if (protocol === 'anthropic-messages') return 'Messages'
  if (protocol === 'google-generative-ai') return 'GenAI'
  return protocol
}

/** Return the wire path appended to a versioned API base URL. */
export function providerProtocolEndpoint(protocol: string): '/chat/completions' | '/responses' | '/messages' | '/models/:streamGenerateContent' | string {
  if (protocol === 'openai-completions') return '/chat/completions'
  if (protocol === 'openai-responses') return '/responses'
  if (protocol === 'anthropic-messages') return '/messages'
  if (protocol === 'google-generative-ai') return '/models/:streamGenerateContent'
  return protocol
}

function hostOf(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') return ''
  try {
    return new URL(value).hostname
  } catch {
    return value.toLocaleLowerCase()
  }
}
