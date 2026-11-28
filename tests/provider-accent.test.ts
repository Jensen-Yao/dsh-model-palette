import { describe, expect, it } from 'vitest'
import { buildProviderAccents, hueDistance, providerAccent } from '../src/client/provider-accent.ts'

function accentsOf(ids: string[]): ReturnType<typeof buildProviderAccents> {
  return buildProviderAccents(ids)
}

describe('provider accents', () => {
  it('keeps a brand colour for a recognised provider', () => {
    expect(providerAccent('nvidia').color).toBe('#76b900')
    expect(accentsOf(['nvidia']).get('nvidia')?.color).toBe('#76b900')
  })

  it('derives a stable hue for an unrecognised provider', () => {
    const first = providerAccent('logfare')
    const second = providerAccent('logfare')
    expect(first.color).toBe(second.color)
    expect(first.color).toMatch(/^hsl\(/u)
    expect(providerAccent('openkodo').color).not.toBe(first.color)
  })

  it('assigns the same accent regardless of input order', () => {
    const forward = accentsOf(['logfare', 'nvidia', 'opencode-go', 'openkodo'])
    const reversed = accentsOf(['openkodo', 'opencode-go', 'nvidia', 'logfare'])
    for (const [id, accent] of forward) expect(reversed.get(id)?.color).toBe(accent.color)
  })

  it('keeps every provider hue apart, so shared model names stay distinguishable', () => {
    const ids = ['logfare', 'nvidia', 'opencode-go', 'openkodo', 'devin', 'lebrel', 'openrouter', 'zai', 'qwen-token-plan', 'command-code']
    const accents = [...accentsOf(ids).values()]
    expect(accents).toHaveLength(ids.length)
    const gap = Math.max(13, Math.min(26, Math.floor(360 / ids.length)))
    for (let left = 0; left < accents.length; left += 1) {
      for (let right = left + 1; right < accents.length; right += 1) {
        expect(hueDistance(accents[left]!.hue, accents[right]!.hue)).toBeGreaterThanOrEqual(gap)
      }
    }
  })

  it('separates two brand colours that would otherwise look alike', () => {
    const accents = accentsOf(['zai', 'qwen-token-plan', 'deepseek'])
    const zai = accents.get('zai')!
    const qwen = accents.get('qwen-token-plan')!
    expect(hueDistance(zai.hue, qwen.hue)).toBeGreaterThanOrEqual(26)
  })

  it('measures hue distance around the colour wheel', () => {
    expect(hueDistance(10, 350)).toBe(20)
    expect(hueDistance(350, 10)).toBe(20)
    expect(hueDistance(0, 180)).toBe(180)
  })
})
