import { describe, expect, it, vi } from 'vitest'
import { paletteApi } from '../src/client/remote-compat.ts'

describe('paletteApi', () => {
  it('adapts alpha.3 positional Remotes and modelCatalog', async () => {
    const settingsDescribe = vi.fn(async () => ({ ok: true, value: { namespaces: [] } }))
    const settingsMutate = vi.fn(async () => ({ ok: true, value: { ns: 'test' } }))
    const credentialsDescribe = vi.fn(async () => ({ ok: true, value: { KEY: { configured: true, writable: true } } }))
    const credentialsSet = vi.fn(async () => ({ ok: true, value: undefined }))
    const discoverModels = vi.fn(async () => ({ ok: true, value: [{ id: 'model' }] }))
    const modelCatalog = vi.fn(async () => ({ ok: true, value: { groups: [] } }))
    const api = paletteApi({
      settings: { describe: settingsDescribe, mutate: settingsMutate },
      credentials: { describe: credentialsDescribe, set: credentialsSet },
      llm: { discoverModels },
      session: { modelCatalog },
    } as never)

    await expect(api.settings.describe({})).resolves.toEqual({ result: { ok: true, value: { namespaces: [] } } })
    await expect(api.settings.mutate({ ns: 'test', ops: [], expectedRevision: 3 })).resolves.toEqual({
      result: { ok: true, value: { ns: 'test' } },
    })
    await expect(api.credentials.describe({ refs: ['KEY'] })).resolves.toEqual({
      result: { ok: true, value: { credentials: { KEY: { configured: true, writable: true } } } },
    })
    await expect(api.credentials.set({ ref: 'KEY', value: 'secret' })).resolves.toEqual({
      result: { ok: true, value: undefined },
    })
    await expect(api.llm.discoverModels({ settingsNs: 'llm-pi-ai', provider: 'test' })).resolves.toEqual({
      result: { ok: true, value: { models: [{ id: 'model' }] } },
    })
    await expect(api.llm.models({})).resolves.toEqual({ result: { ok: true, value: { groups: [] } } })

    expect(settingsMutate).toHaveBeenCalledWith('test', [], 3)
    expect(credentialsDescribe).toHaveBeenCalledWith(['KEY'])
    expect(credentialsSet).toHaveBeenCalledWith('KEY', 'secret')
    expect(discoverModels).toHaveBeenCalledWith('llm-pi-ai', { provider: 'test' })
    expect(modelCatalog).toHaveBeenCalledWith()
  })

  it('rejects non-JSON settings values before invoking the Remote', async () => {
    const settingsMutate = vi.fn()
    const api = paletteApi({ settings: { mutate: settingsMutate } } as never)

    await expect(api.settings.mutate({
      ns: 'test',
      ops: [{ op: 'set', path: ['value'], value: Number.NaN }],
    })).rejects.toThrow('settings operation 0 value must contain only finite JSON numbers')
    expect(settingsMutate).not.toHaveBeenCalled()
  })

  it('prefers DSH 0.3 remote.models.catalog() when present and falls back to 0.2 session.modelCatalog()', async () => {
    const modelsCatalog = vi.fn(async () => ({ ok: true, value: { groups: [{ id: 'meta', name: 'Meta', models: [] }] } }))
    const sessionCatalog = vi.fn(async () => ({ ok: true, value: { groups: [] } }))
    const api03 = paletteApi({
      models: { catalog: modelsCatalog },
      session: { modelCatalog: sessionCatalog },
    } as never)

    await expect(api03.llm.models({})).resolves.toEqual({
      result: { ok: true, value: { groups: [{ id: 'meta', name: 'Meta', models: [] }] } },
    })
    expect(modelsCatalog).toHaveBeenCalledTimes(1)
    expect(sessionCatalog).not.toHaveBeenCalled()

    const api03Only = paletteApi({ models: { catalog: modelsCatalog }, session: {} } as never)
    await expect(api03Only.llm.models({})).resolves.toEqual({
      result: { ok: true, value: { groups: [{ id: 'meta', name: 'Meta', models: [] }] } },
    })
  })

  it('uses getModelsRemote bridge without triggering Cordis 4.2 uninjected property throws on ctx.remote', async () => {
    const modelsCatalog = vi.fn(async () => ({ ok: true as const, value: { groups: [{ id: 'openai', name: 'OpenAI', models: [] }] } }))
    const strictCordisProxy = new Proxy({ session: {} }, {
      get(target, prop) {
        if (prop === 'models') throw new Error('cannot get property "remote.models" without inject')
        return Reflect.get(target, prop)
      },
    })
    const api = paletteApi(strictCordisProxy as never, {
      getModelsRemote: () => ({ catalog: modelsCatalog }),
    })

    await expect(api.llm.models({})).resolves.toEqual({
      result: { ok: true, value: { groups: [{ id: 'openai', name: 'OpenAI', models: [] }] } },
    })
    expect(modelsCatalog).toHaveBeenCalledTimes(1)
  })

  it('catches Cordis 4.2 uninjected remote.models throws and falls back cleanly to session.modelCatalog() or UNAVAILABLE', async () => {
    const sessionCatalog = vi.fn(async () => ({ ok: true, value: { groups: [{ id: 'legacy', name: 'Legacy', models: [] }] } }))
    const strictWithLegacy = new Proxy({ session: { modelCatalog: sessionCatalog } }, {
      get(target, prop) {
        if (prop === 'models') throw new Error('cannot get property "remote.models" without inject')
        return Reflect.get(target, prop)
      },
    })
    const apiLegacy = paletteApi(strictWithLegacy as never, { getModelsRemote: () => undefined })
    await expect(apiLegacy.llm.models({})).resolves.toEqual({
      result: { ok: true, value: { groups: [{ id: 'legacy', name: 'Legacy', models: [] }] } },
    })
    expect(sessionCatalog).toHaveBeenCalledTimes(1)

    const strictWithoutAny = new Proxy({ session: {} }, {
      get(target, prop) {
        if (prop === 'models') throw new Error('cannot get property "remote.models" without inject')
        return Reflect.get(target, prop)
      },
    })
    const apiUnavailable = paletteApi(strictWithoutAny as never, { getModelsRemote: () => undefined })
    await expect(apiUnavailable.llm.models({})).resolves.toMatchObject({
      result: { ok: false, error: { code: 'UNAVAILABLE' } },
    })
  })
})
