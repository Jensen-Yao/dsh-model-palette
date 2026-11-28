import { providerBrandColor } from './ProviderIcon.tsx'
import { providerMeta } from './provider-catalog.ts'

/**
 * A per-provider accent colour.
 *
 * Every row in the palette carries its provider's colour so a mixed list stays
 * readable: `deepseek-v4.1-flash` on two different routes no longer looks like
 * the same row twice. Brand colours are used when the provider is recognised,
 * and a deterministic hue is derived from the provider id otherwise.
 */
export interface ProviderAccent {
  /** CSS colour usable for text, borders and dots. */
  color: string
  /** Hue in degrees, used to keep providers apart. */
  hue: number
}

/** Preferred distance between two provider hues, and the floor for large catalogs. */
const HUE_GAP = 26
const HUE_GAP_FLOOR = 13
/** Saturation and lightness for hues derived from the provider id. */
const DERIVED_SATURATION = 62
const DERIVED_LIGHTNESS = 52

interface Hsl { h: number; s: number; l: number }

function hexToHsl(hex: string): Hsl | null {
  const match = /^#([0-9a-f]{6})$/iu.exec(hex.trim())
  if (match === null) return null
  const value = Number.parseInt(match[1]!, 16)
  const r = (value >> 16 & 0xff) / 255
  const g = (value >> 8 & 0xff) / 255
  const b = (value & 0xff) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  const delta = max - min
  if (delta === 0) return { h: 0, s: 0, l: lightness * 100 }
  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  let hue = max === r
    ? ((g - b) / delta) % 6
    : max === g
      ? (b - r) / delta + 2
      : (r - g) / delta + 4
  hue *= 60
  if (hue < 0) hue += 360
  return { h: hue, s: saturation * 100, l: lightness * 100 }
}

function normalizeHue(hue: number): number {
  return Math.round(((((hue % 360) + 360) % 360) * 10)) / 10
}

function toColor({ h, s, l }: Hsl): string {
  return `hsl(${Math.round(normalizeHue(h))} ${Math.round(s)}% ${Math.round(l)}%)`
}

/** FNV-1a over code points; stable across engines and small enough for a hue. */
function hashHue(seed: string): number {
  let hash = 0x811c9dc5
  for (const char of seed) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0) % 360
}

/** Shortest circular distance between two hues, in degrees. */
export function hueDistance(left: number, right: number): number {
  const distance = Math.abs((((left - right) % 360) + 360) % 360)
  return distance > 180 ? 360 - distance : distance
}

interface SeedAccent extends Hsl {
  /** Brand hex to keep verbatim while it stays far enough from the other hues. */
  brand?: string
}

function seedAccent(providerId: string): SeedAccent {
  const brand = providerBrandColor(providerMeta(providerId).icon)
  const parsed = brand === undefined ? null : hexToHsl(brand)
  if (brand !== undefined && parsed !== null) return { ...parsed, h: normalizeHue(parsed.h), brand }
  return { h: normalizeHue(hashHue(providerId)), s: DERIVED_SATURATION, l: DERIVED_LIGHTNESS }
}

/** The accent a provider gets on its own, without resolving neighbours. */
export function providerAccent(providerId: string): ProviderAccent {
  const seed = seedAccent(providerId)
  return { color: seed.brand ?? toColor(seed), hue: seed.h }
}

/**
 * Assign an accent to every provider in the catalog.
 *
 * Brand colours are placed first so a recognised provider keeps its own colour,
 * then id-derived hues fill the remaining space. A hue that is already taken is
 * moved by the smallest distance that clears the gap, so two providers hosting
 * the same model name never share a colour and nothing drifts far from its seed.
 */
export function buildProviderAccents(providerIds: Iterable<string>): Map<string, ProviderAccent> {
  const ids = [...new Set(providerIds)].sort((left, right) => left.localeCompare(right))
  const gap = ids.length > 1
    ? Math.max(HUE_GAP_FLOOR, Math.min(HUE_GAP, Math.floor(360 / ids.length)))
    : HUE_GAP
  const seeds = new Map(ids.map(id => [id, seedAccent(id)] as const))
  const ordered = [
    ...ids.filter(id => seeds.get(id)!.brand !== undefined),
    ...ids.filter(id => seeds.get(id)!.brand === undefined),
  ]
  const accents = new Map<string, ProviderAccent>()
  const taken: number[] = []
  for (const id of ordered) {
    const seed = seeds.get(id)!
    const hue = separateHue(seed.h, taken, gap)
    taken.push(hue)
    const keepsBrand = seed.brand !== undefined && hue === normalizeHue(seed.h)
    accents.set(id, {
      color: keepsBrand ? seed.brand! : toColor(nudged(seed, hue)),
      hue,
    })
  }
  return accents
}

/** Keep a moved brand colour readable instead of turning it into a dark, fully saturated hue. */
function nudged(seed: SeedAccent, hue: number): Hsl {
  return { h: hue, s: Math.min(seed.s, 82), l: Math.min(88, Math.max(seed.l, 46)) }
}

function separateHue(hue: number, taken: number[], gap: number): number {
  const start = normalizeHue(hue)
  const free = (candidate: number) => taken.every(other => hueDistance(candidate, other) >= gap)
  if (free(start)) return start
  for (let delta = 1; delta <= 180; delta += 1) {
    for (const candidate of [normalizeHue(start - delta), normalizeHue(start + delta)]) {
      if (free(candidate)) return candidate
    }
  }
  return start
}
