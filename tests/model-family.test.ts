import { describe, expect, it } from 'vitest'
import { familyKey, familyName, groupChoicesByFamily, togglePreferred } from '../src/client/model-family.ts'
import { choiceKey } from '../src/client/model.ts'
import type { CatalogGroup, ModelChoice } from '../src/client/types.ts'

function choice(providerId: string, providerName: string, modelId: string, modelName: string, index: number): ModelChoice {
  const provider: CatalogGroup = { id: providerId, name: providerName, models: [{ id: modelId, name: modelName }] }
  return {
    key: choiceKey(providerId, modelId),
    provider,
    model: { id: modelId, name: modelName },
    selection: { provider: providerId, model: modelId },
    catalogIndex: index,
  }
}

const go = choice('opencode-go', 'OpenCode Go', 'deepseek-v4.1-flash', 'DeepSeek V4.1 Flash (Go)', 0)
const logfare = choice('logfare', 'logfare', 'deepseek/deepseek-v4.1-flash', 'Deepseek v4.1 Flash', 1)
const nvidia = choice('nvidia', 'nvidia', 'deepseek-ai/deepseek-v4.1-flash', 'DeepSeek V4.1 Flash', 2)
const glmGo = choice('opencode-go', 'OpenCode Go', 'glm-5.3-flash', 'GLM 5.3 Flash (Go)', 3)

describe('model families', () => {
  it('folds the decorations providers wrap around the same model', () => {
    expect(familyKey(go)).toBe(familyKey(logfare))
    expect(familyKey(go)).toBe(familyKey(nvidia))
    expect(familyName(go)).toBe('DeepSeek V4.1 Flash')
    expect(familyName(logfare)).toBe('Deepseek v4.1 Flash')
  })

  it('keeps different models apart', () => {
    expect(familyKey(glmGo)).not.toBe(familyKey(go))
    expect(familyKey(choice('x', 'x', 'gpt-5', 'GPT-5', 0))).not.toBe(familyKey(choice('x', 'x', 'gpt-5-mini', 'GPT-5 Mini', 1)))
  })

  it('strips free/batch markers and repeated qualifiers', () => {
    expect(familyKey(choice('p', 'p', 'm', 'Vendor Model (free)', 0))).toBe(familyKey(choice('p', 'p', 'm2', 'Vendor Model', 1)))
    expect(familyKey(choice('p', 'p', 'm', 'Vendor Model:free', 0))).toBe(familyKey(choice('p', 'p', 'm2', 'Vendor Model', 1)))
    expect(familyKey(choice('p', 'p', 'm', 'Vendor Model (batch)', 0))).toBe(familyKey(choice('p', 'p', 'm2', 'Vendor Model', 1)))
  })

  it('counts distinct providers and keeps catalog order by default', () => {
    const families = groupChoicesByFamily([go, logfare, nvidia, glmGo])
    expect(families).toHaveLength(2)
    const flash = families[0]!
    expect(flash.key).toBe(familyKey(go))
    expect(flash.providerCount).toBe(3)
    expect(flash.choices.map(entry => entry.provider.id)).toEqual(['opencode-go', 'logfare', 'nvidia'])
    expect(families[1]!.providerCount).toBe(1)
  })

  it('ranks the preferred route first, then the current model', () => {
    const preferred = { [familyKey(go)]: nvidia.key }
    const families = groupChoicesByFamily([go, logfare, nvidia], preferred, { provider: 'logfare', model: 'deepseek/deepseek-v4.1-flash' })
    expect(families[0]!.choices.map(entry => entry.provider.id)).toEqual(['nvidia', 'logfare', 'opencode-go'])
    expect(families[0]!.preferredKey).toBe(nvidia.key)
  })

  it('ignores a preference that no longer resolves to a member', () => {
    const stale = { [familyKey(go)]: choiceKey('gone', 'gone-model') }
    const families = groupChoicesByFamily([go, logfare], stale)
    expect(families[0]!.preferredKey).toBeUndefined()
    expect(families[0]!.choices[0]).toBe(go)
  })

  it('toggles one family preference at a time', () => {
    const key = familyKey(go)
    const once = togglePreferred({}, key, go.key)
    expect(once[key]).toBe(go.key)
    const twice = togglePreferred(once, key, go.key)
    expect(twice[key]).toBeUndefined()
    expect(togglePreferred(once, key, logfare.key)[key]).toBe(logfare.key)
  })
})
