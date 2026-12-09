// Vendor facts for the model preset registry, read from each vendor's own
// documentation on 2026-12-09 and cross-checked against live requests. Every
// row cites the page its numbers came from; nothing here is recalled from
// memory. The registry builder (.agents/scripts/build-presets.mjs) treats these
// rows as the top authority and fills everything else from live catalogs.
//
// `dialect` is how the vendor's OpenAI-compatible endpoint switches and scales
// thinking — the shape a relay has to forward for the levels to mean anything:
//   format  pi-ai `compat.thinkingFormat`; undefined = plain `reasoning_effort`
//   effort  whether `reasoning_effort` scales thinking on top of the switch
//   compat  the remaining pi-ai compat switches of the vendor's own endpoint
// `off` says how thinking is switched off: 'disabled' through the thinking
// switch (`thinking.type: disabled` / `enable_thinking: false`), 'none' through
// the effort value `none`, false when the model always thinks.

export const LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']

const OPENAI = 'https://developers.openai.com/api/docs/models'
const CLAUDE = 'https://platform.claude.com/docs/en/models/overview'
const KIMI = 'https://platform.kimi.com/docs/api/models-overview.md'
const GLM = 'https://docs.bigmodel.cn/cn/guide/start/model-overview'
const SENSE = 'https://platform.sensenova.cn/docs'
const ARK = 'https://docs.volcengine.com/docs/82379/1330310'

const ALL = ['low', 'medium', 'high', 'xhigh', 'max']
const LOW_HIGH = ['low', 'medium', 'high']

