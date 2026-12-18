import type { ClientRemote, ConnectionHandle } from '@deepseek-ai/dsh-api-remotes/client'
import { ModelPalette } from './ModelPalette.tsx'
import { en, NS, zh } from './locales.ts'
import { paletteApi, type ModelsCatalogRemote } from './remote-compat.ts'
import type { DirectoryStore, PaletteProps, Selection, SelectionOutcome } from './types.ts'
import './style.css'

interface LocaleService {
  register(namespace: string, dictionaries: { zh: Record<string, string>; en: Record<string, string> }): () => void
}

interface DirectoryHandle {
  store: DirectoryStore
  load(): Promise<void>
  select(selection: Selection): Promise<SelectionOutcome | undefined>
}

interface ModelDirectoryService {
  directoryFor(sessionId: string): DirectoryHandle
}

interface SubagentAddress {
  mode?: string
}

interface SessionService {
  subagentAddress(sessionId: string): SubagentAddress | undefined
}

interface AgentTeamsRemote {
  setEnabled(sessionId: string, enabled: boolean): Promise<SelectionOutcome>
}

interface SlotRegistrationScope {
  slots: {
    inject(name: string, factory: () => () => void, label: string): void
    register(
      definition: {
        name: string
        locale: string
        priority: number
        registrant: string
        inject(sessionId: string): Omit<PaletteProps, 'locked' | 't'>
      },
      component: typeof ModelPalette,
    ): () => void
  }
  modelDirectories: ModelDirectoryService
  sessions: SessionService
}

interface ClientContext {
  locale: LocaleService
  remote: ClientRemote
  effect(factory: () => () => void, label: string): void
  get(name: 'connection'): ConnectionHandle
  get(name: 'remote.models'): ModelsCatalogRemote | undefined
  get(name: 'remote.agentTeams'): AgentTeamsRemote | undefined
  inject(services: string[], callback: (scope: SlotRegistrationScope & { remote?: ClientRemote; effect?(factory: () => () => void, label: string): void }) => void): void
  slots: {
    inject(name: string, factory: () => () => void, label: string): void
  }
}

export const inject = [
  'locale', 'sessions', 'slots', 'modelDirectories', 'connection',
  'remote', 'remote.settings', 'remote.credentials', 'remote.llm', 'remote.session',
]

export function apply(ctx: ClientContext): void {
  const connection = ctx.get('connection')
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-model-palette: dictionaries')
  // Optional DSH 0.3 model catalog bridge: never blocks DSH 0.2 hosts, and avoids
  // accessing uninjected `ctx.remote.models` which throws in Cordis 4.2.
  let modelsRemote: ModelsCatalogRemote | undefined
  ctx.inject(['remote.models'], (scope) => {
    modelsRemote = (scope.remote as unknown as { models?: ModelsCatalogRemote } | undefined)?.models
    scope.effect?.(() => () => { modelsRemote = undefined }, 'dsh-model-palette: models-catalog bridge')
  })
  // Optional DSH 0.3 Agent Team bridge: never blocks hosts without dsh-agent-team.
  let agentTeams: AgentTeamsRemote | undefined
  ctx.inject(['remote.agentTeams'], (scope) => {
    agentTeams = (scope.remote as unknown as { agentTeams?: AgentTeamsRemote } | undefined)?.agentTeams
    scope.effect?.(() => () => { agentTeams = undefined }, 'dsh-model-palette: agent-team bridge')
  })
  const api = paletteApi(ctx.remote, {
    getModelsRemote: () => modelsRemote ?? ctx.get('remote.models'),
  })
  ctx.inject(['slots', 'modelDirectories', 'sessions'], (scope) => {
    scope.slots.inject(
      'conversation.input.model',
      () => scope.slots.register({
        name: 'conversation.input.model',
        locale: NS,
        priority: -2,
        registrant: 'dsh-model-palette',
        inject: (sessionId) => {
          const directory = scope.modelDirectories.directoryFor(sessionId)
          const subagent = scope.sessions.subagentAddress(sessionId)
          // DSH 0.3 allows continuable subagents to select models in addition to root sessions.
          const isRootSession = subagent === undefined
          const available = isRootSession || subagent?.mode === 'continuable'
          return {
            available,
            isRootSession,
            directory: directory.store,
            load: () => {
              if (available) directory.load().catch((error) => {
                console.error('[dsh-model-palette] model directory load failed', error)
              })
            },
            select: async (selection: Selection) => {
              if (!available) return undefined
              try {
                return await directory.select(selection)
              } catch (error) {
                console.error('[dsh-model-palette] model selection failed', error)
                return undefined
              }
            },
            setTeamMode: isRootSession
              ? async (enabled: boolean) => {
                const remote = agentTeams ?? ctx.get('remote.agentTeams')
                if (typeof remote?.setEnabled !== 'function') return undefined
                return remote.setEnabled(sessionId, enabled)
              }
              : undefined,
            api,
            isLoopback: connection.isLoopback,
          }
        },
      }, ModelPalette),
      'dsh-model-palette: composer model seat',
    )
  })
}
