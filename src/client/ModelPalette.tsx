import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { ConfigPanel } from './ConfigPanel.tsx'
import { QuickProfilesPanel } from './QuickProfilesPanel.tsx'
import { useQuickProfiles } from './quick-profiles-store.ts'
import { MediaPanel } from './MediaPanel.tsx'
import { RelayPanel } from './RelayPanel.tsx'
import { fetchFreeModelSnapshot, pruneFreeModelCatalog, refreshFreeModelCatalog, resolveProviderModels, syncProviderFreeModels } from './config-api.ts'
import { buildModelRows, countChatModels, groupRows, type ModelRow, type RowCapability, type RowGroup, type RowOptions, type RowQuickFilter, type RowSort } from './model-rows.ts'
import { modelAlias, modelFamilyKey, modelTitle } from './model-identity.ts'
import { choiceKey, currentChoice, flattenChoices, FREE_LANE_PROVIDER_ID, isFreeChoice, mergeFreeLaneGroup, providerHasFreeModels, pushRecent, toggleFavorite, type FreeLaneSnapshot } from './model.ts'
import { formatTokenCount, REASONING_LEVELS } from './model-config.ts'
import { ProviderIcon } from './ProviderIcon.tsx'
import { providerMeta } from './provider-catalog.ts'
import { ensureSelectionCompatibility, ensureSelectionReasoning, mayNeedReasoningCompatibility } from './selection-compatibility.ts'
import { EffortControl, SeatEffortPopover } from './effort-control.tsx'
import { Icon, type IconName } from './icons.tsx'
import { modalLayerDepth } from './modal-stack.ts'
import { Popover } from './popover.tsx'
import type { CatalogGroup, ModelChoice, PaletteProps, Selection, SelectionOutcome } from './types.ts'

const FAVORITES_KEY = 'dsh-model-palette:favorites:v1'
const RECENTS_KEY = 'dsh-model-palette:recents:v1'
const RAIL_WIDTH_KEY = 'dsh-model-palette:rail-width:v1'
const MERGE_KEY = 'dsh-model-palette:merge-models:v1'
const ROUTE_PREFERENCE_KEY = 'dsh-model-palette:route-preference:v1'
const RAIL_WIDTH_DEFAULT = 248
const RAIL_WIDTH_MIN = 180
const RAIL_WIDTH_MAX = 460
const RESULT_PAGE_SIZE = 100

type ModelPaletteView = 'models' | 'config' | 'media' | 'relay' | 'quick'
type ToolView = Exclude<ModelPaletteView, 'models'>

const VIEWS: ReadonlyArray<{ id: ModelPaletteView; icon: IconName; label: string }> = [
  { id: 'models', icon: 'models', label: 'tab.models' },
  { id: 'config', icon: 'providers', label: 'tab.providers' },
  { id: 'media', icon: 'media', label: 'tab.media' },
  { id: 'relay', icon: 'relay', label: 'tab.relay' },
  { id: 'quick', icon: 'quick', label: 'tab.quick' },
]

/** Title and one-line purpose of each tool tab, shown in the top bar. */
const TOOL_VIEW_COPY: Record<ToolView, { title: string; subtitle: string }> = {
  config: { title: 'config.title', subtitle: 'config.subtitle' },
  media: { title: 'media.title', subtitle: 'media.subtitle' },
  relay: { title: 'relay.title', subtitle: 'relay.subtitle' },
  quick: { title: 'quick.title', subtitle: 'quick.subtitle' },
}

const CAPABILITIES: ReadonlyArray<{ id: RowCapability; label: string }> = [
  { id: 'all', label: 'palette.capabilityAll' },
  { id: 'reasoning', label: 'palette.capabilityReasoning' },
  { id: 'free', label: 'palette.capabilityFree' },
  { id: 'media', label: 'palette.capabilityMedia' },
]

const SORTS: ReadonlyArray<{ id: RowSort; label: string }> = [
  { id: 'recommended', label: 'palette.sortRecommended' },
  { id: 'name', label: 'palette.sortName' },
  { id: 'provider', label: 'palette.sortProvider' },
]

interface ModelBadges {
  context?: number
  output?: number
  image: boolean
}

function readRailWidth(): number {
  try {
    const parsed = Number(localStorage.getItem(RAIL_WIDTH_KEY))
    if (Number.isFinite(parsed) && parsed >= RAIL_WIDTH_MIN && parsed <= RAIL_WIDTH_MAX) return parsed
  } catch { /* storage unavailable */ }
  return RAIL_WIDTH_DEFAULT
}

function readStoredList(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch (error) {
    console.warn(`[dsh-model-palette] ignored invalid ${key}`, error)
    return []
  }
}

function writeStoredValue(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    console.warn(`[dsh-model-palette] failed to persist ${key}`, error)
  }
}

function useStoredList(key: string): [string[], (next: string[]) => void] {
  const [values, setValues] = useState<string[]>(() => readStoredList(key))
  const update = (next: string[]) => {
    setValues(next)
    writeStoredValue(key, JSON.stringify(next))
  }
  return [values, update]
}

function useStoredFlag(key: string, fallback: boolean): [boolean, (next: boolean) => void] {
  const [value, setValue] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? fallback : stored === 'true'
    } catch {
      return fallback
    }
  })
  const update = (next: boolean) => {
    setValue(next)
    writeStoredValue(key, String(next))
  }
  return [value, update]
}

/** Provider the user pinned per model family (family key → provider id). */
function useRoutePreference(): [ReadonlyMap<string, string>, (family: string, provider: string) => void] {
  const [value, setValue] = useState<Record<string, string>>(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(ROUTE_PREFERENCE_KEY) ?? '{}')
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
      return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
    } catch {
      return {}
    }
  })
  const map = useMemo(() => new Map(Object.entries(value)), [value])
  const pin = useCallback((family: string, provider: string) => {
    setValue(current => {
      const next = { ...current, [family]: provider }
      writeStoredValue(ROUTE_PREFERENCE_KEY, JSON.stringify(next))
      return next
    })
  }, [])
  return [map, pin]
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** Resolve lane model ids to display names for the prune confirmation card. */
function laneModelNames(ids: readonly string[], groups: readonly CatalogGroup[]): string {
  const lane = groups.find(group => group.id === FREE_LANE_PROVIDER_ID)
  if (lane === undefined) return ''
  const names = ids.map(id => lane.models.find(model => model.id === id)?.name ?? id)
  return names.length > 4 ? `${names.slice(0, 4).join('、')} …` : names.join('、')
}

type ResultItem = { kind: 'header'; group: RowGroup } | { kind: 'row'; row: ModelRow }

interface RouteMenuProps {
  row: ModelRow
  label: string
  freeLaneName: string
  badges: Map<string, ModelBadges>
  pickLabel: string
  countLabel: string
  editModelLabel: string
  onPick: (row: ModelRow, route: ModelChoice) => void
  onEditRoute?: (route: ModelChoice) => void
}

