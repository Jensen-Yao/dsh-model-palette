import { describe, expect, it } from 'vitest'
import { humanizeModelId, modelAlias, modelFamilyKey, modelKind, modelTitle, modelVendor, modelVendor as vendor, VENDOR_ORDER } from '../src/client/model-identity.ts'

describe('model kind classification', () => {
  it('keeps chat, vision and reasoning models selectable as chat', () => {
    for (const id of ['gpt-5.6-sol', 'claude-sonnet-5', 'gemini-3.6-flash', 'qwen3-vl-235b-a22b-thinking', 'deepseek-v4-flash-vision-exp', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', 'minimax-m3', 'gpt-oss-120b', 'hy3']) {
      expect(modelKind(id), id).toBe('chat')
    }
  })

  it('recognizes image, video, audio, embedding and rerank models mixed into chat routes', () => {
    expect(modelKind('gpt-image-2.5-vip')).toBe('image')
    expect(modelKind('agnes-image-2.1-flash')).toBe('image')
    expect(modelKind('google/gemini-3-pro-image')).toBe('image')
    expect(modelKind('nano-banana-2-lite')).toBe('image')
    expect(modelKind('qwen-image-3-pro')).toBe('image')
    expect(modelKind('agnes-video-2.5-flash')).toBe('video')
    expect(modelKind('kling-v3-omni')).toBe('video')
    expect(modelKind('google/veo-3.1')).toBe('video')
    expect(modelKind('openai/gpt-audio')).toBe('audio')
    expect(modelKind('whisper-1')).toBe('audio')
    expect(modelKind('text-embedding-3-small')).toBe('embedding')
    expect(modelKind('bge-reranker-v2-m3')).toBe('rerank')
  })
})

describe('model family identity', () => {
  it('unifies vendor paths, case, separators and route variants', () => {
    expect(modelFamilyKey('openai/gpt-5.6-sol')).toBe('gpt-5.6-sol')
    expect(modelFamilyKey('DeepSeek_V4.Pro')).toBe('deepseek-v4.pro')
    expect(modelFamilyKey('anthropic/claude-sonnet-5:free')).toBe('claude-sonnet-5')
    expect(modelFamilyKey('~recursive/flint-latest:free')).toBe('flint-latest')
    expect(modelFamilyKey('meta-llama/llama-4-maverick:batch')).toBe('llama-4-maverick')
  })

  it('keeps dated snapshots, versions and lane ids distinct', () => {
    expect(modelFamilyKey('deepseek-v4-pro-0813')).not.toBe(modelFamilyKey('deepseek-v4-pro'))
    expect(modelFamilyKey('gpt-5.6-sol-pro')).not.toBe(modelFamilyKey('gpt-5.6-sol'))
    expect(modelFamilyKey('kilo-auto/free')).toBe('kilo-auto-free')
    expect(modelFamilyKey('openrouter/auto')).toBe('openrouter-auto')
  })
})

describe('humanized titles', () => {
  it('reads ids as names without any lookup', () => {
    expect(humanizeModelId('claude-sonnet-5')).toBe('Claude Sonnet 5')
    expect(humanizeModelId('openai/gpt-5.6-sol')).toBe('GPT-5.6 Sol')
    expect(humanizeModelId('openai/gpt-4o-mini-2024-07-18')).toBe('GPT-4o Mini 2024 07 18')
    expect(humanizeModelId('glm-5.3-flash')).toBe('GLM 5.3 Flash')
    expect(humanizeModelId('qwen3.8-27b')).toBe('Qwen3.8 27B')
    expect(humanizeModelId('minimax-m3')).toBe('MiniMax M3')
    expect(humanizeModelId('mimo-v2.6-pro')).toBe('MiMo V2.6 Pro')
    expect(humanizeModelId('hy3')).toBe('HY3')
    expect(humanizeModelId('longcat-2.5-preview')).toBe('LongCat 2.5 Preview')
    expect(humanizeModelId('anthropic/claude-3-haiku')).toBe('Claude 3 Haiku')
    expect(humanizeModelId('amazon/nova-2-lite-v1')).toBe('Nova 2 Lite V1')
    expect(humanizeModelId('gpt-oss-120b')).toBe('GPT-OSS 120B')
    expect(humanizeModelId('openai/o3')).toBe('o3')
  })

  it('prefers a display name only when it says more than the id', () => {
    expect(modelTitle('glm-5.3-flash', '牛来')).toBe('牛来')
    expect(modelTitle('deepseek-flash', 'DeepSeek-V4.1-Flash')).toBe('DeepSeek-V4.1-Flash')
    expect(modelTitle('claude-sonnet-5', 'claude-sonnet-5')).toBe('Claude Sonnet 5')
    expect(modelTitle('deepseek-v4-pro', 'DeepSeek-V4-Pro')).toBe('DeepSeek V4 Pro')
    expect(modelTitle('anthropic/claude-sonnet-5', 'Anthropic: Claude Sonnet 5')).toBe('Claude Sonnet 5')
    expect(modelTitle('anthropic/claude-haiku-4.5', 'Anthropic: Claude Haiku 4.5 (free)')).toBe('Claude Haiku 4.5')
    expect(modelAlias('gpt-5.6-sol', undefined)).toBeUndefined()
    expect(modelAlias('gpt-5.6-sol', '   ')).toBeUndefined()
  })
})

describe('model vendors', () => {
  it('maps model families and vendor paths to vendors', () => {
    expect(modelVendor('claude-opus-4.8').id).toBe('anthropic')
    expect(modelVendor('qwen/gpt-oss-120b').id).toBe('openai')
    expect(modelVendor('z-ai/glm-5.2:free').id).toBe('zhipu')
    expect(modelVendor('bytedance-seed/seed-1.6-vision').id).toBe('bytedance')
    expect(modelVendor('meta/muse-ember-1.1:free').id).toBe('meta')
    expect(modelVendor('openrouter/auto').id).toBe('openrouter')
    expect(modelVendor('big-pickle').id).toBe('other')
  })

  it('orders popular vendors first and keeps the list free of duplicates', () => {
    expect(VENDOR_ORDER.slice(0, 4)).toEqual(['anthropic', 'openai', 'google', 'deepseek'])
    expect(new Set(VENDOR_ORDER).size).toBe(VENDOR_ORDER.length)
    expect(vendor('gpt-5').icon).toBe('openai')
  })
})
