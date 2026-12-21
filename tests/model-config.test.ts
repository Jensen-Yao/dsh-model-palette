import { describe, expect, it } from 'vitest'
import {
  applyModelRenderLimit,
  applyMissingPresets,
  applyReasoningCompatibilityDefaults,
  applyReasoningDispatchDefaults,
  applyUniversalReasoningDefaults,
  applyUniversalReasoningToProvider,
  baseURLForProtocol,
  deriveCredentialRef,
  duplicateModelIds,
  duplicateModelTemplate,
  formatTokenCount,
  mergeDiscoveredModels,
  mergeDiscoveredModelsWithPresets,
  materializeProviderModels,
  nextProviderCopyId,
  providerCopyName,
  prefillFreeReasoningEfforts,
  nextProtocolBranchId,
  nextProtocolRouteId,
  repairProviderCompatibility,
  sanitizeProviderCompatForProtocol,
  ensureModelReasoning,
  hasUniversalReasoningEfforts,
  inputMode,
  importSelectedOpenRouterFreeModels,
  setCompatField,
  setEditableString,
  setInputModality,
  setInputMode,
  setReasoningEffort,
  setReasoningMode,
  splitProviderByProtocol,
  synchronizeOpenRouterFreeModels,
} from '../src/client/model-config.ts'
import { BUNDLED_PRESET_REGISTRY } from '../src/client/model-presets.ts'