/** Provider picker of a merged row: which of the model's routes to use. */
function RouteMenu({ row, label, freeLaneName, badges, pickLabel, countLabel, editModelLabel, onPick, onEditRoute }: RouteMenuProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLButtonElement>(null)
  return (
    <div className="dmp-route">
      <button
        ref={anchorRef}
        type="button"
        className={`dmp-route-btn${open ? ' is-open' : ''}`}
        title={pickLabel}
        aria-label={`${pickLabel}: ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(current => !current)}
      >
        <ProviderIcon id={providerMeta(row.primary.provider.id).icon} label={label} size={13} colored />
        <span className="dmp-route-name">{label}</span>
        <small>+{row.routes.length - 1}</small>
        <span className="dmp-route-caret" aria-hidden="true">▾</span>
      </button>
      <Popover open={open} anchorRef={anchorRef} onClose={() => setOpen(false)} width={356} align="right" className="dmp-route-menu" role="menu" label={pickLabel}>
        <div className="dmp-route-menu-head">{countLabel}</div>
        {row.routes.map(route => {
          const provider = route.choice.provider
          const name = provider.id === FREE_LANE_PROVIDER_ID ? freeLaneName : provider.name
          const active = route.choice.key === row.primary.key
          const routeBadge = badges.get(route.choice.key)
          // The raw id separates routes that share both a family and a provider name.
          const showId = modelFamilyKey(route.choice.model.id) !== row.family || row.routes.filter(item => (item.choice.provider.id === FREE_LANE_PROVIDER_ID ? freeLaneName : item.choice.provider.name) === name).length > 1
          const editable = onEditRoute !== undefined && provider.id !== FREE_LANE_PROVIDER_ID
          return (
            <div key={route.choice.key} className="dmp-route-row">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={`dmp-route-item${active ? ' is-active' : ''}`}
                onClick={() => {
                  setOpen(false)
                  onPick(row, route.choice)
                }}
              >
                <ProviderIcon id={providerMeta(provider.id).icon} label={name} size={15} colored />
                <span className="dmp-route-item-copy">
                  <span className="dmp-route-item-name">{name}</span>
                  {showId && <code>{route.choice.model.id}</code>}
                </span>
                {routeBadge?.context !== undefined && (
                  <small className="dmp-route-item-cap">
                    {formatTokenCount(routeBadge.context)}{routeBadge.output === undefined ? '' : ` → ${formatTokenCount(routeBadge.output)}`}
                  </small>
                )}
                {isFreeChoice(provider.id, route.choice.model.id) && <em className="dmp-pill is-free">FREE</em>}
                <span className="dmp-route-item-check" aria-hidden="true">{active ? <Icon name="check" size={14} /> : null}</span>
              </button>
              {editable && (
                <button
                  type="button"
                  className="dmp-route-edit"
                  title={`${editModelLabel} · ${name} / ${route.choice.model.id}`}
                  aria-label={`${editModelLabel}: ${name} / ${route.choice.model.id}`}
                  onClick={() => {
                    setOpen(false)
                    onEditRoute(route.choice)
                  }}
                >
                  <Icon name="edit" size={13} />
                </button>
              )}
            </div>
          )
        })}
      </Popover>
    </div>
  )
}

interface RowItemProps {
  row: ModelRow
  index: number
  isCursor: boolean
  isCurrent: boolean
  isFavorite: boolean
  isRecent: boolean
  badges: Map<string, ModelBadges>
  showProvider: boolean
  disabled: boolean
  freeLaneName: string
  currentLabel: string
  recentLabel: string
  reasoningLabel: string
  pickLabel: string
  countLabel: string
  /** Label of the row's non-chat kind (image, video, …), already translated. */
  kindLabel?: string
  visionLabel: string
  contextLabel: string
  outputLabel: string
  register: (index: number, node: HTMLButtonElement | null) => void
  onHover: () => void
  onChoose: () => void
  onPickRoute: (row: ModelRow, route: ModelChoice) => void
  onEditModel?: (choice: ModelChoice) => void
  onToggleFavorite: () => void
  editModelLabel: string
  addFavoriteLabel: string
  removeFavoriteLabel: string
}

/** One model row: title, id when it adds information, badges, route, star. */
function RowItem(props: RowItemProps): JSX.Element {
  const { row, badges } = props
  const primary = row.primary
  const badge = badges.get(primary.key)
  const free = row.routes.some(route => isFreeChoice(route.choice.provider.id, route.choice.model.id))
  const reasoning = row.routes.some(route => (route.choice.model.reasoning?.efforts.length ?? 0) > 0)
  // The raw id is shown only when the title does not already spell it out.
  const aliased = modelAlias(primary.model.id, primary.model.name) !== undefined
  const showId = aliased || row.routes.some(route => modelFamilyKey(route.choice.model.id) !== row.family)
  const providerName = primary.provider.id === FREE_LANE_PROVIDER_ID ? props.freeLaneName : primary.provider.name
  return (
    <div
      className={`dmp-result${props.isCursor ? ' is-cursor' : ''}${props.isCurrent ? ' is-current' : ''}`}
      onMouseEnter={props.onHover}
    >
      <button
        ref={node => props.register(props.index, node)}
        type="button"
        className="dmp-result-select"
        disabled={props.disabled}
        title={`${providerName} / ${primary.model.id}`}
        onClick={props.onChoose}
      >
        <span className="dmp-result-main">
          <span className="dmp-result-head">
            <span className="dmp-result-title">{row.title}</span>
            {props.isCurrent && <em className="dmp-result-tag is-current">{props.currentLabel}</em>}
            {props.isRecent && !props.isCurrent && <em className="dmp-result-tag">{props.recentLabel}</em>}
            {showId && <code className="dmp-result-id">{primary.model.id}</code>}
          </span>
          <span className="dmp-result-badges">
            {free && <em className="is-free">FREE</em>}
            {reasoning && <em className="is-reasoning">{props.reasoningLabel}</em>}
            {props.kindLabel !== undefined && <em className="is-kind">{props.kindLabel}</em>}
            {badge?.image === true && <em className="is-vision" title={props.visionLabel}><Icon name="eye" size={13} /></em>}
            {badge?.context !== undefined && (
              <em className="is-cap" title={`${props.contextLabel} ${formatTokenCount(badge.context)}${badge.output === undefined ? '' : ` · ${props.outputLabel} ${formatTokenCount(badge.output)}`}`}>
                {formatTokenCount(badge.context)}{badge.output === undefined ? '' : ` → ${formatTokenCount(badge.output)}`}
              </em>
            )}
          </span>
        </span>
      </button>
      {props.showProvider && (row.routes.length > 1
        ? <RouteMenu row={row} label={providerName} freeLaneName={props.freeLaneName} badges={badges} pickLabel={props.pickLabel} countLabel={props.countLabel} editModelLabel={props.editModelLabel} onPick={props.onPickRoute} onEditRoute={props.onEditModel} />
        : <span className="dmp-result-provider"><ProviderIcon id={providerMeta(primary.provider.id).icon} label={providerName} size={13} colored /><span>{providerName}</span></span>)}
      {props.onEditModel !== undefined && primary.provider.id !== FREE_LANE_PROVIDER_ID && (
        <button
          type="button"
          className="dmp-row-edit"
          disabled={props.disabled}
          title={`${props.editModelLabel} · ${providerName} / ${primary.model.id}`}
          aria-label={`${props.editModelLabel}: ${primary.model.id}`}
          onClick={() => props.onEditModel?.(primary)}
        >
          <Icon name="edit" size={14} />
        </button>
      )}
      <button
        type="button"
        className={`dmp-star${props.isFavorite ? ' is-favorite' : ''}`}
        title={props.isFavorite ? props.removeFavoriteLabel : props.addFavoriteLabel}
        aria-label={props.isFavorite ? props.removeFavoriteLabel : props.addFavoriteLabel}
        aria-pressed={props.isFavorite}
        onClick={props.onToggleFavorite}
      >
        <Icon name="star" size={15} filled={props.isFavorite} />
      </button>
    </div>
  )
}

interface TeamModeChipProps {
  useProjection: (key: string) => unknown
  setTeamMode: (enabled: boolean) => Promise<SelectionOutcome | undefined>
  disabled: boolean
  onError: (message: string) => void
  t: (key: string, params?: Record<string, unknown>) => string
}

/** Optional DSH 0.3 Agent Team toggle surfaced beside the composer seat when dsh-agent-team is loaded. */
function TeamModeChip({ useProjection, setTeamMode, disabled, onError, t }: TeamModeChipProps): JSX.Element | null {
  const mode = useProjection('agentTeam') as { enabled?: boolean } | undefined
  const modelSelection = useProjection('modelSelection') as { lastUsed?: unknown } | undefined
  const [pending, setPending] = useState(false)
  if (mode === undefined || typeof mode.enabled !== 'boolean') return null
  const enabled = mode.enabled
  const toggle = async () => {
    if (disabled || pending) return
    if (enabled && modelSelection?.lastUsed !== undefined && modelSelection.lastUsed !== null) {
      if (!window.confirm(t('team.disableConfirm'))) return
    }
    setPending(true)
    try {
      const outcome = await setTeamMode(!enabled)
      if (outcome !== undefined && outcome.ok === false) {
        onError(t('team.failed', { message: outcome.error?.message ?? 'unknown error' }))
      }
    } catch (cause) {
      onError(t('team.failed', { message: messageOf(cause) }))
    } finally {
      setPending(false)
    }
  }
  return (
    <button
      type="button"
      className={`dmp-team-chip${enabled ? ' is-on' : ''}`}
      role="switch"
      aria-checked={enabled}
      disabled={disabled || pending}
      title={`${t('team.label')} · ${t(enabled ? 'team.on' : 'team.off')}`}
      onClick={() => void toggle()}
    >
      <i className="dmp-team-dot" aria-hidden="true" />
      <span>{t('team.label')}</span>
    </button>
  )
}

export function ModelPalette({ locked, available, directory, load, select, api, isLoopback, useProjection, isRootSession, setTeamMode, t }: PaletteProps): JSX.Element {
  const rawSnapshot = useSyncExternalStore(directory.subscribe, directory.getSnapshot, directory.getSnapshot)
  const [freeLane, setFreeLane] = useState<FreeLaneSnapshot | null>(null)
  // Fetch the keyless lane once the palette can talk to the plugin host, then
  // merge it into the directory groups whenever the catalog lacks it.
  useEffect(() => {
    if (locked || !available) return
    const controller = new AbortController()
    void fetchFreeModelSnapshot(controller.signal).then(setFreeLane, () => {})
    return () => controller.abort()
  }, [locked, available])
  const groups = useMemo(() => (
    rawSnapshot.groups.some(group => group.id === FREE_LANE_PROVIDER_ID)
      ? rawSnapshot.groups
      : mergeFreeLaneGroup(rawSnapshot.groups, freeLane)
  ), [rawSnapshot.groups, freeLane])
  const snapshot = useMemo(() => (groups === rawSnapshot.groups ? rawSnapshot : { ...rawSnapshot, groups }), [rawSnapshot, groups])
  const choices = useMemo(() => flattenChoices(groups), [groups])
  const current = currentChoice(choices, snapshot.current)
  const freeLaneGroup = groups.find(group => group.id === FREE_LANE_PROVIDER_ID)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<ModelPaletteView>('models')
  const [query, setQuery] = useState('')
  const [providerId, setProviderId] = useState<string | null>(null)
  const [quickFilter, setQuickFilter] = useState<RowQuickFilter>('all')
  const [cursor, setCursor] = useState(0)
  const [capability, setCapability] = useState<RowCapability>('all')
  const [sort, setSort] = useState<RowSort>('recommended')
  const [resultLimit, setResultLimit] = useState(RESULT_PAGE_SIZE)
  const [merge, setMerge] = useStoredFlag(MERGE_KEY, true)
  const [routePreference, pinRoute] = useRoutePreference()
  const [favorites, setFavorites] = useStoredList(FAVORITES_KEY)
  const [recents, setRecents] = useStoredList(RECENTS_KEY)
  const [error, setError] = useState<string | null>(null)
  const [selectionBusy, setSelectionBusy] = useState(false)
  const selectingRef = useRef(false)
  const [quickProfiles, setQuickProfiles] = useQuickProfiles()
  const [previousSelection, setPreviousSelection] = useState<Selection | null>(null)
  const lastSelectionRef = useRef<Selection | null>(null)
  const leaveGuardRef = useRef<(() => boolean) | null>(null)
  const registerLeaveGuard = useCallback((guard: (() => boolean) | null) => { leaveGuardRef.current = guard }, [])
  const selectionDisabled = locked || !available || selectionBusy || snapshot.status === 'selecting'
  const searchRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([])

  const [railWidth, setRailWidth] = useState(readRailWidth)
  const railDragRef = useRef<{ startX: number; startWidth: number } | null>(null)
  useEffect(() => {
    try { localStorage.setItem(RAIL_WIDTH_KEY, String(railWidth)) } catch { /* storage unavailable */ }
  }, [railWidth])
  const onRailResizeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    railDragRef.current = { startX: event.clientX, startWidth: railWidth }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onRailResizeMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = railDragRef.current
    if (drag === null) return
    const next = Math.round(Math.min(RAIL_WIDTH_MAX, Math.max(RAIL_WIDTH_MIN, drag.startWidth + event.clientX - drag.startX)))
    setRailWidth(width => width === next ? width : next)
  }
  const onRailResizeEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (railDragRef.current === null) return
    railDragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const [providerRefresh, setProviderRefresh] = useState<{ id: string; phase: 'busy' | 'ok'; note?: string } | null>(null)
  const [prunePrompt, setPrunePrompt] = useState<{ missing: string[]; unsupported: string[] } | null>(null)
  const [laneQueryOptions, setLaneQueryOptions] = useState<{ stale: boolean; nonReasoning: boolean } | null>(null)
  useEffect(() => {
    if (providerRefresh === null || providerRefresh.phase !== 'ok') return
    const timer = setTimeout(() => setProviderRefresh(null), 6000)
    return () => clearTimeout(timer)
  }, [providerRefresh])

  const runLaneRefresh = async (options: { excludeStale: boolean; excludeNonReasoning: boolean }) => {
    setLaneQueryOptions(null)
    setProviderRefresh({ id: FREE_LANE_PROVIDER_ID, phase: 'busy' })
    try {
      const summary = await refreshFreeModelCatalog({ force: true, probe: true, ...options })
      const nextLane = await fetchFreeModelSnapshot().catch(() => null)
      if (nextLane !== null) setFreeLane(nextLane)
      const noteParts = [t('palette.freeRefreshed', { provider: t('palette.freeLaneName'), total: summary.available, added: summary.added, removed: summary.removed })]
      if ((summary.filteredStale ?? 0) > 0) noteParts.push(t('palette.queryFilteredStale', { count: summary.filteredStale ?? 0 }))
      if ((summary.filteredNonReasoning ?? 0) > 0) noteParts.push(t('palette.queryFilteredNonReasoning', { count: summary.filteredNonReasoning ?? 0 }))
      setProviderRefresh({ id: FREE_LANE_PROVIDER_ID, phase: 'ok', note: noteParts.join(' · ') })
      // After the query, ask only about previously configured models upstream
      // no longer carries (or explicitly refuses) — never delete silently.
      const missing = summary.missing ?? []
      const unsupported = summary.unsupported ?? []
      if (missing.length > 0 || unsupported.length > 0) setPrunePrompt({ missing, unsupported })
      load()
    } catch (cause) {
      setProviderRefresh(null)
      setError(t('palette.freeRefreshFailed', { provider: t('palette.freeLaneName'), message: messageOf(cause) }))
    }
  }

  const refreshProviderFreeModels = async (provider: CatalogGroup) => {
    if (locked || !available || providerRefresh?.phase === 'busy') return
    if (provider.id === FREE_LANE_PROVIDER_ID) {
      // Ask which categories to filter BEFORE the upstream query runs.
      setLaneQueryOptions({ stale: false, nonReasoning: false })
      return
    }
    setProviderRefresh({ id: provider.id, phase: 'busy' })
    try {
      const summary = await syncProviderFreeModels(provider.id, { manual: true })
      setProviderRefresh({
        id: provider.id,
        phase: 'ok',
        note: t('palette.freeRefreshed', { provider: provider.name, total: summary.total, added: summary.added, removed: summary.removed }),
      })
      load()
    } catch (cause) {
      setProviderRefresh(null)
      setError(t('palette.freeRefreshFailed', { provider: provider.name, message: messageOf(cause) }))
    }
  }

  const pruneBusyRef = useRef(false)
  const confirmPrune = async (ids: string[]) => {
    if (pruneBusyRef.current || ids.length === 0) return
    pruneBusyRef.current = true
    try {
      const outcome = await pruneFreeModelCatalog(ids)
      const nextLane = await fetchFreeModelSnapshot().catch(() => null)
      if (nextLane !== null) setFreeLane(nextLane)
      setPrunePrompt(prompt => prompt === null ? null : {
        missing: prompt.missing.filter(id => !outcome.pruned.includes(id)),
        unsupported: prompt.unsupported.filter(id => !outcome.pruned.includes(id)),
      })
      load()
    } catch (cause) {
      setError(t('palette.freeRefreshFailed', { provider: t('palette.freeLaneName'), message: messageOf(cause) }))
    } finally {
      pruneBusyRef.current = false
    }
  }

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const toggleGroupCollapsed = (key: string) => {
    setCollapsedGroups(current => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const providers = useMemo(() => [...groups].sort((left, right) => {
    // The keyless free lane is pinned right after the current provider so it
    // stays discoverable instead of sinking into the alphabetical pile.
    const currentProvider = snapshot.current?.provider
    const rank = (id: string) => id === currentProvider ? 0 : id === FREE_LANE_PROVIDER_ID ? 1 : 2
    return rank(left.id) - rank(right.id) || left.name.localeCompare(right.name)
  }), [groups, snapshot.current?.provider])

  const deferredQuery = useDeferredValue(query)
  const rowOptions = useMemo<RowOptions>(() => ({
    query: deferredQuery, providerId, favorites, recents, current: snapshot.current, quickFilter, capability, sort, merge, routePreference,
  }), [deferredQuery, providerId, favorites, recents, snapshot.current, quickFilter, capability, sort, merge, routePreference])
  // The rail counts describe the unfiltered catalog, not the current search.
  const allRows = useMemo(() => buildModelRows(choices, {
    query: '', providerId: null, favorites, recents, current: snapshot.current, merge, routePreference,
  }), [choices, favorites, recents, snapshot.current, merge, routePreference])
  const rows = useMemo(() => (deferredQuery === '' && providerId === null && quickFilter === 'all' && capability === 'all' && sort === 'recommended'
    ? allRows
    : buildModelRows(choices, rowOptions)), [allRows, choices, rowOptions, deferredQuery, providerId, quickFilter, capability, sort])
  const favoriteCount = useMemo(() => buildModelRows(choices, { query: '', providerId: null, favorites, recents, current: snapshot.current, quickFilter: 'favorites', capability: 'all', sort: 'recommended', merge, routePreference }).length, [choices, favorites, recents, snapshot.current, merge, routePreference])
  const recentCount = useMemo(() => buildModelRows(choices, { query: '', providerId: null, favorites, recents, current: snapshot.current, quickFilter: 'recents', capability: 'all', sort: 'recommended', merge, routePreference }).length, [choices, favorites, recents, snapshot.current, merge, routePreference])
  // Browsing the whole catalog groups rows (by vendor when merged, by provider
  // otherwise); searching, filtering and explicit sorts flatten the list.
  const grouped = useMemo(() => (providerId === null && deferredQuery.trim() === '' && quickFilter === 'all' && sort === 'recommended' && rows.length > 1
    ? groupRows(rows, merge ? 'vendor' : 'provider', snapshot.current?.provider)
    : null), [providerId, deferredQuery, quickFilter, sort, rows, merge, snapshot.current?.provider])
  const items = useMemo<Array<ResultItem>>(() => {
    if (grouped === null) return rows.map(row => ({ kind: 'row', row }) as ResultItem)
    const next: Array<ResultItem> = []
    for (const group of grouped) {
      next.push({ kind: 'header', group })
      if (collapsedGroups.has(group.key)) continue
      for (const row of group.rows) next.push({ kind: 'row', row })
    }
    return next
  }, [grouped, rows, collapsedGroups])
  const visibleRows = useMemo(() => grouped === null
    ? rows
    : grouped.flatMap(group => collapsedGroups.has(group.key) ? [] : group.rows), [grouped, rows, collapsedGroups])
  const choiceBudget = Math.max(resultLimit, cursor + 1)
  const displayed = useMemo(() => {
    const next: Array<ResultItem> = []
    let shown = 0
    for (const item of items) {
      if (item.kind === 'row') {
        if (shown >= choiceBudget) break
        shown += 1
      }
      next.push(item)
    }
    return next
  }, [items, choiceBudget])
  const displayedRowCount = displayed.reduce((count, item) => count + (item.kind === 'row' ? 1 : 0), 0)
  const hasFilters = query !== '' || providerId !== null || quickFilter !== 'all' || capability !== 'all' || sort !== 'recommended'
  // Rows under a provider group header already say which provider they are on.
  const showProvider = providerId === null && (merge || grouped === null)

  const show = useCallback((nextView: ModelPaletteView = 'models'): boolean => {
    if (!available || locked) return false
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setOpen(true)
    setView(nextView)
    setQuery('')
    setProviderId(null)
    setQuickFilter('all')
    setCursor(0)
    setError(null)
    load()
    return true
  }, [available, load, locked])

  const close = useCallback((force = false) => {
    if (!force && leaveGuardRef.current !== null && !leaveGuardRef.current()) return false
    setOpen(false)
    setError(null)
    return true
  }, [])

  // Provider (and optional model) whose editor should open when the provider tab mounts next.
  const [configTarget, setConfigTarget] = useState<{ providerId: string; modelId?: string } | null>(null)
  const changeView = (next: ModelPaletteView): boolean => {
    if (next === view) return true
    // Switching away from the provider editor asks about unsaved edits first.
    if (view === 'config' && leaveGuardRef.current !== null && !leaveGuardRef.current()) return false
    setView(next)
    setError(null)
    if (next !== 'models') setProviderId(null)
    return true
  }

  /** Jump from a provider in the model list straight to its editor. */
  const openProviderConfig = (id: string) => {
    setConfigTarget({ providerId: id })
    changeView('config')
  }

  /** Jump from any model row (favorites, recents, list, or quick profile) straight into its model editor modal. */
  const openModelConfig = (targetProviderId: string, targetModelId: string) => {
    if (targetProviderId === FREE_LANE_PROVIDER_ID) return
    setConfigTarget({ providerId: targetProviderId, modelId: targetModelId })
    changeView('config')
  }

  const resetFilters = () => {
    setQuery(''); setProviderId(null); setQuickFilter('all'); setCapability('all'); setSort('recommended')
    setCollapsedGroups(new Set())
  }

  useEffect(() => {
    const next = snapshot.current
    if (next === null) return
    const last = lastSelectionRef.current
    if (last !== null && (last.provider !== next.provider || last.model !== next.model)) setPreviousSelection({ ...last })
    lastSelectionRef.current = { ...next }
  }, [snapshot.current])

  useEffect(() => {
    if (!open || view !== 'models') return
    const frame = requestAnimationFrame(() => searchRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open, view])

  const activate = useCallback(async (selection: Selection, closeAfter = true): Promise<boolean> => {
    if (locked || !available || selectingRef.current || snapshot.status === 'selecting') return false
    if (leaveGuardRef.current !== null && !leaveGuardRef.current()) return false
    const choice = choices.find(item => item.provider.id === selection.provider && item.model.id === selection.model)
    if (choice === undefined) { setError(t('quick.unavailable')); return false }
    selectingRef.current = true
    setSelectionBusy(true)
    setError(null)
    try {
      if (mayNeedReasoningCompatibility(choice.provider.id, choice.model.id, choice.model.name)) {
        const repaired = await ensureSelectionCompatibility(api, choice.provider.id, choice.model.id)
        if (repaired.length > 0) load()
      }
      if (selection.reasoningEffort !== undefined && !choice.model.reasoning?.efforts.some(effort => effort.id === selection.reasoningEffort)) {
        const changed = await ensureSelectionReasoning(api, selection.provider, selection.model)
        if (changed) load()
      }
      const outcome = await select({ ...selection })
      if (outcome?.ok !== true) {
        const reason = outcome?.error?.message ?? ''
        setError(reason === '' ? t('palette.selectFailed') : t('palette.selectFailedReason', { message: reason }))
        return false
      }
      setRecents(pushRecent(recents, choice.key))
      if (closeAfter) close(true)
      return true
    } catch (cause) {
      setError(t('palette.selectFailedReason', { message: messageOf(cause) }))
      return false
    } finally {
      selectingRef.current = false
      setSelectionBusy(false)
    }
  }, [locked, available, snapshot.status, choices, api, load, select, recents, setRecents, close, t])

  const chooseEffort = (value: string) => snapshot.current === null ? undefined : activate({
    provider: snapshot.current.provider, model: snapshot.current.model,
    ...(value === '' ? {} : { reasoningEffort: value }),
  }, false)

  const pickRoute = (row: ModelRow, route: ModelChoice) => {
    // Remember the route so this model keeps using it next time.
    pinRoute(row.family, route.provider.id)
    void activate(route.selection)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || modalLayerDepth() > 0) return
      if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey) {
        if (event.key.toLocaleLowerCase() === 'm') {
          event.preventDefault()
          if (!event.repeat && previousSelection !== null) void activate(previousSelection)
          return
        }
        const slot = /^Digit([1-3])$/u.exec(event.code)
        if (slot !== null && quickProfiles[Number(slot[1]) - 1] !== undefined) {
          event.preventDefault()
          if (!event.repeat) void activate(quickProfiles[Number(slot[1]) - 1]!.selection)
          return
        }
      }
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLocaleLowerCase() === 'm') {
        event.preventDefault()
        if (event.repeat) return
        if (open) close()
        else show()
        return
      }
      if (!open) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key === 'Tab' && dialogRef.current !== null) {
        const controls = [...dialogRef.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], summary, [tabindex]')]
          .filter(element => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0)
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
        return
      }
      if (view === 'models' && event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const tag = (event.target as HTMLElement | null)?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          event.preventDefault()
          searchRef.current?.focus()
          return
        }
      }
      if (view !== 'models' || event.target !== searchRef.current) return
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setCursor(value => Math.min(value + 1, Math.max(0, visibleRows.length - 1)))
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setCursor(value => Math.max(0, value - 1))
        return
      }
      if (event.key === 'Enter' && visibleRows[cursor] !== undefined) {
        event.preventDefault()
        void activate(visibleRows[cursor]!.primary.selection)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, view, visibleRows, cursor, activate, previousSelection, quickProfiles, close, show])

  useEffect(() => {
    setCursor(0)
    setResultLimit(RESULT_PAGE_SIZE)
  }, [query, providerId, quickFilter, capability, sort, merge])

  useEffect(() => {
    setCursor(value => Math.min(value, Math.max(0, visibleRows.length - 1)))
  }, [visibleRows.length])

  useEffect(() => {
    rowRefs.current[cursor]?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  const currentLabel = current === undefined ? snapshot.current?.model ?? t('trigger.fallback') : modelTitle(current.model.id, current.model.name)
  const providerLabel = current === undefined
    ? snapshot.current?.provider
    : current.provider.id === FREE_LANE_PROVIDER_ID ? t('palette.freeLaneName') : current.provider.name
  const currentReasoning = current?.model.reasoning
  const currentEffort = snapshot.current?.reasoningEffort ?? currentReasoning?.defaultEffort ?? ''
  // Stops follow the current model's declared efforts only, in canonical order —
  // a model without xhigh never shows an xhigh stop, and a non-reasoning model
  // shows no effort control at all.
  const reasoningOptions = (currentReasoning?.efforts ?? [])
    .filter(effort => effort.id !== '')
    .slice()
    .sort((left, right) => {
      const leftIndex = REASONING_LEVELS.indexOf(left.id as (typeof REASONING_LEVELS)[number])
      const rightIndex = REASONING_LEVELS.indexOf(right.id as (typeof REASONING_LEVELS)[number])
      return (leftIndex < 0 ? REASONING_LEVELS.length : leftIndex) - (rightIndex < 0 ? REASONING_LEVELS.length : rightIndex)
    })
  const hasEffortControl = snapshot.current !== null && reasoningOptions.length > 0
  const badgesCacheRef = useRef<Map<string, ModelBadges>>(new Map())
  const [badges, setBadges] = useState<Map<string, ModelBadges>>(new Map())
  useEffect(() => {
    badgesCacheRef.current = new Map()
  }, [groups])
  const badgeTargetsKey = useMemo(() => JSON.stringify(displayed.flatMap(item => item.kind === 'row'
    ? item.row.routes.map(route => [route.choice.provider.id, route.choice.model.id])
    : [])), [displayed])
  useEffect(() => {
    if (!open || view !== 'models') return
    const controller = new AbortController()
    const cache = badgesCacheRef.current
    const missing = new Map<string, Set<string>>()
    for (const [provider, model] of JSON.parse(badgeTargetsKey) as Array<[string, string]>) {
      if (cache.has(choiceKey(provider, model))) continue
      const set = missing.get(provider) ?? new Set<string>()
      set.add(model)
      missing.set(provider, set)
    }
    if (missing.size === 0) {
      setBadges(current => current === cache ? current : new Map(cache))
      return
    }
    // Resolve uncached models in parallel (bounded concurrency 4) while preserving already-cached badges.
    void (async () => {
      const entries = [...missing.entries()]
      let changed = false
      for (let batch = 0; batch < entries.length; batch += 4) {
        if (controller.signal.aborted) return
        await Promise.all(entries.slice(batch, batch + 4).map(async ([provider, modelSet]) => {
          const models = [...modelSet]
          try {
            for (let offset = 0; offset < models.length; offset += 100) {
              const resolved = await resolveProviderModels({ provider, models: models.slice(offset, offset + 100) }, controller.signal)
              for (const model of resolved) {
                cache.set(choiceKey(provider, model.id), {
                  context: model.contextWindow, output: model.maxTokens,
                  image: model.input?.includes('image') === true,
                })
                changed = true
              }
            }
          } catch (cause) {
            if (!controller.signal.aborted) console.warn('[dsh-model-palette] model metadata unavailable', cause)
          }
        }))
        if (!controller.signal.aborted && changed) setBadges(new Map(cache))
      }
    })()
    return () => controller.abort()
  }, [open, view, badgeTargetsKey, groups])

  useEffect(() => {
    if (!open) return
    const origin = returnFocusRef.current
    return () => origin?.focus()
  }, [open])

  const toolView = view === 'models' ? null : view
  const dialogLabel = toolView === null ? t('palette.title') : t(TOOL_VIEW_COPY[toolView].title)
  const registerRow = useCallback((index: number, node: HTMLButtonElement | null) => { rowRefs.current[index] = node }, [])
  const selectedProvider = providerId === null ? undefined : groups.find(group => group.id === providerId)
  const laneName = t('palette.freeLaneName')

  const previousChoice = choices.find(choice => choice.provider.id === previousSelection?.provider && choice.model.id === previousSelection?.model)
  const previousTitle = previousChoice === undefined ? previousSelection?.model : modelTitle(previousChoice.model.id, previousChoice.model.name)

  return (
    <div className="dmp-launcher">
      <button
        type="button"
        className={`dmp-trigger${selectionBusy ? ' is-busy' : ''}`}
        disabled={selectionDisabled}
        onClick={() => show()}
        title={`${currentLabel}${providerLabel === undefined ? '' : ` · ${providerLabel}`} · Alt+M`}
        aria-label={t('trigger.aria')}
        aria-keyshortcuts="Alt+M"
      >
        {snapshot.current !== null && (
          <ProviderIcon id={providerMeta(snapshot.current.provider).icon} label={providerLabel ?? snapshot.current.provider} size={14} colored />
        )}
        <span className="dmp-trigger-model">{currentLabel}</span>
        {providerLabel !== undefined && <span className="dmp-trigger-provider">· {providerLabel}</span>}
        <span className="dmp-trigger-caret" aria-hidden="true">▾</span>
      </button>

      {previousSelection !== null && <button type="button" className="dmp-back-switch"
        disabled={selectionDisabled || previousChoice === undefined}
        title={t('quick.switchBackHint', { model: previousTitle ?? previousSelection.model })}
        aria-label={t('quick.switchBack', { model: previousTitle ?? previousSelection.model })}
        aria-keyshortcuts="Alt+Shift+M"
        onClick={() => void activate(previousSelection)}>↶</button>}
      {quickProfiles.slice(0, 3).map((profile, index) => <button type="button" className="dmp-quick-chip" key={profile.id}
        aria-keyshortcuts={`Alt+Shift+${index + 1}`}
        disabled={selectionDisabled || !choices.some(choice => choice.provider.id === profile.selection.provider && choice.model.id === profile.selection.model)}
        title={`${profile.selection.provider} / ${profile.selection.model} · ${profile.selection.reasoningEffort ?? t('palette.providerDefault')} · Alt+Shift+${index + 1}`}
        onClick={() => void activate(profile.selection)}>{profile.name}</button>)}
      {!open && error !== null && <span className="dmp-launcher-error" role="alert">{error}<button type="button" aria-label={t('quick.dismissError')} onClick={() => setError(null)}>×</button></span>}

      {!locked && available && hasEffortControl && (
        <SeatEffortPopover
          value={currentEffort}
          options={reasoningOptions}
          defaultLabel={t('palette.providerDefault')}
          label={t('palette.effort')}
          disabled={selectionDisabled}
          onChange={value => void chooseEffort(value)}
        />
      )}

      {!locked && available && isRootSession === true && useProjection !== undefined && setTeamMode !== undefined && (
        <TeamModeChip
          useProjection={useProjection}
          setTeamMode={setTeamMode}
          disabled={selectionDisabled}
          onError={setError}
          t={t}
        />
      )}

      {open && createPortal(
        <div className="dmp-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) close()
        }}>
          <section ref={dialogRef} className="dmp-dialog" role="dialog" aria-modal="true" aria-label={dialogLabel}>
            <header className="dmp-topbar">
              <nav className="dmp-tabs" role="tablist" aria-label={t('tab.label')}>
                {VIEWS.map(entry => (
                  <button
                    key={entry.id}
                    type="button"
                    role="tab"
                    aria-selected={view === entry.id}
                    data-view={entry.id}
                    className={`dmp-tab${view === entry.id ? ' is-active' : ''}`}
                    onClick={() => {
                      // The tab itself opens the first provider; only the rail names a target.
                      if (entry.id === 'config') setConfigTarget(null)
                      changeView(entry.id)
                    }}
                  >
                    <Icon name={entry.icon} />
                    <span>{t(entry.label)}</span>
                  </button>
                ))}
              </nav>
              {toolView !== null
                ? <p className="dmp-topbar-copy">{t(TOOL_VIEW_COPY[toolView].subtitle)}</p>
                : <span className="dmp-topbar-hint" aria-hidden="true"><kbd>Alt+M</kbd><kbd>Esc</kbd></span>}
              <button type="button" className="dmp-close" onClick={() => close()} aria-label={t('palette.close')}><Icon name="close" size={16} /></button>
            </header>

            {view === 'models' && (
              <div className="dmp-toolbar">
                <div className="dmp-search">
                  <Icon name="search" size={15} />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={event => setQuery(event.currentTarget.value)}
                    placeholder={t('palette.search')}
                    aria-label={t('palette.search')}
                    title={t('palette.searchHint')}
                  />
                  {query !== '' && <button type="button" onClick={() => setQuery('')} aria-label={t('palette.clear')}>×</button>}
                </div>
                <div className="dmp-segments" role="radiogroup" aria-label={t('palette.capability')}>
                  {CAPABILITIES.map(entry => (
                    <button
                      key={entry.id}
                      type="button"
                      role="radio"
                      aria-checked={capability === entry.id}
                      className={`dmp-segment${capability === entry.id ? ' is-active' : ''}`}
                      onClick={() => setCapability(entry.id)}
                    >{t(entry.label)}</button>
                  ))}
                </div>
                <select
                  className="dmp-sort"
                  value={sort}
                  aria-label={t('palette.sort')}
                  title={t('palette.sort')}
                  onChange={event => setSort(event.currentTarget.value as RowSort)}
                >
                  {SORTS.map(entry => <option key={entry.id} value={entry.id}>{t(entry.label)}</option>)}
                </select>
                {providerId === null && (
                  <button
                    type="button"
                    className={`dmp-toggle${merge ? ' is-on' : ''}`}
                    aria-pressed={merge}
                    title={t(merge ? 'palette.mergeDuplicatesHint' : 'palette.mergeDuplicates')}
                    onClick={() => setMerge(!merge)}
                  >
                    <Icon name="merge" size={15} />
                    <span>{t('palette.mergeDuplicates')}</span>
                  </button>
                )}
                <span className="dmp-toolbar-count" role="status">{t('palette.resultCount', { count: rows.length })}</span>
              </div>
            )}

            {(view === 'models' || view === 'quick') && error !== null && (
              <div className="dmp-banner is-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={() => setError(null)} aria-label={t('palette.close')}>×</button>
              </div>
            )}
            {view === 'models' && snapshot.error !== null && (
              <div className="dmp-banner is-error" role="alert">
                <span>{snapshot.error}</span>
                <button type="button" onClick={load}>{t('palette.retry')}</button>
              </div>
            )}
            {providerRefresh?.phase === 'ok' && providerRefresh.note !== undefined && (
              <div className="dmp-banner is-ok" role="status">{providerRefresh.note}</div>
            )}

            {laneQueryOptions !== null && (
              <div className="dmp-card is-warn" role="dialog" aria-label={t('palette.queryPrefTitle')}>
                <div className="dmp-card-head">
                  <strong>{t('palette.queryPrefTitle')}</strong>
                  <button type="button" onClick={() => setLaneQueryOptions(null)} aria-label={t('palette.close')}>×</button>
                </div>
                <p>{t('palette.queryPrefHint')}</p>
                <div className="dmp-choice-row">
                  {([['stale', 'palette.queryPrefStale'], ['nonReasoning', 'palette.queryPrefNonReasoning']] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="checkbox"
                      aria-checked={laneQueryOptions[key]}
                      className={`dmp-choice${laneQueryOptions[key] ? ' is-on' : ''}`}
                      onClick={() => setLaneQueryOptions(current => current === null ? current : { ...current, [key]: !current[key] })}
                    >
                      <span className="dmp-checkbox" aria-hidden="true">{laneQueryOptions[key] ? <Icon name="check" size={12} /> : null}</span>
                      {t(label)}
                    </button>
                  ))}
                </div>
                <div className="dmp-card-foot">
                  <button type="button" className="dmp-btn" onClick={() => setLaneQueryOptions(null)}>{t('palette.cancel')}</button>
                  <button type="button" className="dmp-btn is-primary" onClick={() => { if (laneQueryOptions !== null) void runLaneRefresh({ excludeStale: laneQueryOptions.stale, excludeNonReasoning: laneQueryOptions.nonReasoning }) }}>
                    {t('palette.queryRun')}
                  </button>
                </div>
              </div>
            )}

            {prunePrompt !== null && (prunePrompt.missing.length > 0 || prunePrompt.unsupported.length > 0) && (
              <div className="dmp-card is-warn" role="dialog" aria-label={t('palette.pruneTitle')}>
                <div className="dmp-card-head">
                  <strong>{t('palette.pruneTitle')}</strong>
                  <button type="button" onClick={() => setPrunePrompt(null)} aria-label={t('palette.close')}>×</button>
                </div>
                <p>{t('palette.pruneHint')}</p>
                {prunePrompt.missing.length > 0 && (
                  <div className="dmp-card-row">
                    <span><em>{t('palette.pruneMissing', { count: prunePrompt.missing.length })}</em><small>{laneModelNames(prunePrompt.missing, groups)}</small></span>
                    <button type="button" className="dmp-btn is-danger" onClick={() => void confirmPrune(prunePrompt.missing)}>{t('palette.pruneDelete')}</button>
                  </div>
                )}
                {prunePrompt.unsupported.length > 0 && (
                  <div className="dmp-card-row">
                    <span><em>{t('palette.pruneUnsupported', { count: prunePrompt.unsupported.length })}</em><small>{laneModelNames(prunePrompt.unsupported, groups)}</small></span>
                    <button type="button" className="dmp-btn is-danger" onClick={() => void confirmPrune(prunePrompt.unsupported)}>{t('palette.pruneDelete')}</button>
                  </div>
                )}
                <div className="dmp-card-foot">
                  <button type="button" className="dmp-btn is-primary" onClick={() => setPrunePrompt(null)}>{t('palette.pruneKeepAll')}</button>
                </div>
              </div>
            )}

            {/* The rail keeps its stored width but always leaves the list about 380px in narrow windows. */}
            <div className="dmp-body" style={view === 'models' ? { gridTemplateColumns: `min(${railWidth}px, max(170px, calc(100% - 380px))) 5px minmax(0, 1fr)` } : undefined}>
              {view === 'models' && <>
                <nav className="dmp-rail" aria-label={t('palette.providers')}>
                  <div className="dmp-rail-scroll">
                    <button
                      type="button"
                      className={`dmp-rail-item${providerId === null && quickFilter === 'all' ? ' is-active' : ''}`}
                      onClick={() => { if (changeView('models')) resetFilters() }}
                    >
                      <span className="dmp-rail-icon"><Icon name="all" size={15} /></span>
                      <span className="dmp-rail-label">{t('palette.allModels')}</span>
                      <small>{allRows.length}</small>
                    </button>
                    <div className="dmp-provider-item is-free-lane">
                      <button
                        type="button"
                        className={`dmp-rail-item is-free-lane${providerId === FREE_LANE_PROVIDER_ID ? ' is-active' : ''}`}
                        onClick={() => { if (changeView('models')) { setProviderId(FREE_LANE_PROVIDER_ID); setQuickFilter('all') } }}
                        title={t('palette.freeLaneHint')}
                      >
                        <span className="dmp-rail-icon"><ProviderIcon id="free" size={15} colored /></span>
                        <span className="dmp-rail-label">{laneName}</span>
                        <small>{freeLaneGroup?.models.length ?? 0}</small>
                        <em className="dmp-pill is-free">FREE</em>
                      </button>
                      <button
                        type="button"
                        className={`dmp-provider-refresh${providerRefresh?.id === FREE_LANE_PROVIDER_ID && providerRefresh.phase === 'busy' ? ' is-busy' : providerRefresh?.id === FREE_LANE_PROVIDER_ID && providerRefresh.phase === 'ok' ? ' is-done' : ''}`}
                        disabled={selectionDisabled || providerRefresh?.id === FREE_LANE_PROVIDER_ID && providerRefresh.phase === 'busy'}
                        title={t('palette.freeRefresh', { provider: laneName })}
                        aria-label={t('palette.freeRefresh', { provider: laneName })}
                        onClick={() => { if (freeLaneGroup !== undefined) void refreshProviderFreeModels(freeLaneGroup) }}
                      ><Icon name="refresh" size={14} /></button>
                    </div>
                    <button
                      type="button"
                      className={`dmp-rail-item${providerId === null && quickFilter === 'favorites' ? ' is-active' : ''}`}
                      onClick={() => { if (changeView('models')) { setProviderId(null); setQuickFilter('favorites') } }}
                    >
                      <span className="dmp-rail-icon"><Icon name="star" size={15} /></span>
                      <span className="dmp-rail-label">{t('palette.favorites')}</span>
                      <small>{favoriteCount}</small>
                    </button>
                    <button
                      type="button"
                      className={`dmp-rail-item${providerId === null && quickFilter === 'recents' ? ' is-active' : ''}`}
                      onClick={() => { if (changeView('models')) { setProviderId(null); setQuickFilter('recents') } }}
                    >
                      <span className="dmp-rail-icon"><Icon name="history" size={15} /></span>
                      <span className="dmp-rail-label">{t('palette.recents')}</span>
                      <small>{recentCount}</small>
                    </button>
                    <div className="dmp-rail-divider" />
                    <div className="dmp-rail-label-group">{t('palette.configuredProviders')}</div>
                    {providers.filter(provider => provider.id !== FREE_LANE_PROVIDER_ID).map((provider) => {
                      const refreshable = providerHasFreeModels(provider.id, provider.models.map(model => model.id))
                      const refreshState = providerRefresh?.id === provider.id ? providerRefresh : null
                      const counts = countChatModels(provider.models.map(model => model.id))
                      return (
                        <div key={provider.id} className="dmp-provider-item">
                          <button
                            type="button"
                            className={`dmp-rail-item${providerId === provider.id ? ' is-active' : ''}`}
                            onClick={() => { if (changeView('models')) { setProviderId(provider.id); setQuickFilter('all') } }}
                            title={`${provider.name} · ${provider.id}`}
                          >
                            <span className="dmp-rail-icon"><ProviderIcon id={providerMeta(provider.id).icon} label={provider.name} size={15} colored /></span>
                            <span className="dmp-rail-label">{provider.name}</span>
                            <small>{counts.chat}</small>
                          </button>
                          {refreshable && (
                            <button
                              type="button"
                              className={`dmp-provider-refresh${refreshState?.phase === 'busy' ? ' is-busy' : refreshState?.phase === 'ok' ? ' is-done' : ''}`}
                              disabled={selectionDisabled || refreshState?.phase === 'busy'}
                              title={t('palette.freeRefresh', { provider: provider.name })}
                              aria-label={t('palette.freeRefresh', { provider: provider.name })}
                              onClick={() => void refreshProviderFreeModels(provider)}
                            ><Icon name="refresh" size={14} /></button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </nav>
                <div
                  className="dmp-rail-resizer"
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={t('palette.railResize')}
                  title={t('palette.railResizeHint')}
                  onPointerDown={onRailResizeStart}
                  onPointerMove={onRailResizeMove}
                  onPointerUp={onRailResizeEnd}
                  onPointerCancel={onRailResizeEnd}
                  onDoubleClick={() => setRailWidth(RAIL_WIDTH_DEFAULT)}
                />
              </>}

              {view === 'models' ? <main className="dmp-results">
                <div className="dmp-narrow-rail" role="tablist" aria-label={t('palette.providers')}>
                  <button type="button" className={`dmp-chip${providerId === null && quickFilter === 'all' ? ' is-active' : ''}`} onClick={() => { resetFilters() }}>{t('palette.allModels')}<small>{allRows.length}</small></button>
                  <button type="button" className={`dmp-chip${providerId === FREE_LANE_PROVIDER_ID ? ' is-active' : ''}`} onClick={() => { setProviderId(FREE_LANE_PROVIDER_ID); setQuickFilter('all') }}><ProviderIcon id="free" size={12} colored />{laneName}</button>
                  <button type="button" className={`dmp-chip${providerId === null && quickFilter === 'favorites' ? ' is-active' : ''}`} onClick={() => { setProviderId(null); setQuickFilter('favorites') }}><Icon name="star" size={12} />{t('palette.favorites')}<small>{favoriteCount}</small></button>
                  {providers.filter(provider => provider.id !== FREE_LANE_PROVIDER_ID).map(provider => (
                    <button key={provider.id} type="button" className={`dmp-chip${providerId === provider.id ? ' is-active' : ''}`} onClick={() => { setProviderId(provider.id); setQuickFilter('all') }}>
                      <ProviderIcon id={providerMeta(provider.id).icon} label={provider.name} size={13} colored />
                      {provider.name}
                    </button>
                  ))}
                </div>
                {(() => {
                  // The head names the selected provider and carries its two actions:
                  // open its editor, and (when it has free models) refresh them.
                  if (selectedProvider === undefined) return null
                  const isLane = selectedProvider.id === FREE_LANE_PROVIDER_ID
                  const name = isLane ? laneName : selectedProvider.name
                  const refreshState = providerRefresh?.id === selectedProvider.id ? providerRefresh : null
                  const refreshable = providerHasFreeModels(selectedProvider.id, selectedProvider.models.map(model => model.id))
                  return (
                    <div className="dmp-list-head">
                      <span className="dmp-rail-icon"><ProviderIcon id={providerMeta(selectedProvider.id).icon} label={name} size={15} colored /></span>
                      <strong>{name}</strong>
                      <small>{t('palette.modelCount', { count: rows.length })}</small>
                      {!isLane && (
                        <button
                          type="button"
                          className="dmp-list-config"
                          disabled={selectionDisabled}
                          title={t('palette.configureProvider', { provider: name })}
                          aria-label={t('palette.configureProvider', { provider: name })}
                          onClick={() => openProviderConfig(selectedProvider.id)}
                        >
                          <Icon name="providers" size={14} />
                          {t('palette.configure')}
                        </button>
                      )}
                      {refreshable && (
                        <button
                          type="button"
                          className={`dmp-list-refresh${refreshState?.phase === 'busy' ? ' is-busy' : refreshState?.phase === 'ok' ? ' is-done' : ''}`}
                          disabled={selectionDisabled || refreshState?.phase === 'busy'}
                          title={t('palette.freeRefresh', { provider: name })}
                          onClick={() => void refreshProviderFreeModels(selectedProvider)}
                        >
                          <Icon name="refresh" size={14} />
                          {refreshState?.phase === 'busy' ? t('palette.freeRefreshRunning') : t('palette.freeRefreshShort')}
                        </button>
                      )}
                    </div>
                  )
                })()}
                {snapshot.status === 'loading' && rows.length === 0 && <div className="dmp-empty">{t('palette.loading')}</div>}
                {snapshot.status !== 'loading' && rows.length === 0 && <div className="dmp-empty"><span>{t('palette.empty')}</span><small>{t('palette.searchHint')}</small>{hasFilters && <button type="button" className="dmp-btn" onClick={resetFilters}>{t('palette.resetFilters')}</button>}</div>}
                {(() => {
                  let index = 0
                  return displayed.map(item => {
                    if (item.kind === 'header') {
                      const collapsed = collapsedGroups.has(item.group.key)
                      const isLane = item.group.key === FREE_LANE_PROVIDER_ID
                      return (
                        <div key={`header:${item.group.key}`} className={`dmp-group${collapsed ? ' is-collapsed' : ''}`}>
                          <button type="button" onClick={() => toggleGroupCollapsed(item.group.key)} aria-expanded={!collapsed}>
                            <span className="dmp-rail-icon"><ProviderIcon id={item.group.icon} label={isLane ? laneName : item.group.label} size={14} colored /></span>
                            <strong>{isLane ? laneName : item.group.key === 'other' ? t('palette.vendorOther') : item.group.label}</strong>
                            <small>{item.group.rows.length}</small>
                            {isLane && <em className="dmp-pill is-free">FREE</em>}
                            <Icon name="chevron" size={14} className="dmp-group-chevron" />
                          </button>
                        </div>
                      )
                    }
                    const row = item.row
                    const position = index++
                    const isCurrent = snapshot.current !== null && row.routes.some(route => route.choice.provider.id === snapshot.current!.provider && route.choice.model.id === snapshot.current!.model)
                    const isFavorite = row.routes.some(route => favorites.includes(route.choice.key))
                    return <RowItem
                      key={row.key}
                      row={row}
                      index={position}
                      isCursor={position === cursor}
                      isCurrent={isCurrent}
                      isFavorite={isFavorite}
                      isRecent={row.routes.some(route => recents.includes(route.choice.key))}
                      badges={badges}
                      showProvider={showProvider}
                      disabled={selectionDisabled}
                      freeLaneName={laneName}
                      currentLabel={t('palette.current')}
                      recentLabel={t('palette.recent')}
                      reasoningLabel={t('palette.reasoningBadge')}
                      pickLabel={t('palette.routePick')}
                      countLabel={t('palette.routeCount', { count: row.routes.length })}
                      kindLabel={row.kind === 'chat' ? undefined : t(`modelKind.${row.kind}`)}
                      visionLabel={t('config.inputTextImage')}
                      contextLabel={t('config.contextWindow')}
                      outputLabel={t('config.maxTokens')}
                      register={registerRow}
                      onHover={() => setCursor(position)}
                      onChoose={() => void activate(row.primary.selection)}
                      onPickRoute={pickRoute}
                      onEditModel={choice => openModelConfig(choice.provider.id, choice.model.id)}
                      onToggleFavorite={() => {
                        if (isFavorite) {
                          const routeKeys = new Set(row.routes.map(route => route.choice.key))
                          setFavorites(favorites.filter(key => !routeKeys.has(key)))
                        } else {
                          setFavorites(toggleFavorite(favorites, row.primary.key))
                        }
                      }}
                      editModelLabel={t('palette.editModel')}
                      addFavoriteLabel={t('favorite.add')}
                      removeFavoriteLabel={t('favorite.remove')}
                    />
                  })
                })()}
                {displayedRowCount < visibleRows.length && <button type="button" className="dmp-load-more" onClick={() => setResultLimit(Math.max(resultLimit, cursor + 1) + RESULT_PAGE_SIZE)}>
                  {t('palette.showMore', { count: visibleRows.length - displayedRowCount })}
                </button>}
              </main> : view === 'quick' ? (
                <QuickProfilesPanel profiles={quickProfiles} current={snapshot.current} choices={choices} busy={selectionDisabled}
                  onChange={setQuickProfiles} onActivate={selection => void activate(selection)} onEditModel={openModelConfig} onReload={load} t={t} />
              ) : view === 'media' ? (
                <MediaPanel t={t} />
              ) : view === 'config' ? (
                <ConfigPanel api={api} isLoopback={isLoopback} initialProviderId={configTarget?.providerId} initialModelId={configTarget?.modelId} onLeaveGuardChange={registerLeaveGuard} t={t} />
              ) : (
                <RelayPanel onOpenConfig={() => changeView('config')} t={t} />
              )}
            </div>

            {view === 'models' && (
              <footer className="dmp-footer">
                <div className="dmp-current">
                  <span>{t('palette.current')}</span>
                  {snapshot.current !== null && (
                    <ProviderIcon id={providerMeta(snapshot.current.provider).icon} label={providerLabel ?? snapshot.current.provider} size={14} colored />
                  )}
                  <strong>{currentLabel}</strong>
                  {providerLabel !== undefined && <small>{providerLabel}</small>}
                  {snapshot.current !== null && snapshot.current.provider !== FREE_LANE_PROVIDER_ID && (
                    <button
                      type="button"
                      className="dmp-current-edit"
                      disabled={selectionDisabled}
                      title={`${t('palette.editCurrentModel')} · ${snapshot.current.provider} / ${snapshot.current.model}`}
                      aria-label={t('palette.editCurrentModel')}
                      onClick={() => { if (snapshot.current !== null) openModelConfig(snapshot.current.provider, snapshot.current.model) }}
                    >
                      <Icon name="edit" size={13} />
                    </button>
                  )}
                </div>
                {hasEffortControl && (
                  <EffortControl
                    value={currentEffort}
                    options={reasoningOptions}
                    defaultLabel={t('palette.providerDefault')}
                    label={t('palette.effort')}
                    disabled={selectionDisabled}
                    onChange={value => void chooseEffort(value)}
                  />
                )}
                {snapshot.failures.length > 0 && <span className="dmp-failures" title={snapshot.failures.map((item) => `${item.name}: ${item.message}`).join('\n')}>{t('palette.failures')} ({snapshot.failures.length})</span>}
              </footer>
            )}
          </section>
        </div>,
        document.body,
      )}
    </div>
  )
}
