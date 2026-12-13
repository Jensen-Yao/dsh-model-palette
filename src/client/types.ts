export interface ReasoningLevel {
  id: string
  name: string
  description?: string
}

export interface CatalogModel {
  id: string
  name: string
  description?: string
  reasoning?: {
    defaultEffort?: string
    efforts: ReasoningLevel[]
  }
}

export interface CatalogGroup {
  id: string
  name: string
  models: CatalogModel[]
}

export interface CatalogFailure {
  id: string
  name: string
  message: string
}

export interface CurrentSelection {
  provider: string
  model: string
  reasoningEffort?: string
}

export interface DirectorySnapshot {
  current: CurrentSelection | null
  groups: CatalogGroup[]
  failures: CatalogFailure[]
  status: 'idle' | 'loading' | 'selecting' | 'ready' | 'error'
  error: string | null
}

export interface DirectoryStore {
  subscribe(listener: () => void): () => void
  getSnapshot(): DirectorySnapshot
}

export interface Selection {
  provider: string
  model: string
  reasoningEffort?: string
}

/** The selection outcome the DSH 0.1.6 composer seat face returns. */
export interface SelectionOutcome {
  ok?: boolean
  error?: { message?: string }
}

export interface ModelChoice {
  key: string
  provider: CatalogGroup
  model: CatalogModel
  selection: Selection
  catalogIndex: number
}

export interface PaletteProps {
  locked: boolean
  available: boolean
  directory: DirectoryStore
  load: () => void
  select: (selection: Selection) => Promise<SelectionOutcome | undefined>
  api: PaletteApi
  isLoopback: boolean
  /** Standard DSH session projection hook (supplied by the host slot runtime). */
  useProjection?: (key: string) => unknown
  /** True on root sessions; subagents never expose Agent Team controls. */
  isRootSession?: boolean
  /** Optional DSH 0.3 Agent Team mode toggle bridge when dsh-agent-team is loaded. */
  setTeamMode?: (enabled: boolean) => Promise<SelectionOutcome | undefined>
  t: (key: string, params?: Record<string, unknown>) => string
}
import type { PaletteApi } from './remote-compat.ts'