describe('model configuration helpers', () => {
  it('derives portable credential refs', () => {
    expect(deriveCredentialRef('bank-of-ai')).toBe('BANK_OF_AI_API_KEY')
  })

  it('numbers a second route to the same vendor without overwriting an existing one', () => {
    expect(nextProviderCopyId('deepseek', ['deepseek'])).toBe('deepseek-2')
    expect(nextProviderCopyId('deepseek', ['deepseek', 'deepseek-2', 'deepseek-3'])).toBe('deepseek-4')
    expect(nextProviderCopyId('deepseek-2', ['deepseek', 'deepseek-2'])).toBe('deepseek-3')
    expect(nextProviderCopyId('deepseek-copy', ['deepseek', 'deepseek-copy'])).toBe('deepseek-2')
    expect(nextProviderCopyId('deepseeknnn', ['deepseeknnn'])).toBe('deepseeknnn-2')
    expect(nextProviderCopyId('gpt-4', ['gpt-4'])).toBe('gpt-4-2')
    expect(deriveCredentialRef('deepseek-2')).toBe('DEEPSEEK_2_API_KEY')
    expect(providerCopyName('DeepSeek', 'deepseek', 'deepseek-2', '{name} {n}')).toBe('DeepSeek 2')
    expect(providerCopyName('DeepSeek 2', 'deepseek-2', 'deepseek-3', '{name} {n}')).toBe('DeepSeek 3')
    expect(providerCopyName('GPT 4', 'gpt-4', 'gpt-4-2', '{name} {n}')).toBe('GPT 4 2')
    expect(providerCopyName('DeepSeek', 'deepseek', 'deepseek-copy', '{name} 副本')).toBe('DeepSeek 副本')
    expect(nextProtocolBranchId('bankofai', ['bankofai', 'bankofai-completions'])).toBe('bankofai-completions-2')
  })

  it('preserves intermediate spaces while typing free-text labels', () => {
    expect(setEditableString({}, 'displayName', 'DeepSeek ')).toEqual({ displayName: 'DeepSeek ' })
    expect(setEditableString({ displayName: 'DeepSeek' }, 'displayName', '')).toEqual({})
  })

  it('splits only Completions-only models while preserving route configuration and retry rules', () => {
    const result = splitProviderByProtocol({
      providerId: 'gateway',
      profile: {
        api: 'openai-completions',
        displayName: 'Gateway',
        baseURL: 'https://gateway.example/v1',
        apiKeyEnv: 'GATEWAY_API_KEY',
        defaultInput: ['text', 'image'],
        timeoutMs: 90_000,
        compat: { supportsDeveloperRole: true, maxTokensField: 'max_tokens' },
        models: [
          { id: 'gpt-response', contextWindow: 200_000, maxTokens: 20_000, compat: { supportsStrictMode: true, maxTokensField: 'max_tokens' } },
          { id: 'deepseek-chat-only', contextWindow: 128_000, maxTokens: 8_000, input: ['text'], reasoningEfforts: { high: 'high' } },
        ],
      },
      retry: { enabled: true, maxRetries: 7, models: { 'gpt-response': 2, 'deepseek-chat-only': 9, stale: 1 } },
      completionsOnlyIds: ['deepseek-chat-only'],
      existingProviderIds: ['gateway', 'gateway-completions'],
    })

    expect(result.responsesProviderId).toBe('gateway')
    expect(result.completionsProviderId).toBe('gateway-completions-2')
    expect(result.responsesProfile).toMatchObject({
      api: 'openai-responses',
      displayName: 'Gateway',
      baseURL: 'https://gateway.example/v1',
      apiKeyEnv: 'GATEWAY_API_KEY',
      defaultInput: ['text', 'image'],
      timeoutMs: 90_000,
      compat: { supportsDeveloperRole: true },
      models: [{ id: 'gpt-response', contextWindow: 200_000, maxTokens: 20_000, compat: { supportsStrictMode: true } }],
    })
    expect(result.completionsProfile).toMatchObject({
      api: 'openai-completions',
      displayName: 'Gateway Completions',
      baseURL: 'https://gateway.example/v1',
      apiKeyEnv: 'GATEWAY_API_KEY',
      compat: { supportsDeveloperRole: true, maxTokensField: 'max_tokens' },
      models: [{
        id: 'deepseek-chat-only', contextWindow: 128_000, maxTokens: 8_000, input: ['text'], reasoningEfforts: { high: 'high' },
        compat: expect.objectContaining({ thinkingFormat: 'deepseek', requiresReasoningContentOnAssistantMessages: true }),
      }],
    })
    expect(result.responsesRetry).toEqual({ enabled: true, maxRetries: 7, models: { 'gpt-response': 2, stale: 1 } })
    expect(result.completionsRetry).toEqual({ enabled: true, maxRetries: 7, models: { 'deepseek-chat-only': 9 } })
  })

  it('refuses a split that would leave no Responses-capable model', () => {
    expect(() => splitProviderByProtocol({
      providerId: 'gateway',
      profile: { api: 'openai-responses', models: [{ id: 'chat-only' }] },
      retry: { enabled: false, maxRetries: 0, models: {} },
      completionsOnlyIds: ['chat-only'],
      existingProviderIds: ['gateway'],
    })).toThrow('at least one Responses-capable model')
  })

  it('copies model parameters without copying the route identity', () => {
    expect(duplicateModelTemplate({ id: 'source', name: 'Source', contextWindow: 100, compat: { thinkingFormat: 'deepseek' } })).toEqual({
      contextWindow: 100,
      compat: { thinkingFormat: 'deepseek' },
    })
  })

  it('materializes catalog models without leaving incompatible overrides beside them', () => {
    expect(materializeProviderModels({
      api: 'openai-responses', modelOverrides: { gpt: { input: ['text'] } }, timeoutMs: 30_000,
    }, [{ id: 'gpt', input: ['text'], contextWindow: 200_000 }])).toEqual({
      api: 'openai-responses', timeoutMs: 30_000, models: [{ id: 'gpt', input: ['text'], contextWindow: 200_000 }],
    })
  })

  it('reports duplicate model ids after trimming', () => {
    expect(duplicateModelIds([{ id: 'same' }, { id: ' same ' }, { id: 'other' }])).toEqual(['same'])
  })

  it('preserves unrelated model fields while editing input and compatibility', () => {
    const model = { id: 'custom', reasoningEfforts: { high: 'high' }, compat: { maxTokensField: 'max_tokens' } }
    const withInput = setInputModality(model, 'image', true)
    const withCompat = setCompatField(withInput, 'supportsDeveloperRole', false)
    expect(withCompat).toEqual({
      id: 'custom',
      reasoningEfforts: { high: 'high' },
      input: ['image'],
      compat: { maxTokensField: 'max_tokens', supportsDeveloperRole: false },
    })
  })

  it('represents inherited, text, visual, and image-only input modes', () => {
    expect(inputMode({})).toBe('inherit')
    expect(inputMode(setInputMode({}, 'text'))).toBe('text')
    expect(inputMode(setInputMode({}, 'text-image'))).toBe('text-image')
    expect(inputMode(setInputMode({}, 'image'))).toBe('image')
    expect(setInputMode({ defaultInput: ['text', 'image'] }, 'inherit', 'defaultInput')).toEqual({})
  })

  it('repairs DeepSeek reasoning replay compatibility for custom OpenAI gateways', () => {
    const result = repairProviderCompatibility({
      api: 'openai-completions',
      models: [{ id: 'deepseek-v4-flash' }],
    })
    expect(result).toMatchObject({ changed: true, repairedModels: ['deepseek-v4-flash'] })
    expect(result.profile.models).toEqual([{
      id: 'deepseek-v4-flash',
      compat: {
        thinkingFormat: 'deepseek',
        requiresReasoningContentOnAssistantMessages: true,
        supportsDeveloperRole: false,
      },
    }])
  })

  it('repairs DeepSeek compatibility inside catalog modelOverrides', () => {
    const result = repairProviderCompatibility({
      api: 'openai-completions',
      modelOverrides: { 'deepseek-v4': { reasoningEfforts: { high: 'high' } } },
    })
    expect(result).toMatchObject({ changed: true, repairedModels: ['deepseek-v4'] })
    expect(result.profile.modelOverrides).toEqual({
      'deepseek-v4': {
        reasoningEfforts: { high: 'high' },
        compat: {
          thinkingFormat: 'deepseek',
          requiresReasoningContentOnAssistantMessages: true,
          supportsDeveloperRole: false,
        },
      },
    })
  })

  it('repairs an explicitly marked DeepSeek dialect even when the model id is a gateway alias', () => {
    const result = applyReasoningCompatibilityDefaults('openai-completions', {
      id: 'v4-flash',
      compat: { thinkingFormat: 'deepseek' },
    })
    expect(result).toEqual({
      changed: true,
      model: {
        id: 'v4-flash',
        compat: {
          thinkingFormat: 'deepseek',
          requiresReasoningContentOnAssistantMessages: true,
          supportsDeveloperRole: false,
        },
      },
    })
  })

  it('does not rewrite ordinary models or explicit compatibility choices', () => {
    expect(repairProviderCompatibility({
      api: 'openai-completions',
      models: [{ id: 'gpt-5.6' }],
    }).changed).toBe(false)
    expect(repairProviderCompatibility({
      api: 'openai-completions',
      models: [{ id: 'deepseek-v4-flash', compat: { thinkingFormat: 'openai' } }],
    }).changed).toBe(false)
    expect(applyReasoningCompatibilityDefaults('openai-responses', { id: 'deepseek-v4-flash' })).toEqual({
      changed: false,
      model: { id: 'deepseek-v4-flash' },
    })
  })

  it('keeps manual values while filling only missing DeepSeek fields', () => {
    const result = applyReasoningCompatibilityDefaults('openai-completions', {
      id: 'deepseek-v4-flash',
      compat: { supportsDeveloperRole: true, requiresReasoningContentOnAssistantMessages: false },
    })
    expect(result.model).toEqual({
      id: 'deepseek-v4-flash',
      compat: {
        supportsDeveloperRole: true,
        requiresReasoningContentOnAssistantMessages: false,
        thinkingFormat: 'deepseek',
      },
    })
  })

  it('enables every reasoning level with provider-aware compatibility defaults', () => {
    const deepseek = applyUniversalReasoningDefaults('bankofai', {
      api: 'openai-completions', baseURL: 'https://api.bankofai.example/v1',
    }, { id: 'deepseek-v4-flash' })
    expect(hasUniversalReasoningEfforts(deepseek)).toBe(true)
    expect(deepseek.compat).toEqual({
      thinkingFormat: 'deepseek',
      supportsReasoningEffort: true,
      requiresReasoningContentOnAssistantMessages: true,
      supportsDeveloperRole: false,
    })

    const openrouter = applyUniversalReasoningDefaults('openrouter', {
      api: 'openai-completions', baseURL: 'https://openrouter.ai/api/v1',
    }, { id: 'openai/gpt-test' })
    expect(openrouter.compat).toEqual({ thinkingFormat: 'openrouter' })
  })

  it('adds provider dispatch compatibility without replacing preset effort maps', () => {
    const result = applyReasoningDispatchDefaults('qwen-token-plan', {
      api: 'openai-completions', baseURL: 'https://example.com/v1',
    }, { id: 'qwen3.7-plus', reasoningEfforts: { high: 'HIGH' } })
    expect(result).toEqual({
      id: 'qwen3.7-plus',
      reasoningEfforts: { high: 'HIGH' },
      compat: { thinkingFormat: 'qwen', supportsReasoningEffort: false },
    })
  })

  it('supports inherit, disabled, all, and manual reasoning maps', () => {
    const all = setReasoningMode({ id: 'gpt' }, 'all')
    expect(hasUniversalReasoningEfforts(all)).toBe(true)
    expect(setReasoningMode(all, 'disabled').reasoningEfforts).toBe(false)
    expect(setReasoningMode(all, 'inherit')).toEqual({ id: 'gpt' })
    expect(setReasoningEffort({ id: 'gpt' }, 'high', true, 'high-plus')).toEqual({
      id: 'gpt', reasoningEfforts: { high: 'high-plus' },
    })
  })

  it('updates declared models and inherited catalog overrides', () => {
    const declared = applyUniversalReasoningToProvider('custom', {
      api: 'openai-responses', models: [{ id: 'gpt-custom' }, { id: 'other', reasoningEfforts: false }],
    })
    expect(declared.changed).toBe(2)
    expect((declared.profile.models as Array<Record<string, unknown>>).every(hasUniversalReasoningEfforts)).toBe(true)

    const inherited = ensureModelReasoning('openai', { api: 'openai-responses' }, 'gpt-5.6')
    expect(inherited.changed).toBe(true)
    expect(inherited.profile.modelOverrides).toEqual({
      'gpt-5.6': { reasoningEfforts: expect.objectContaining({ off: null, minimal: 'minimal', max: 'max' }) },
    })
  })

  it('fills only exact preset matches', () => {
    const result = applyMissingPresets([
      { id: 'gpt-5.6-sol' },
      { id: 'gpt-5.6-sol-openai-compact' },
    ], BUNDLED_PRESET_REGISTRY.presets)
    expect(result.applied).toBe(1)
    expect(result.models[0]).toMatchObject({ contextWindow: 1050000, maxTokens: 128000 })
    expect(result.models[1]).toEqual({ id: 'gpt-5.6-sol-openai-compact' })
  })

  it('applies presets in the dialect of the route they sit on', () => {
    const native = applyMissingPresets([{ id: 'deepseek-v4-pro' }], BUNDLED_PRESET_REGISTRY.presets, { protocol: 'openai-completions' })
    expect(native.models[0]).toMatchObject({
      contextWindow: 1000000,
      reasoningEfforts: { off: null, high: 'high', max: 'max' },
      compat: { thinkingFormat: 'deepseek', supportsReasoningEffort: true },
    })
    const viaRouter = applyMissingPresets([{ id: 'deepseek/deepseek-v4-pro' }], BUNDLED_PRESET_REGISTRY.presets, { protocol: 'openai-completions', openRouter: true })
    expect(viaRouter.models[0]).toMatchObject({ reasoningEfforts: { off: null, xhigh: 'xhigh', high: 'high' }, compat: { thinkingFormat: 'openrouter' } })
    const responses = applyMissingPresets([{ id: 'deepseek-v4-pro' }], BUNDLED_PRESET_REGISTRY.presets, { protocol: 'openai-responses' })
    expect(responses.models[0]).toMatchObject({ reasoningEfforts: { off: null, high: 'high', max: 'max' } })
    expect(responses.models[0]?.compat).toBeUndefined()
  })

  it('enables the levels a known model actually offers instead of all seven', () => {
    const profile = { api: 'openai-completions', baseURL: 'https://relay.example/v1' }
    const glm = applyUniversalReasoningDefaults('relay', profile, { id: 'glm-5.3' }, BUNDLED_PRESET_REGISTRY.presets)
    // GLM-5.3 always thinks and takes low/high/max.
    expect(glm.reasoningEfforts).toEqual({ low: 'low', high: 'high', max: 'max' })
    expect(glm.compat).toMatchObject({ thinkingFormat: 'zai' })
    const seven = { off: null, minimal: 'minimal', low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: 'max' }
    expect(applyUniversalReasoningDefaults('relay', profile, { id: 'mystery-model' }, BUNDLED_PRESET_REGISTRY.presets).reasoningEfforts).toEqual(seven)
    expect(applyUniversalReasoningDefaults('relay', profile, { id: 'glm-5.3' }).reasoningEfforts).toEqual(seven)
  })

  it('merges provider discovery without discarding manual configuration', () => {
    const result = mergeDiscoveredModels([
      { id: 'known', contextWindow: 100, compat: { thinkingFormat: 'deepseek' } },
    ], [
      { id: 'known', name: 'Known', contextWindow: 200, maxTokens: 50, input: ['text', 'image'] },
      { id: 'new', contextWindow: 300, input: ['text'] },
    ])
    expect(result).toMatchObject({ added: 1, enriched: 1 })
    expect(result.models[0]).toEqual({
      id: 'known', contextWindow: 100, maxTokens: 50, name: 'Known', input: ['text', 'image'], compat: { thinkingFormat: 'deepseek' },
    })
    expect(result.models[1]).toEqual({ id: 'new', contextWindow: 300, input: ['text'] })
  })

  it('fills missing discovered capacities from exact presets automatically', () => {
    const result = mergeDiscoveredModelsWithPresets([], [
      { id: 'gpt-5.6-sol', name: 'Gateway GPT' },
    ], BUNDLED_PRESET_REGISTRY.presets)
    expect(result).toMatchObject({ added: 1, enriched: 0, presetsApplied: 1 })
    expect(result.models[0]).toMatchObject({
      id: 'gpt-5.6-sol', name: 'Gateway GPT', contextWindow: 1050000, maxTokens: 128000, input: ['text', 'image'],
    })
  })

  it('synchronizes current OpenRouter free variants and removes expired ones', () => {
    const result = synchronizeOpenRouterFreeModels([
      { id: 'paid/model', contextWindow: 10 },
      { id: 'old/free:free', contextWindow: 20 },
      { id: 'live/model:free', compat: { thinkingFormat: 'openrouter' } },
    ], [
      { id: 'live/model:free', name: 'Live', contextWindow: 100, maxTokens: 40, input: ['text', 'image'] },
      { id: 'new/model:free', contextWindow: 200, input: ['text'] },
    ])
    expect(result).toMatchObject({ added: 1, enriched: 1, removed: 1 })
    expect(result.models).toEqual([
      { id: 'paid/model', contextWindow: 10 },
      { id: 'live/model:free', name: 'Live', contextWindow: 100, maxTokens: 40, input: ['text', 'image'], compat: { thinkingFormat: 'openrouter' } },
      { id: 'new/model:free', contextWindow: 200, input: ['text'] },
    ])
  })

  it('imports only selected OpenRouter free variants without removing other models', () => {
    const result = importSelectedOpenRouterFreeModels([
      { id: 'paid/model', contextWindow: 10 },
      { id: 'old/free:free', contextWindow: 20 },
      { id: 'live/model:free', compat: { thinkingFormat: 'openrouter' } },
    ], [
      { id: 'live/model:free', name: 'Live', contextWindow: 100, maxTokens: 40, input: ['text', 'image'] },
      { id: 'new/model:free', contextWindow: 200, input: ['text'] },
    ], ['live/model:free'])
    expect(result).toMatchObject({ added: 0, enriched: 1 })
    expect(result.models).toEqual([
      { id: 'paid/model', contextWindow: 10 },
      { id: 'old/free:free', contextWindow: 20 },
      { id: 'live/model:free', name: 'Live', contextWindow: 100, maxTokens: 40, input: ['text', 'image'], compat: { thinkingFormat: 'openrouter' } },
    ])
  })
})

