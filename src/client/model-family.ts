import type { CurrentSelection, ModelChoice } from './types.ts'

/**
 * Route preferences, keyed by model family and holding a choice key
 * (`provider\u0000model`). A family's preferred route is shown first, is what a
 * collapsed family row selects, and survives a preference pointing at a route
 * that later disappears.
 */
export type PreferredRoutes = Readonly<Record<string, string>>

export interface ModelFamily {
  key: string
  /** Display name with the provider-specific decorations removed. */
  name: string
  /** Ranked members: preferred route, then the current model, then catalog order. */
  choices: ModelChoice[]
  /** Distinct providers that serve this family; 1 means nothing to collapse. */
  providerCount: number
  /** Set when the preference still resolves to a member of this family. */
  preferredKey?: string
}

/** `provider\u0000model`, matching the palette's choice keys. */
export function choiceKeyOf(providerId: string, modelId: string): string {
  return `${providerId}\u0000${modelId}`
}

/**
 * Remove the decorations providers add around the same upstream model:
 * trailing parentheticals such as `(Go)` or `(free)`, `:free`/`:batch` suffixes,
 * a `vendor/` id prefix, and punctuation/case differences.
 */
function decoratedText(choice: ModelChoice): string {
  const source = choice.model.name.trim() === '' ? choice.model.id : choice.model.name
  let text = source.normalize('NFKC').trim()
  for (let pass = 0; pass < 3; pass += 1) {
    const next = text
      .replace(/\s*[（(][^（()）]*[）)]\s*$/u, '')
      .replace(/\s*:(?:free|batch)\s*$/iu, '')
      .trim()
    if (next === text) break
    text = next
  }
  // Ids keep a vendor prefix (`deepseek/deepseek-v4.1-flash`) that names do not.
  const slash = text.lastIndexOf('/')
  if (slash >= 0 && slash < text.length - 1) {
    const tail = text.slice(slash + 1)
    if (/[a-z]/iu.test(tail)) text = tail
  }
  return text
}

function compactText(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

/** Stable identity of the upstream model behind one route. */
export function familyKey(choice: ModelChoice): string {
  const key = compactText(decoratedText(choice))
  return key === '' ? compactText(choice.model.id) : key
}

/** Family label: the decorated name without provider qualifiers. */
export function familyName(choice: ModelChoice): string {
  const name = decoratedText(choice)
  return name === '' ? choice.model.id : name
}

/**
 * Group ranked choices into model families.
 *
 * Groups keep the order in which their first member appears, so a search stays
 * relevance-ordered; members inside a family are ranked by preferred route,
 * then the current model, then their existing order.
 */
export function groupChoicesByFamily(
  choices: readonly ModelChoice[],
  preferred: PreferredRoutes = {},
  current?: CurrentSelection | null,
): ModelFamily[] {
  const families = new Map<string, ModelFamily>()
  for (const choice of choices) {
    const key = familyKey(choice)
    const family = families.get(key)
    if (family === undefined) families.set(key, { key, name: familyName(choice), choices: [choice], providerCount: 1 })
    else family.choices.push(choice)
  }
  const currentKey = current === null || current === undefined ? null : choiceKeyOf(current.provider, current.model)
  for (const family of families.values()) {
    const wanted = preferred[family.key]
    const rank = (choice: ModelChoice): number => choice.key === wanted ? 0 : choice.key === currentKey ? 1 : 2
    family.choices = family.choices
      .map((choice, index) => ({ choice, index, rank: rank(choice) }))
      .sort((left, right) => left.rank - right.rank || left.index - right.index)
      .map(entry => entry.choice)
    family.providerCount = new Set(family.choices.map(choice => choice.provider.id)).size
    if (wanted !== undefined && family.choices.some(choice => choice.key === wanted)) family.preferredKey = wanted
  }
  return [...families.values()]
}

/** Toggle one family's preferred route; the same route again clears it. */
export function togglePreferred(preferred: PreferredRoutes, family: string, key: string): Record<string, string> {
  const next: Record<string, string> = { ...preferred }
  if (next[family] === key) delete next[family]
  else next[family] = key
  return next
}