/** Display names of the verified models, spelled the way the vendor spells them. */
const NAMES = {
  'deepseek-flash': 'DeepSeek V4.1 Flash', 'deepseek-v4-pro': 'DeepSeek V4 Pro',
  'glm-5': 'GLM-5', 'glm-5-turbo': 'GLM-5 Turbo', 'glm-5.1': 'GLM-5.1', 'glm-5.2': 'GLM-5.2', 'glm-5.3': 'GLM-5.3', 'glm-5.3-flash': 'GLM-5.3 Flash', 'glm-5.4': 'GLM-5.4',
  'kimi-k3.1-pro': 'Kimi K3.1 Pro', 'kimi-k3': 'Kimi K3', 'kimi-k2.7-code': 'Kimi K2.7 Code', 'kimi-k2.6': 'Kimi K2.6',
  'qwen4-max': 'Qwen4 Max', 'qwen4-35b-a3b': 'Qwen4 35B A3B', 'qwen3.8-max': 'Qwen3.8 Max', 'qwen3.8-flash': 'Qwen3.8 Flash', 'qwen3.8-27b': 'Qwen3.8 27B', 'qwen3.8-2.4t-a95b': 'Qwen3.8 2.4T A95B',
  'qwen3.7-max': 'Qwen3.7 Max', 'qwen3.7-plus': 'Qwen3.7 Plus', 'qwen3.7-flash': 'Qwen3.7 Flash', 'qwen3.6-flash': 'Qwen3.6 Flash', 'qwen3.6-plus': 'Qwen3.6 Plus', 'qwen3.5-plus': 'Qwen3.5 Plus', 'qwen3.5-flash': 'Qwen3.5 Flash',
  'qwen-plus': 'Qwen Plus', 'qwen-flash': 'Qwen Flash',
  'sensenova-6.8-flash': 'SenseNova 6.8 Flash', 'sensenova-6.8-flash-lite': 'SenseNova 6.8 Flash Lite',
  'doubao-seed-2-1-pro-260915': 'Seed 2.1 Pro (260915)', 'doubao-seed-2-1-lite-260915': 'Seed 2.1 Lite (260915)', 'doubao-seed-2-1-pro-260628': 'Seed 2.1 Pro', 'doubao-seed-2-1-turbo-260628': 'Seed 2.1 Turbo', 'doubao-seed-2-0-lite-260428': 'Seed 2.0 Lite', 'doubao-seed-2-0-mini-260428': 'Seed 2.0 Mini',
  'hy3': 'Hunyuan Hy3', 'ernie-5.5-flash-preview': 'ERNIE 5.5 Flash Preview',
  'agnes-3.0-flash': 'Agnes 3.0 Flash', 'agnes-3.0-pro': 'Agnes 3.0 Pro', 'agnes-2.5-pro-beta': 'Agnes 2.5 Pro Beta', 'agnes-2.5-pro': 'Agnes 2.5 Pro', 'agnes-2.5-flash': 'Agnes 2.5 Flash', 'agnes-2.0-flash': 'Agnes 2.0 Flash',
  'MiniMax-M4': 'MiniMax M4', 'MiniMax-M3.1-Flash': 'MiniMax M3.1 Flash', 'MiniMax-M3': 'MiniMax M3',
  'mimo-v2.6-pro': 'MiMo V2.6 Pro', 'mimo-v2.6-flash': 'MiMo V2.6 Flash', 'mimo-v2.6-pro-ultraspeed': 'MiMo V2.6 Pro UltraSpeed', 'mimo-v2.5': 'MiMo V2.5', 'mimo-v2.5-pro': 'MiMo V2.5 Pro',
  'step-5': 'Step 5', 'step-5-preview': 'Step 5 Preview', 'step-3.7-flash': 'Step 3.7 Flash',
  'gemini-2.5-flash-lite': 'Gemini 2.5 Flash-Lite', 'gemini-2.5-flash': 'Gemini 2.5 Flash', 'gemini-2.5-pro': 'Gemini 2.5 Pro', 'gemini-3-flash': 'Gemini 3 Flash', 'gemini-3.1-flash-lite': 'Gemini 3.1 Flash-Lite', 'gemini-3.1-pro': 'Gemini 3.1 Pro',
  'gemini-3.5-flash-lite': 'Gemini 3.5 Flash-Lite', 'gemini-3.5-flash': 'Gemini 3.5 Flash', 'gemini-3.6-flash': 'Gemini 3.6 Flash', 'gemini-3.7-flash': 'Gemini 3.7 Flash', 'gemini-3.8-flash': 'Gemini 3.8 Flash',
  'gemini-4-argon': 'Gemini 4 Argon', 'gemini-4-carbon': 'Gemini 4 Carbon', 'gemini-4-neon': 'Gemini 4 Neon',
  'grok-4.3': 'Grok 4.3', 'grok-4.5': 'Grok 4.5', 'grok-4.6': 'Grok 4.6', 'grok-4.7': 'Grok 4.7',
  'nemotron-3-ultra-550b-a55b': 'Nemotron 3 Ultra 550B', 'nemotron-3.5-super-vl-120b-a12b': 'Nemotron 3.5 Super VL 120B', 'nemotron-3.5-lightning-30b-a3b': 'Nemotron 3.5 Lightning 30B', 'nemotron-3-nano-omni-30b-a3b-reasoning': 'Nemotron 3 Nano Omni 30B Reasoning',
  'mistral-small-2603': 'Mistral Small 4', 'muse-spark-1.3': 'Muse Spark 1.3', 'muse-wonder-1.0': 'Muse Wonder 1.0', 'inkling-2-small': 'Inkling 2 Small',
  'gpt-5.2': 'GPT-5.2', 'gpt-5.4': 'GPT-5.4', 'gpt-5.4-mini': 'GPT-5.4 Mini', 'gpt-5.4-nano': 'GPT-5.4 Nano', 'gpt-5.4-pro': 'GPT-5.4 Pro', 'gpt-5.5': 'GPT-5.5', 'gpt-5.5-pro': 'GPT-5.5 Pro',
  'gpt-5.6-sol': 'GPT-5.6 Sol', 'gpt-5.6-terra': 'GPT-5.6 Terra', 'gpt-5.6-luna': 'GPT-5.6 Luna', 'gpt-6.2-astra': 'GPT-6.2 Astra', 'gpt-6.2-sol': 'GPT-6.2 Sol', 'gpt-6.1-terra': 'GPT-6.1 Terra', 'gpt-6-luna': 'GPT-6 Luna',
  'gpt-5-mini': 'GPT-5 Mini', 'gpt-5-nano': 'GPT-5 Nano',
  'claude-opus-4-5': 'Claude Opus 4.5', 'claude-opus-4-6': 'Claude Opus 4.6', 'claude-opus-4-7': 'Claude Opus 4.7', 'claude-opus-4-8': 'Claude Opus 4.8', 'claude-opus-5': 'Claude Opus 5', 'claude-opus-5-5': 'Claude Opus 5.5',
  'claude-sonnet-4-5': 'Claude Sonnet 4.5', 'claude-sonnet-4-6': 'Claude Sonnet 4.6', 'claude-sonnet-5': 'Claude Sonnet 5', 'claude-sonnet-5-5': 'Claude Sonnet 5.5',
  'claude-haiku-4-5': 'Claude Haiku 4.5', 'claude-haiku-5-5': 'Claude Haiku 5.5', 'claude-fable-5': 'Claude Fable 5', 'claude-fable-5-1': 'Claude Fable 5.1', 'claude-fable-5-2': 'Claude Fable 5.2',
}