describe('capacity badges and render limit', () => {
  it('formats token counts as compact badges', () => {
    expect(formatTokenCount(1_050_000)).toBe('1.05M')
    expect(formatTokenCount(1_000_000)).toBe('1M')
    expect(formatTokenCount(272_000)).toBe('272k')
    expect(formatTokenCount(4096)).toBe('4k')
    expect(formatTokenCount(0)).toBe('?')
  })

  it('caps long model lists until the user expands them', () => {
    const items = Array.from({ length: 120 }, (_, index) => index)
    const capped = applyModelRenderLimit(items, false)
    expect(capped.rendered).toHaveLength(50)
    expect(capped.hidden).toBe(70)
    expect(applyModelRenderLimit(items, true)).toEqual({ rendered: items, hidden: 0 })
    const small = items.slice(0, 59)
    expect(applyModelRenderLimit(small, false).hidden).toBe(0)
  })
})

describe('free-model reasoning prefill', () => {
  it('fills efforts only for reasoning-capable free models without manual values', () => {
    const models = [
      { id: 'a/manual:free', name: 'Manual', reasoningEfforts: { low: 'low' } },
      { id: 'b/thinker:free', name: 'Thinker' },
      { id: 'c/plain:free', name: 'Plain' },
    ]
    const result = prefillFreeReasoningEfforts(models, new Set(['a/manual:free', 'b/thinker:free']))
    expect(result.prefilled).toBe(1)
    expect(result.models[0]).toBe(models[0])
    expect(result.models[1]!.reasoningEfforts).toEqual({ off: null, minimal: 'minimal', low: 'low', medium: 'medium', high: 'high' })
    expect(result.models[2]!.reasoningEfforts).toBeUndefined()
  })

  it('leaves lists untouched when no reasoning ids are known', () => {
    const models = [{ id: 'b/thinker:free', name: 'Thinker' }]
    expect(prefillFreeReasoningEfforts(models, new Set())).toEqual({ models, prefilled: 0 })
  })

  it('sanitizes incompatible compat keys when switching between ChatC, Responses, Anthropic, and Google GenAI', () => {
    const profile = {
      api: 'openai-completions',
      models: [{
        id: 'deepseek-v4-flash',
        compat: {
          thinkingFormat: 'deepseek',
          supportsDeveloperRole: false,
          supportsLongCacheRetention: true,
          forceAdaptiveThinking: true,
          supportsStrictMode: true,
          promptCacheKeyMode: 'enabled',
          supportsMidConvoSystemMessages: true,
        },
      }],
    }
    const toResp = sanitizeProviderCompatForProtocol(profile, 'openai-responses')
    expect(toResp.stripped).toBe(3)
    expect((toResp.profile.models as Array<Record<string, unknown>>)[0]!.compat).toEqual({
      supportsDeveloperRole: false,
      supportsLongCacheRetention: true,
      supportsStrictMode: true,
      promptCacheKeyMode: 'enabled',
    })

    const toAnth = sanitizeProviderCompatForProtocol(profile, 'anthropic-messages')
    expect(toAnth.stripped).toBe(4)
    expect((toAnth.profile.models as Array<Record<string, unknown>>)[0]!.compat).toEqual({
      supportsLongCacheRetention: true,
      forceAdaptiveThinking: true,
      supportsMidConvoSystemMessages: true,
    })

    const toGoogle = sanitizeProviderCompatForProtocol(profile, 'google-generative-ai')
    expect(toGoogle.stripped).toBe(6)
    expect((toGoogle.profile.models as Array<Record<string, unknown>>)[0]!.compat).toEqual({
      supportsStrictMode: true,
    })

    expect(nextProtocolRouteId('bankofai', 'openai-responses', ['bankofai'])).toBe('bankofai-responses')
    expect(nextProtocolRouteId('bankofai-completions', 'anthropic-messages', ['bankofai-completions', 'bankofai-anthropic'])).toBe('bankofai-anthropic-2')
    expect(nextProtocolRouteId('bankofai-responses', 'google-generative-ai', ['bankofai-responses'])).toBe('bankofai-google')
    expect(nextProtocolRouteId('bankofai-google', 'openai-completions', ['bankofai-google'])).toBe('bankofai-completions')
  })

  it('moves the base URL with the protocol on hosts that split endpoints by path', () => {
    // api.deepseek.com serves the Anthropic dialect under /anthropic only.
    expect(baseURLForProtocol('https://api.deepseek.com', 'anthropic-messages')).toBe('https://api.deepseek.com/anthropic')
    expect(baseURLForProtocol('https://api.deepseek.com/', 'anthropic-messages')).toBe('https://api.deepseek.com/anthropic')
    expect(baseURLForProtocol('https://api.deepseek.com/anthropic', 'openai-completions')).toBe('https://api.deepseek.com')
    expect(baseURLForProtocol('https://api.deepseek.com/anthropic', 'openai-responses')).toBe('https://api.deepseek.com')
    // MiniMax serves Anthropic under /anthropic and OpenAI under /v1.
    expect(baseURLForProtocol('https://api.minimax.io/anthropic', 'openai-completions')).toBe('https://api.minimax.io/v1')
    expect(baseURLForProtocol('https://api.minimaxi.com', 'anthropic-messages')).toBe('https://api.minimaxi.com/anthropic')
    expect(baseURLForProtocol('https://api.minimaxi.com/anthropic', 'openai-completions')).toBe('https://api.minimaxi.com/v1')
    // Unknown hosts and unrecognized paths stay untouched.
    expect(baseURLForProtocol('https://api.bankofai.io/v1', 'anthropic-messages')).toBe('https://api.bankofai.io/v1')
    expect(baseURLForProtocol('https://api.deepseek.com/custom-path', 'anthropic-messages')).toBe('https://api.deepseek.com/custom-path')
    expect(baseURLForProtocol('', 'anthropic-messages')).toBe('')
    expect(baseURLForProtocol('not a url', 'anthropic-messages')).toBe('not a url')
  })

  it('rewrites the provider base URL when sanitizing for another protocol', () => {
    const profile = { api: 'openai-completions', baseURL: 'https://api.deepseek.com', models: [{ id: 'deepseek-flash' }] }
    const toAnth = sanitizeProviderCompatForProtocol(profile, 'anthropic-messages')
    expect(toAnth.profile.baseURL).toBe('https://api.deepseek.com/anthropic')
    const back = sanitizeProviderCompatForProtocol(toAnth.profile, 'openai-completions')
    expect(back.profile.baseURL).toBe('https://api.deepseek.com')
    // Same protocol keeps the user's exact spelling, so unrelated saves stay clean.
    expect(sanitizeProviderCompatForProtocol(profile, 'openai-completions').profile.baseURL).toBe('https://api.deepseek.com')
  })
})
