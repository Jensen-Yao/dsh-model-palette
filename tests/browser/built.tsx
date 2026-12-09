/**
 * Built-artifact smoke mount: loads lib/client.js exactly the way the host
 * does (through window.__ModuleLoader__), applies the plugin to a stand-in
 * client context, and mounts whatever component it registered in the composer
 * slot. Styles must come from the bundle itself, so this file imports none.
 */
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import * as JsxRuntime from 'react/jsx-runtime'
import { createRoot } from 'react-dom/client'
import type { PaletteProps } from '../../src/client/types.ts'
import { translate, type Fixture } from './fixture.ts'
// @ts-expect-error the bundle only exists after a build
import bundle from '../../lib/client.js?raw'

type Require = (name: string) => unknown

interface LoadedModule {
  id: string
  factory: (require: Require) => unknown
}

interface SlotDefinition {
  inject(sessionId: string): Omit<PaletteProps, 'locked' | 't'>
}

interface ClientPlugin {
  inject: string[]
  apply: (ctx: unknown) => void
}

export function mountBuilt(fixture: Fixture): void {
  try {
    mount(fixture)
  } catch (error) {
    // A load failure must be visible on the page, not only in the console.
    const root = document.getElementById('root')!
    root.textContent = ''
    root.appendChild(Object.assign(document.createElement('pre'), { role: 'alert', textContent: `Built bundle failed to mount:\n${error instanceof Error ? error.stack : String(error)}` }))
  }
}

function mount(fixture: Fixture): void {
  const modules = new Map<string, unknown>()
  ;(window as unknown as { __ModuleLoader__: unknown }).__ModuleLoader__ = {
    load: ({ id, factory }: LoadedModule) => {
      modules.set(id, factory((name: string) => {
        if (name === 'react') return React
        if (name === 'react-dom') return ReactDOM
        if (name === 'react/jsx-runtime') return JsxRuntime
        throw new Error(`the built palette asked for ${name}, which the host does not provide`)
      }))
    },
  }
  // Indirect eval: the bundle is host-shaped script text that calls the loader itself.
  ;(0, eval)(bundle as string)
  const plugin = modules.get('dsh-model-palette') as ClientPlugin | undefined
  if (plugin === undefined) throw new Error('lib/client.js did not register the dsh-model-palette module')

  // Stand-in for the client context the host hands to apply().
  const dictionaries: Record<string, Record<string, string>> = {}
  let registration: { definition: SlotDefinition; component: React.ComponentType<PaletteProps> } | null = null
  const scope = {
    slots: {
      inject: (_name: string, register: () => () => void) => register(),
      register: (definition: SlotDefinition, component: React.ComponentType<PaletteProps>) => {
        registration = { definition, component }
        return () => {}
      },
    },
    modelDirectories: { directoryFor: () => fixture.directory },
    sessions: { subagentAddress: () => undefined },
  }
  const ctx = {
    locale: {
      register: (namespace: string, entries: Record<string, Record<string, string>>) => {
        Object.assign(dictionaries, entries)
        void namespace
        return () => {}
      },
    },
    remote: fixture.remote,
    effect: (factory: () => () => void) => factory(),
    get: () => ({ isLoopback: true }),
    inject: (_services: string[], callback: (scope: typeof scope) => void) => callback(scope),
    slots: {},
  }
  plugin.apply(ctx)
  if (registration === null) throw new Error('the plugin registered nothing in the composer slot')

  const props = registration.definition.inject('fixture-session')
  createRoot(document.getElementById('root')!).render(
    <registration.component {...props} locked={fixture.controls.isLocked()} t={(key, params) => translate(dictionaries, key, params)} />,
  )
}