export const VENDORS = {
  deepseek: {
    label: 'DeepSeek',
    docs: 'https://api-docs.deepseek.com/quick_start/pricing/',
    match: /deepseek|^ds-r1$/iu,
    dialect: {
      format: 'deepseek',
      effort: true,
      compat: { maxTokensField: 'max_tokens', supportsStore: false, supportsDeveloperRole: false, requiresReasoningContentOnAssistantMessages: true },
    },
    models: [
      // Chat Completions: `thinking.type` enabled|disabled, `reasoning_effort` none|low|high|max.
      { id: 'deepseek-flash', also: ['deepseek-v4-flash', 'deepseek-v4-flash-vision-exp', 'DeepSeek-V4.1-Flash', 'DeepSeek-V4-Flash-0731'], contextWindow: 1000000, maxTokens: 393216, input: ['text', 'image'], levels: ['low', 'high', 'max'], off: 'disabled', source: 'https://api-docs.deepseek.com/quick_start/pricing/' },
      { id: 'deepseek-v4-pro', also: ['DeepSeek-V4-Pro', 'DeepSeek-V4-Pro-0813'], contextWindow: 1000000, maxTokens: 393216, input: ['text'], levels: ['high', 'max'], off: 'disabled', source: 'https://api-docs.deepseek.com/quick_start/pricing/' },
    ],
  },
  zhipu: {
    label: '智谱 GLM',
    docs: GLM,
    match: /glm|zhipu|bigmodel|z-?ai/iu,
    dialect: { format: 'zai', effort: true, compat: { maxTokensField: 'max_tokens', supportsStore: false } },
    models: [
      // `thinking.type` enabled|disabled; `reasoning_effort` from GLM-5.2 up.
      { id: 'glm-5', contextWindow: 200000, maxTokens: 131072, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: GLM },
      { id: 'glm-5-turbo', contextWindow: 200000, maxTokens: 131072, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: GLM },
      { id: 'glm-5.1', contextWindow: 200000, maxTokens: 131072, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: GLM },
      // low/medium act as high and xhigh as max, so only the distinct levels are offered.
      { id: 'glm-5.2', contextWindow: 1048576, maxTokens: 131072, input: ['text'], levels: ['high', 'max'], off: 'disabled', source: GLM },
      { id: 'glm-5.3', also: ['GLM-5.3'], contextWindow: 1048576, maxTokens: 131072, input: ['text'], levels: ['low', 'high', 'max'], off: false, source: GLM },
      { id: 'glm-5.3-flash', also: ['glm-5.3-flashx', 'glm-5.3-flashx-legal'], contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'high', 'max'], off: false, source: GLM },
      { id: 'glm-5.4', contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'high', 'max'], off: false, source: GLM },
    ],
  },
  kimi: {
    label: 'Moonshot Kimi',
    docs: KIMI,
    match: /kimi|moonshot/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      // K3 scales with a top-level `reasoning_effort` low|high|max and rejects `thinking`.
      { id: 'kimi-k3.1-pro', also: ['kimi-k3.1-pro-highspeed'], contextWindow: 1048576, maxTokens: 1048576, input: ['text', 'image'], levels: ['low', 'high', 'max'], off: false, source: KIMI },
      { id: 'kimi-k3', also: ['Kimi-K3'], contextWindow: 1048576, maxTokens: 1048576, input: ['text', 'image'], levels: ['low', 'high', 'max'], off: false, source: KIMI },
      // K2 switches with `thinking.type` and has no effort levels.
      { id: 'kimi-k2.7-code', also: ['kimi-k2.7-code-highspeed'], contextWindow: 262144, maxTokens: 262144, input: ['text', 'image'], levels: ['high'], format: 'deepseek', effort: false, off: false, source: KIMI },
      { id: 'kimi-k2.6', contextWindow: 262144, maxTokens: 262144, input: ['text', 'image'], levels: ['high'], format: 'deepseek', effort: false, off: 'disabled', source: KIMI },
    ],
  },
  qwen: {
    label: '通义千问',
    docs: 'https://help.aliyun.com/zh/model-studio/deep-thinking',
    match: /qwen/iu,
    dialect: { format: 'qwen', effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // Chat Completions: `enable_thinking` switches, `reasoning_effort` scales
      // where the model documents it; the aliases below collapse to distinct levels.
      { id: 'qwen4-max', also: ['qwen4-max-preview'], contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'high', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen4-35b-a3b', contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'high', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.8-max', also: ['qwen3.8-max-0902', 'qwen3.8-max-2026-09-02'], contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'medium', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.8-flash', contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'medium', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.8-27b', contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'medium', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.8-2.4t-a95b', contextWindow: 1000000, maxTokens: 131072, input: ['text'], levels: ['low', 'medium', 'xhigh'], off: false, source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.6-flash', also: ['qwen3.6-flash-2026-04-16'], contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['low', 'medium', 'xhigh'], off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions' },
      { id: 'qwen3.7-max', also: ['qwen3.7-max-2026-06-08'], contextWindow: 1000000, maxTokens: 131072, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.7-max' },
      { id: 'qwen3.7-plus', also: ['qwen3.7-plus-2026-05-26'], contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.7-plus' },
      { id: 'qwen3.7-flash', also: ['qwen3.7-flash-2026-07-15'], contextWindow: 1000000, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.7-flash' },
      { id: 'qwen3.6-plus', also: ['qwen3.6-plus-2026-04-02'], contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.6-plus' },
      { id: 'qwen3.5-plus', also: ['qwen3.5-plus-2026-04-20'], contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.5-plus' },
      { id: 'qwen3.5-flash', also: ['qwen3.5-flash-2026-02-23'], contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen3.5-flash' },
      { id: 'qwen-plus', also: ['qwen-plus-latest', 'qwen-plus-2025-12-01'], contextWindow: 1000000, maxTokens: 32768, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-plus' },
      { id: 'qwen-flash', also: ['qwen-flash-2025-07-28'], contextWindow: 1000000, maxTokens: 32768, input: ['text'], levels: ['high'], effort: false, off: 'disabled', source: 'https://help.aliyun.com/zh/model-studio/qwen-flash' },
    ],
  },
  sensenova: {
    label: '商汤日日新',
    docs: SENSE,
    match: /sensenova/iu,
    dialect: { format: 'deepseek', effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      { id: 'sensenova-6.8-flash', contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'], off: false, source: SENSE },
      { id: 'sensenova-6.8-flash-lite', contextWindow: 256000, maxTokens: 65536, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'max'], off: 'disabled', source: SENSE },
    ],
  },
  bytedance: {
    label: '火山方舟 Seed',
    docs: ARK,
    match: /doubao-seed|^seed-[0-9]|bytedance/iu,
    dialect: { format: 'deepseek', effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      // `thinking.type` enabled|disabled; effort minimal switches off, xhigh and max act as high.
      { id: 'doubao-seed-2-1-pro-260915', contextWindow: 1048576, maxTokens: 262144, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: 'disabled', source: ARK },
      { id: 'doubao-seed-2-1-lite-260915', contextWindow: 1048576, maxTokens: 262144, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: 'disabled', source: ARK },
      { id: 'doubao-seed-2-1-pro-260628', also: ['seed-2.1-pro', 'doubao-seed-2.1-pro'], contextWindow: 262144, maxTokens: 262144, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: 'disabled', source: ARK },
      { id: 'doubao-seed-2-1-turbo-260628', also: ['seed-2.1-turbo'], contextWindow: 262144, maxTokens: 262144, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: 'disabled', source: ARK },
      { id: 'doubao-seed-2-0-lite-260428', contextWindow: 262144, maxTokens: 131072, input: ['text', 'image'], levels: LOW_HIGH, off: 'disabled', source: ARK },
      { id: 'doubao-seed-2-0-mini-260428', contextWindow: 262144, maxTokens: 131072, input: ['text', 'image'], levels: LOW_HIGH, off: 'disabled', source: ARK },
    ],
  },
  tencent: {
    label: '腾讯混元',
    docs: 'https://cloud.tencent.com/document/product/1823/132252',
    match: /^hy[34]$|hunyuan|tencent/iu,
    dialect: { format: 'deepseek', effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      { id: 'hy3', also: ['hy3-preview'], contextWindow: 256000, maxTokens: 131072, input: ['text'], levels: ['low', 'high'], off: 'disabled', source: 'https://cloud.tencent.com/document/product/1823/132252' },
    ],
  },
  baidu: {
    label: '百度文心',
    docs: 'https://cloud.baidu.com/doc/qianfan/s/rmh4stp0j',
    match: /ernie|baidu|qianfan/iu,
    dialect: { format: 'deepseek', effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      { id: 'ernie-5.5-flash-preview', contextWindow: 1000000, maxTokens: 1000000, input: ['text'], levels: LOW_HIGH, off: 'disabled', source: 'https://cloud.baidu.com/doc/qianfan/s/rmh4stp0j' },
    ],
  },
  agnes: {
    label: 'Agnes AI',
    docs: 'https://wiki.agnes-ai.com/en/docs/',
    match: /agnes/iu,
    dialect: { format: 'qwen-chat-template', effort: false, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // Chat Completions switch thinking with `chat_template_kwargs.enable_thinking`.
      { id: 'agnes-3.0-flash', contextWindow: 524288, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
      { id: 'agnes-3.0-pro', contextWindow: 1000000, maxTokens: 262144, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
      { id: 'agnes-2.5-pro-beta', contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
      { id: 'agnes-2.5-pro', contextWindow: 1000000, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
      { id: 'agnes-2.5-flash', contextWindow: 524288, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
      { id: 'agnes-2.0-flash', contextWindow: 262144, maxTokens: 65536, input: ['text'], levels: ['high'], off: 'disabled', source: 'https://wiki.agnes-ai.com/en/docs/' },
    ],
  },
  minimax: {
    label: 'MiniMax',
    docs: 'https://platform.minimax.io/docs/api-reference/text-chat-openai.md',
    match: /minimax/iu,
    // Depth is a plain `reasoning_effort`; no `thinking` object needs sending,
    // and the current models reject `thinking.type: disabled`.
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      { id: 'MiniMax-M4', also: ['minimax-m4'], contextWindow: 1000000, maxTokens: 262144, input: ['text', 'image'], levels: ALL, off: false, source: 'https://platform.minimax.io/docs/api-reference/text-chat-openai.md' },
      { id: 'MiniMax-M3.1-Flash', also: ['minimax-m3.1-flash'], contextWindow: 1000000, maxTokens: 524288, input: ['text', 'image'], levels: ALL, off: false, source: 'https://platform.minimax.io/docs/api-reference/text-chat-openai.md' },
      { id: 'MiniMax-M3', also: ['minimax-m3'], contextWindow: 1000000, maxTokens: 524288, input: ['text', 'image'], levels: ['high'], effort: false, off: false, source: 'https://platform.minimax.io/docs/guides/text-generation.md' },
    ],
  },
  xiaomi: {
    label: '小米 MiMo',
    docs: 'https://mimo.mi.com/docs/en-US/quick-start/usage-guide/text-generation/deep-thinking',
    match: /mimo|xiaomi/iu,
    dialect: { format: 'deepseek', effort: false, compat: { maxTokensField: 'max_completion_tokens', requiresReasoningContentOnAssistantMessages: true } },
    models: [
      // `thinking.type` enabled|disabled is the only control; no effort parameter exists.
      { id: 'mimo-v2.6-pro', also: ['MiMo-V2.6-Pro'], contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://mimo.mi.com/docs/en-US/quick-start/summary/model' },
      { id: 'mimo-v2.6-flash', contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://mimo.mi.com/docs/en-US/quick-start/summary/model' },
      { id: 'mimo-v2.6-pro-ultraspeed', contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://mimo.mi.com/docs/en-US/quick-start/summary/model' },
      { id: 'mimo-v2.5', also: ['MiMo-V2.5'], contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['high'], off: 'disabled', source: 'https://mimo.mi.com/docs/en-US/updates/deprecate' },
      { id: 'mimo-v2.5-pro', also: ['MiMo-V2.5-Pro'], contextWindow: 1048576, maxTokens: 131072, input: ['text'], levels: ['high'], off: 'disabled', source: 'https://mimo.mi.com/docs/en-US/updates/deprecate' },
    ],
  },
  stepfun: {
    label: '阶跃星辰 Step',
    docs: 'https://platform.stepfun.com/docs/zh/guides/developer/reasoning.md',
    match: /stepfun|^step-[0-9]/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // `reasoning_effort` is the only control; nothing switches thinking off.
      { id: 'step-5', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ALL, off: false, source: 'https://platform.stepfun.com/docs/zh/guides/models/step-5.md' },
      { id: 'step-5-preview', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: false, source: 'https://platform.stepfun.com/docs/zh/guides/models/step-5-preview.md' },
      { id: 'step-3.7-flash', input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: false, source: 'https://platform.stepfun.com/docs/zh/guides/models/step-3.7-flash.md' },
    ],
  },
  google: {
    label: 'Google Gemini',
    docs: 'https://aistudio.google.com/docs/openai.md',
    match: /gemini/iu,
    // OpenAI-compatible endpoint: a top-level `reasoning_effort` maps onto `thinking_level`.
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      { id: 'gemini-2.5-flash-lite', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: 'https://aistudio.google.com/docs/models/gemini-2.5-flash-lite.md' },
      { id: 'gemini-2.5-flash', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: 'https://aistudio.google.com/docs/models/gemini-2.5-flash.md' },
      { id: 'gemini-2.5-pro', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: 'https://aistudio.google.com/docs/models/gemini-2.5-pro.md' },
      // Gemini 3 and 4 never switch thinking off; `minimal` errors on the models that omit it.
      { id: 'gemini-3-flash', also: ['gemini-3-flash-preview'], contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-3-flash-preview.md' },
      { id: 'gemini-3.1-flash-lite', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.1-flash-lite.md' },
      { id: 'gemini-3.1-pro', also: ['gemini-3.1-pro-preview', 'gemini-3.1-pro-preview-thinking'], contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.1-pro-preview.md' },
      { id: 'gemini-3.5-flash-lite', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.5-flash-lite.md' },
      { id: 'gemini-3.5-flash', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.5-flash.md' },
      { id: 'gemini-3.6-flash', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.6-flash.md' },
      { id: 'gemini-3.7-flash', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.7-flash.md' },
      { id: 'gemini-3.8-flash', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://aistudio.google.com/docs/models/gemini-3.8-flash.md' },
      { id: 'gemini-4-argon', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://aistudio.google.com/docs/models/gemini-4-argon.md' },
      { id: 'gemini-4-carbon', contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://aistudio.google.com/docs/models/gemini-4-carbon.md' },
      { id: 'gemini-4-neon', also: ['gemini-4-hydrogen'], contextWindow: 1048576, maxTokens: 65536, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: false, source: 'https://aistudio.google.com/docs/models/gemini-4-neon.md' },
    ],
  },
  xai: {
    label: 'xAI Grok',
    docs: 'https://docs.grok.com/developers/models.md',
    match: /grok|x-?ai/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      // Chat Completions: a top-level `reasoning_effort`; `none` only exists on Grok 4.3.
      { id: 'grok-4.3', also: ['grok-4', 'grok-4-fast', 'grok-4.1-fast', 'grok-4.2', 'grok-5', 'grok-5.1', 'grok-latest'], contextWindow: 1048576, input: ['text', 'image'], levels: ['low', 'medium', 'high'], off: 'none', source: 'https://docs.grok.com/developers/model-capabilities/text/reasoning.md' },
      { id: 'grok-4.5', contextWindow: 500000, input: ['text', 'image'], levels: LOW_HIGH, off: false, source: 'https://docs.grok.com/developers/model-capabilities/text/reasoning.md' },
      { id: 'grok-4.6', contextWindow: 500000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: false, source: 'https://docs.grok.com/developers/model-capabilities/text/reasoning.md' },
      { id: 'grok-4.7', contextWindow: 500000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: false, source: 'https://docs.grok.com/developers/grok-4-7.md' },
    ],
  },
  nvidia: {
    label: 'NVIDIA Nemotron',
    docs: 'https://build.nvidia.com/llms.txt',
    match: /nemotron/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // Hosted on integrate.api.nvidia.com: some models take `reasoning_effort`, others only `chat_template_kwargs.enable_thinking`.
      { id: 'nemotron-3-ultra-550b-a55b', contextWindow: 1048576, maxTokens: 32768, input: ['text'], levels: ['medium', 'high'], off: 'none', source: 'https://build.nvidia.com/qc69jvmznzxy/nemotron-3-ultra-550b-a55b' },
      { id: 'nemotron-3.5-super-vl-120b-a12b', also: ['nemotron-3.5-super-vl'], contextWindow: 262144, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'high'], off: 'none', source: 'https://build.nvidia.com/qc69jvmznzxy/nemotron-3.5-super-vl-120b-a12b' },
      { id: 'nemotron-3.5-lightning-30b-a3b', also: ['nemotron-3.5-lightning'], contextWindow: 1048576, maxTokens: 32768, input: ['text'], levels: ['high'], format: 'qwen-chat-template', effort: false, off: false, source: 'https://build.nvidia.com/qc69jvmznzxy/nemotron-3.5-lightning-30b-a3b' },
      { id: 'nemotron-3-nano-omni-30b-a3b-reasoning', contextWindow: 262144, maxTokens: 65536, input: ['text', 'image'], levels: ['high'], format: 'qwen-chat-template', effort: false, off: 'disabled', source: 'https://build.nvidia.com/qc69jvmznzxy/nemotron-3-nano-omni-30b-a3b-reasoning' },
    ],
  },
  mistral: {
    label: 'Mistral',
    docs: 'https://docs.mistral.ai/getting-started/models/models_overview',
    match: /mistral|codestral|ministral/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // `reasoning_effort` is `high` or `none` on Mistral Small 4 only.
      { id: 'mistral-small-2603', also: ['mistral-small-latest', 'mistral-small-4-0-26-03'], contextWindow: 262144, input: ['text', 'image'], levels: ['high'], off: 'none', source: 'https://docs.mistral.ai/inference/conversations/chat-completion' },
    ],
  },
  meta: {
    label: 'Meta Muse',
    docs: 'https://dev.meta.ai/docs/models.md',
    match: /muse-(spark|wonder|ember)|meta-llama/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      // Chat Completions: a top-level `reasoning_effort`; `none` is rejected.
      { id: 'muse-spark-1.3', also: ['muse-spark-1.2', 'muse-spark-1.1'], contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'], off: false, source: 'https://dev.meta.ai/docs/models.md' },
      { id: 'muse-wonder-1.0', contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'], off: false, source: 'https://dev.meta.ai/docs/models.md' },
    ],
  },
  thinkingmachines: {
    label: 'Thinking Machines Inkling',
    docs: 'https://tinker-docs.thinkingmachines.ai/tinker/models/models_and_pricing/index.md',
    match: /inkling/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      { id: 'inkling-2-small', also: ['thinkingmachines/inkling-2-small', 'Inkling-2-Small'], contextWindow: 1048576, maxTokens: 131072, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh', 'max'], off: 'none', source: 'https://tinker-docs.thinkingmachines.ai/cookbook/inkling/thinking-effort/index.md' },
    ],
  },
  openai: {
    label: 'OpenAI',
    docs: OPENAI,
    match: /^gpt-|^o[134](?:-|$)|^chatgpt|openai/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_completion_tokens' } },
    models: [
      // Chat Completions: `reasoning_effort`; the model page lists what each model accepts.
      { id: 'gpt-5.2', also: ['gpt-5.2-2025-12-11'], contextWindow: 400000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: 'none', source: `${OPENAI}/gpt-5.2` },
      { id: 'gpt-5.4', also: ['gpt-5.4-2026-03-05'], contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: 'none', source: `${OPENAI}/gpt-5.4` },
      { id: 'gpt-5.4-mini', also: ['gpt-5.4-mini-2026-03-17'], contextWindow: 400000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: 'none', source: `${OPENAI}/gpt-5.4-mini` },
      { id: 'gpt-5.4-nano', also: ['gpt-5.4-nano-2026-03-17'], contextWindow: 400000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: 'none', source: `${OPENAI}/gpt-5.4-nano` },
      { id: 'gpt-5.4-pro', also: ['gpt-5.4-pro-2026-03-05'], contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['medium', 'high', 'xhigh'], off: false, source: `${OPENAI}/gpt-5.4-pro` },
      { id: 'gpt-5.5', also: ['gpt-5.5-2026-04-23'], contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh'], off: 'none', source: `${OPENAI}/gpt-5.5` },
      { id: 'gpt-5.5-pro', also: ['gpt-5.5-pro-2026-04-23'], contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['medium', 'high', 'xhigh'], off: false, source: `${OPENAI}/gpt-5.5-pro` },
      { id: 'gpt-5.6-sol', also: ['gpt-5.6'], contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: `${OPENAI}/gpt-5.6-sol` },
      { id: 'gpt-5.6-terra', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: `${OPENAI}/gpt-5.6-terra` },
      { id: 'gpt-5.6-luna', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: `${OPENAI}/gpt-5.6-luna` },
      { id: 'gpt-6.2-astra', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: `${OPENAI}/gpt-6.2-astra` },
      { id: 'gpt-6.2-sol', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: `${OPENAI}/gpt-6.2-sol` },
      { id: 'gpt-6.1-terra', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh', 'max'], off: 'none', source: `${OPENAI}/gpt-6.1-terra` },
      { id: 'gpt-6-luna', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'xhigh', 'max'], off: 'none', source: `${OPENAI}/gpt-6-luna` },
      { id: 'gpt-5-mini', also: ['gpt-5-mini-2025-08-07'], contextWindow: 400000, maxTokens: 128000, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: `${OPENAI}/gpt-5-mini` },
      { id: 'gpt-5-nano', also: ['gpt-5-nano-2025-08-07'], contextWindow: 400000, maxTokens: 128000, input: ['text', 'image'], levels: ['minimal', 'low', 'medium', 'high'], off: false, source: `${OPENAI}/gpt-5-nano` },
    ],
  },
  anthropic: {
    label: 'Anthropic Claude',
    docs: CLAUDE,
    match: /claude|anthropic/iu,
    dialect: { format: undefined, effort: true, compat: { maxTokensField: 'max_tokens' } },
    models: [
      // `output_config.effort` on Messages; OpenAI-compatible gateways take it as `reasoning_effort`.
      { id: 'claude-opus-4-5', also: ['claude-opus-4-5-20251101'], contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: CLAUDE },
      { id: 'claude-opus-4-6', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'max'], off: 'none', source: CLAUDE },
      { id: 'claude-opus-4-7', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: CLAUDE },
      { id: 'claude-opus-4-8', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: CLAUDE },
      { id: 'claude-opus-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: CLAUDE },
      { id: 'claude-opus-5-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: CLAUDE },
      { id: 'claude-sonnet-4-5', also: ['claude-sonnet-4-5-20250929'], contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: CLAUDE },
      { id: 'claude-sonnet-4-6', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ['low', 'medium', 'high', 'max'], off: 'none', source: CLAUDE },
      { id: 'claude-sonnet-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: CLAUDE },
      { id: 'claude-sonnet-5-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: CLAUDE },
      { id: 'claude-haiku-4-5', also: ['claude-haiku-4-5-20251001'], contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'], levels: LOW_HIGH, off: 'none', source: CLAUDE },
      { id: 'claude-haiku-5-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: 'none', source: CLAUDE },
      { id: 'claude-fable-5', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: CLAUDE },
      { id: 'claude-fable-5-1', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: CLAUDE },
      { id: 'claude-fable-5-2', contextWindow: 1000000, maxTokens: 128000, input: ['text', 'image'], levels: ALL, off: false, source: CLAUDE },
    ],
  },
}

/** The vendor a model id or display name belongs to, by the most specific pattern first. */
export function matchVendor(...parts) {
  const text = parts.filter(part => typeof part === 'string').join(' ')
  for (const [id, vendor] of Object.entries(VENDORS)) {
    if (vendor.match.test(text)) return id
  }
  return undefined
}

/** The display name of a verified model. */
export const displayNameOf = model => NAMES[model.id] ?? model.id

/** The vendor a catalog provider id serves when it is that vendor's own endpoint. */
export const PROVIDER_VENDOR = {
  deepseek: 'deepseek',
  zai: 'zhipu',
  'zai-coding-cn': 'zhipu',
  zhipuai: 'zhipu',
  moonshotai: 'kimi',
  'moonshotai-cn': 'kimi',
  'kimi-coding': 'kimi',
  minimax: 'minimax',
  'minimax-cn': 'minimax',
  xiaomi: 'xiaomi',
  openai: 'openai',
  'openai-codex': 'openai',
  anthropic: 'anthropic',
  google: 'google',
  'google-vertex': 'google',
  xai: 'xai',
  bytedance: 'bytedance',
  volcengine: 'bytedance',
  sensenova: 'sensenova',
  agnes: 'agnes',
  stepfun: 'stepfun',
  'stepfun-ai': 'stepfun',
  tencent: 'tencent',
  hunyuan: 'tencent',
  baidu: 'baidu',
  qianfan: 'baidu',
  alibaba: 'qwen',
  'alibaba-cn': 'qwen',
  dashscope: 'qwen',
  nvidia: 'nvidia',
  mistral: 'mistral',
  meta: 'meta',
  thinkingmachines: 'thinkingmachines',
}

/**
 * Build the level map DSH stores for one protocol from a model's levels and
 * off switch. The thinking-switch formats, OpenRouter, Responses, and Messages
 * all spell "off" themselves (DSH's `off: null`); plain `reasoning_effort`
 * only turns thinking off when the vendor's own `none` is sent.
 */
export function effortsFor(levels, off, protocol, dialect) {
  const seen = new Set((levels ?? []).filter(level => level !== 'off' && LEVELS.includes(level)))
  const offered = LEVELS.filter(level => level !== 'off' && seen.has(level))
  const map = {}
  if (off === 'disabled') map.off = null
  else if (off === 'none') map.off = protocol === 'openai-completions' && dialect?.format === undefined ? 'none' : null
  for (const level of offered) map[level] = level
  return offered.length === 0 ? undefined : map
}
