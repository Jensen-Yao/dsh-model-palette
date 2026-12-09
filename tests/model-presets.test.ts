import { describe, expect, it } from 'vitest'
import {
  BUNDLED_PRESET_REGISTRY,
  applyModelPreset,
  matchModelPreset,
  normalizeModelAlias,
  presetEffortsFor,
  validateRegistry,
} from '../src/client/model-presets.ts'

const presets = BUNDLED_PRESET_REGISTRY.presets

describe('model presets', () => {
  it('matches exact aliases across case, dots, providers, and host prefixes', () => {
    expect(normalizeModelAlias('Claude.Opus_4.8')).toBe('claude-opus-4-8')
    expect(matchModelPreset('claude-opus-4.8', presets)?.id).toBe('claude-opus-4-8')
    expect(matchModelPreset('anthropic.claude-opus-4.8', presets)?.id).toBe('claude-opus-4-8')
    expect(matchModelPreset('amazon-bedrock-us.anthropic.claude-opus-4-8', presets)?.id).toBe('claude-opus-4-8')
    expect(matchModelPreset('openai/gpt-5.6-sol', presets)?.id).toBe('gpt-5.6-sol')
    expect(matchModelPreset('minimax-m3:free', presets)?.id).toBe('MiniMax-M3')
    expect(matchModelPreset('anthropic/claude-sonnet-4.5:batch', presets)?.id).toBe('claude-sonnet-4-5')
    expect(matchModelPreset('google/gemma-4-31b-it:tee', presets)?.id).toBe('google/gemma-4-31b-it')
    expect(matchModelPreset('~gpt-5.6-sol', presets)?.id).toBe('gpt-5.6-sol')
    // DeepSeek's retired alias still names the model that now serves it.
    expect(matchModelPreset('deepseek/deepseek-v4-flash', presets)?.id).toBe('deepseek-flash')
  })

  it('does not guess an unofficial model alias', () => {
    expect(matchModelPreset('gpt-5.6-sol-openai-compact', presets)).toBeUndefined()
  })

  it('fills missing fields without overwriting existing compatibility data', () => {
    const preset = matchModelPreset('glm-5.3', presets)!
    const applied = applyModelPreset({ id: 'glm-5.3', contextWindow: 42, compat: { supportsDeveloperRole: false } }, preset, false)
    expect(applied).toMatchObject({
      id: 'glm-5.3',
      contextWindow: 42,
      maxTokens: 131072,
      input: ['text'],
      compat: { supportsDeveloperRole: false, thinkingFormat: 'zai' },
    })
    // GLM-5.3 never switches thinking off, so no "off" level is offered.
    expect(applied.reasoningEfforts).toEqual({ low: 'low', high: 'high', max: 'max' })
  })

  it('applies verified limits and levels without replacing manual declarations', () => {
    const preset = matchModelPreset('gpt-5.6-sol', presets)!
    expect(preset).toMatchObject({ contextWindow: 1050000, maxTokens: 128000, levels: ['low', 'medium', 'high', 'xhigh', 'max'], off: 'none' })
    expect(applyModelPreset({ id: 'gpt-5.6-sol' }, preset, false)).toMatchObject({
      contextWindow: 1050000,
      maxTokens: 128000,
      input: ['text', 'image'],
      // Plain `reasoning_effort` turns thinking off with the vendor's own `none`.
      reasoningEfforts: { off: 'none', low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: 'max' },
      compat: { supportsReasoningEffort: true },
    })
    expect(applyModelPreset({ id: 'gpt-5.6-sol', reasoningEfforts: false }, preset, false).reasoningEfforts).toBe(false)
    expect(matchModelPreset('glm-5.3', presets)).toMatchObject({ input: ['text'], reasoningEfforts: { low: 'low', high: 'high', max: 'max' } })
  })

  it('speaks the dialect of the route the model sits on', () => {
    const deepseek = matchModelPreset('deepseek-v4-pro', presets)!
    // The vendor's endpoint: `thinking.type: disabled` switches off, `reasoning_effort` scales.
    expect(applyModelPreset({ id: 'deepseek-v4-pro' }, deepseek, false, { protocol: 'openai-completions' })).toMatchObject({
      reasoningEfforts: { off: null, high: 'high', max: 'max' },
      compat: { thinkingFormat: 'deepseek', supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true },
    })
    // OpenRouter normalizes efforts its own way.
    const viaRouter = applyModelPreset({ id: 'deepseek/deepseek-v4-pro' }, deepseek, false, { protocol: 'openai-completions', openRouter: true })
    expect(viaRouter.reasoningEfforts).toEqual({ off: null, xhigh: 'xhigh', high: 'high' })
    expect(viaRouter.compat).toMatchObject({ thinkingFormat: 'openrouter' })
    // Responses and Messages spell "off" themselves and take no chat-completions compat.
    for (const protocol of ['openai-responses', 'anthropic-messages']) {
      expect(applyModelPreset({ id: 'deepseek-v4-pro' }, deepseek, false, { protocol })).toMatchObject({
        reasoningEfforts: { off: null, high: 'high', max: 'max' },
      })
      expect(applyModelPreset({ id: 'deepseek-v4-pro' }, deepseek, false, { protocol }).compat).toBeUndefined()
    }
    expect(presetEffortsFor(matchModelPreset('glm-5.3', presets)!, { protocol: 'openai-responses' })).toEqual({ low: 'low', high: 'high', max: 'max' })
  })

  it('overwrites levels and compat only when asked', () => {
    const preset = matchModelPreset('kimi-k3', presets)!
    const manual = { id: 'kimi-k3', reasoningEfforts: { high: 'high' }, compat: { thinkingFormat: 'deepseek' } }
    // Without overwrite the manual level and format stay; only missing compat switches are filled.
    const kept = applyModelPreset(manual, preset, false)
    expect(kept.reasoningEfforts).toEqual({ high: 'high' })
    expect(kept.compat).toMatchObject({ thinkingFormat: 'deepseek', supportsReasoningEffort: true })
    expect(applyModelPreset(manual, preset, true)).toMatchObject({ reasoningEfforts: { low: 'low', high: 'high', max: 'max' } })
    // A switch the preset says nothing about is the user's to keep.
    expect(applyModelPreset(manual, preset, true).compat).toMatchObject({ thinkingFormat: 'deepseek', supportsReasoningEffort: true })
  })

  it('rejects malformed online registries', () => {
    expect(() => validateRegistry({ version: 1, updatedAt: '2026-08-26', presets: [{ id: 'bad' }] })).toThrow('invalid model preset entry')
    expect(() => validateRegistry({
      version: 1,
      updatedAt: '2026-08-28',
      presets: [{ id: 'bad', name: 'Bad', aliases: ['bad'], reasoningEfforts: { low: null }, sourceLabel: 'x', sourceUrl: 'https://example.com' }],
    })).toThrow('only reasoningEfforts.off may be null')
    const base = { id: 'bad', name: 'Bad', aliases: ['bad'], sourceLabel: 'x', sourceUrl: 'https://example.com' }
    expect(() => validateRegistry({ version: 7, updatedAt: 'x', presets: [{ ...base, levels: ['off'] }] })).toThrow('levels must list at least one thinking level')
    expect(() => validateRegistry({ version: 7, updatedAt: 'x', presets: [{ ...base, off: 'maybe' }] })).toThrow('off must be "none", "disabled", or false')
    expect(() => validateRegistry({ version: 7, updatedAt: 'x', presets: [{ ...base, compat: { 'not a field': 1 } }] })).toThrow('compat must map pi-ai field names')
  })

  it('ships a registry whose entries agree with each other and with the vendors', () => {
    expect(BUNDLED_PRESET_REGISTRY.version).toBe(7)
    for (const preset of presets) {
      if (preset.levels === undefined) continue
      // Every offered level is spelled in the native map, and "off" is spelled the way the vendor switches it off.
      const native = preset.reasoningEfforts!
      for (const level of preset.levels) expect(native[level as keyof typeof native], preset.id).toBe(level)
      expect(Object.hasOwn(native, 'off'), preset.id).toBe(preset.off === 'none' || preset.off === 'disabled')
      if (preset.off === 'none' && preset.compat?.thinkingFormat === undefined) expect(native.off, preset.id).toBe('none')
    }
    // Spot checks of facts read from the vendors' own documentation.
    expect(matchModelPreset('gpt-5.5', presets)).toMatchObject({ contextWindow: 1050000, levels: ['low', 'medium', 'high', 'xhigh'], off: 'none' })
    expect(matchModelPreset('claude-sonnet-4.5', presets)).toMatchObject({ contextWindow: 200000, maxTokens: 64000 })
    expect(matchModelPreset('kimi-k3', presets)).toMatchObject({ contextWindow: 1048576, maxTokens: 1048576, levels: ['low', 'high', 'max'], off: false })
    expect(matchModelPreset('hy3', presets)).toMatchObject({ reasoningEfforts: { off: null, low: 'low', high: 'high' } })
    expect(matchModelPreset('sensenova-6.8-flash-lite', presets)).toMatchObject({ contextWindow: 256000, maxTokens: 65536 })
    // Unsuffixed OpenRouter entries must not be overwritten by :tee/:batch variants,
    // input order stays text-first, and relays never inherit supportsStrictMode.
    expect(matchModelPreset('google/gemma-4-31b-it', presets)).toMatchObject({ id: 'google/gemma-4-31b-it', contextWindow: 262144, maxTokens: 16384, input: ['text', 'image'] })
    expect(presets.some(preset => preset.compat?.supportsStrictMode !== undefined)).toBe(false)
    expect(presets.some(preset => Array.isArray(preset.input) && preset.input[0] === 'image' && preset.input[1] === 'text')).toBe(false)
  })
})
