/**
 * Rows of the model list. One catalog entry ("provider × model id") is a
 * *route*; a row is what the user actually picks. With merging on, every route
 * to the same model folds into one row that carries a route picker, so a model
 * offered by nine relays is listed once instead of nine times.
 */
import { isFreeChoice, searchScore } from './model.ts'
import { humanizeModelId, modelAlias, modelFamilyKey, modelKind, modelVendor, VENDOR_ORDER, type ModelKind, type ModelVendor } from './model-identity.ts'
import { providerMeta } from './provider-catalog.ts'
import type { CurrentSelection, ModelChoice } from './types.ts'

export type RowCapability = 'all' | 'reasoning' | 'free' | 'media'
export type RowQuickFilter = 'all' | 'favorites' | 'recents'
export type RowSort = 'recommended' | 'name' | 'provider'

export interface ModelRoute {
  choice: ModelChoice
  /** Search rank of this route; routes a query excludes never get here. */
  score: number
}

export interface ModelRow {
  /** Stable React key: the family key when merged, otherwise the route key. */
  key: string
  family: string
  title: string
  vendor: ModelVendor
  kind: ModelKind
  /** Route activated when the row is chosen without picking a provider. */
  primary: ModelChoice
  /** Every route offering this model, the preferred route first. */
  routes: ModelRoute[]
  /** Best search rank among the routes. */
  score: number
  catalogIndex: number
}

export interface RowOptions {
  query: string
  providerId: string | null
  favorites: readonly string[]
  recents: readonly string[]
  current: CurrentSelection | null
  quickFilter?: RowQuickFilter
  capability?: RowCapability
  sort?: RowSort
  /** Merge the same model offered by several providers into one row. Default on. */
  merge?: boolean
  /** Provider pinned per model family (family key → provider id). */
  routePreference?: ReadonlyMap<string, string>
}

interface RankedRow extends ModelRow {
  /** `[class, index]`: current, favorite, recent, then catalog order. */
  rank: readonly [number, number]
}

const compareText = (left: string, right: string): number =>
  left.localeCompare(right, 'en', { numeric: true, sensitivity: 'base' })

/** Order a model's routes: current selection, pinned route, then usage, then catalog order. */
function orderRoutes(routes: readonly ModelRoute[], options: RowOptions): ModelRoute[] {
  const favorites = new Map(options.favorites.map((key, index) => [key, index]))
  const recents = new Map(options.recents.map((key, index) => [key, index]))
  const current = options.current
  const rankOf = (route: ModelRoute): readonly [number, number] => {
    const { choice } = route
    if (current !== null && choice.provider.id === current.provider && choice.model.id === current.model) return [0, 0]
    if (options.routePreference?.get(modelFamilyKey(choice.model.id)) === choice.provider.id) return [1, 0]
    if (options.capability === 'free' && isFreeChoice(choice.provider.id, choice.model.id)) return [2, 0]
    const favorite = favorites.get(choice.key)
    if (favorite !== undefined) return [3, favorite]
    const recent = recents.get(choice.key)
    if (recent !== undefined) return [4, recent]
    // Prefer the provider already in use so switching models keeps the route.
    if (current !== null && choice.provider.id === current.provider) return [5, 0]
    return [6, choice.catalogIndex]
  }
  return routes
    .map(route => ({ route, rank: rankOf(route) }))
    .sort((left, right) => left.rank[0] - right.rank[0] || left.rank[1] - right.rank[1] || left.route.choice.catalogIndex - right.route.choice.catalogIndex)
    .map(entry => entry.route)
}

/**
 * Build the rows to render. Media models (image, video, audio, …) stay out of
 * the chat list unless the `media` capability is selected.
 */
export function buildModelRows(choices: readonly ModelChoice[], options: RowOptions): ModelRow[] {
  const capability = options.capability ?? 'all'
  const quickFilter = options.quickFilter ?? 'all'
  const sort = options.sort ?? 'recommended'
  const query = options.query ?? ''
  // A provider-scoped list is already a single route per model.
  const merge = options.merge !== false && options.providerId === null
  const favoriteRank = new Map(options.favorites.map((key, index) => [key, index]))
  const recentRank = new Map(options.recents.map((key, index) => [key, index]))

  const scored: ModelRoute[] = []
  for (const choice of choices) {
    if (options.providerId !== null && choice.provider.id !== options.providerId) continue
    const chat = modelKind(choice.model.id) === 'chat'
    if (capability === 'media' ? chat : !chat) continue
    if (capability === 'reasoning' && (choice.model.reasoning?.efforts.length ?? 0) === 0) continue
    if (capability === 'free' && !isFreeChoice(choice.provider.id, choice.model.id)) continue
    if (quickFilter === 'favorites' && !favoriteRank.has(choice.key)) continue
    if (quickFilter === 'recents' && !recentRank.has(choice.key)) continue
    const score = searchScore(choice, query)
    if (score === null) continue
    scored.push({ choice, score })
  }

  const buckets = new Map<string, ModelRoute[]>()
  for (const route of scored) {
    const key = merge ? `family:${modelFamilyKey(route.choice.model.id)}` : `choice:${route.choice.key}`
    const bucket = buckets.get(key)
    // A provider listing the same id twice is one route.
    if (bucket === undefined) buckets.set(key, [route])
    else if (!bucket.some(existing => existing.choice.key === route.choice.key)) bucket.push(route)
  }

  const current = options.current
  const rows: RankedRow[] = []
  for (const [key, routes] of buckets) {
    const ordered = orderRoutes(routes, options)
    const primary = ordered[0]!.choice
    const catalogIndex = Math.min(...ordered.map(route => route.choice.catalogIndex))
    const favorite = Math.min(...ordered.map(route => favoriteRank.get(route.choice.key) ?? Number.POSITIVE_INFINITY))
    const recent = Math.min(...ordered.map(route => recentRank.get(route.choice.key) ?? Number.POSITIVE_INFINITY))
    const rank: readonly [number, number] = current !== null && ordered.some(route => route.choice.provider.id === current.provider && route.choice.model.id === current.model)
      ? [0, 0]
      : Number.isFinite(favorite) ? [1, favorite]
        : Number.isFinite(recent) ? [2, recent]
          : [3, catalogIndex]
    const alias = ordered.map(route => modelAlias(route.choice.model.id, route.choice.model.name)).find(value => value !== undefined)
    rows.push({
      key,
      family: modelFamilyKey(primary.model.id),
      title: alias ?? humanizeModelId(primary.model.id),
      vendor: modelVendor(primary.model.id),
      kind: modelKind(primary.model.id),
      primary,
      routes: ordered,
      score: Math.max(...ordered.map(route => route.score)),
      catalogIndex,
      rank,
    })
  }

  return rows.sort((left, right) => {
    if (sort === 'name') return compareText(left.title, right.title) || compareText(left.family, right.family)
    if (sort === 'provider') return compareText(left.primary.provider.name, right.primary.provider.name) || compareText(left.title, right.title)
    if (query.trim() !== '') return right.score - left.score || left.catalogIndex - right.catalogIndex
    return left.rank[0] - right.rank[0] || left.rank[1] - right.rank[1] || left.catalogIndex - right.catalogIndex
  })
}

export interface RowGroup {
  key: string
  label: string
  /** ProviderIcon key for the group glyph. */
  icon: string
  rows: ModelRow[]
}

/**
 * Group rows for browsing. Merged rows group by vendor (popular vendors
 * first); per-provider rows keep the provider order of the rail.
 */
export function groupRows(rows: readonly ModelRow[], mode: 'vendor' | 'provider', currentProvider?: string | null): RowGroup[] {
  const groups = new Map<string, RowGroup>()
  for (const row of rows) {
    const key = mode === 'vendor' ? row.vendor.id : row.primary.provider.id
    const existing = groups.get(key)
    if (existing !== undefined) { existing.rows.push(row); continue }
    groups.set(key, mode === 'vendor'
      ? { key, label: row.vendor.label, icon: row.vendor.icon, rows: [row] }
      : { key, label: row.primary.provider.name, icon: providerMeta(row.primary.provider.id).icon, rows: [row] })
  }
  const list = [...groups.values()]
  if (mode === 'provider') {
    const railRank = (id: string) => id === currentProvider ? 0 : 2
    return list.sort((left, right) => railRank(left.key) - railRank(right.key) || compareText(left.label, right.label))
  }
  const popularity = (id: string) => { const index = VENDOR_ORDER.indexOf(id); return index < 0 ? Number.MAX_SAFE_INTEGER : index }
  return list.sort((left, right) => {
    if (left.key === 'other') return 1
    if (right.key === 'other') return -1
    return popularity(left.key) - popularity(right.key) || compareText(left.label, right.label)
  })
}

/** Number of chat-selectable models a provider offers (media models excluded). */
export function countChatModels(modelIds: readonly string[]): { chat: number; media: number } {
  let media = 0
  for (const id of modelIds) if (modelKind(id) !== 'chat') media += 1
  return { chat: modelIds.length - media, media }
}
