import { describe, expect, it } from 'vitest'
import { resolveProviderStatus, withCatalogFailures } from '../src/client/provider-status.ts'
import type { PaletteApi } from '../src/client/remote-compat.ts'

function api(options: {
  providers?: Record<string, Record<string, unknown>>
  configured?: Record<string, boolean>
  settingsOk?: boolean
} = {}): PaletteApi {
  const providers = options.providers ?? {
    'opencode-go': { apiKeyEnv: 'OPENCODE_API_KEY' },
    logfare: { apiKeyEnv: 'LOGFARE_API_KEY' },
    nvidia: { apiKeyEnv: 'NVIDIA_API_KEY' },
    'dsh-free-models': {},
  }
  return {
    settings: {
      describe: async () => options.settingsOk === false
        ? { result: { ok: false, error: { code: 'X', message: 'nope' } } as never }
        : {
            result: {
              ok: true,
              value: {
                namespaces: [{
                  ns: 'llm-pi-ai',
                  revision: 1,
                  schema: {},
                  value: { providers },
                  user: { providers },
                  applies: 'live',
                  secrets: [],
                }],
              },
            },
          },
    },
    credentials: {
      describe: async ({ refs }: { refs: string[] }) => ({
        result: {
          ok: true,
          value: {
            credentials: Object.fromEntries(refs.map((ref: string) => [ref, {
              configured: options.configured?.[ref] ?? true,
              writable: true,
            }])),
          },
        },
      }),
      set: async () => ({ result: { ok: true, value: undefined } }),
    },
  } as unknown as PaletteApi
}

describe('provider status', () => {
  it('reports a configured key per provider', async () => {
    const status = await resolveProviderStatus(api())
    expect(status['opencode-go']?.credential).toBe('configured')
    expect(status.logfare?.credential).toBe('configured')
    expect(status['dsh-free-models']).toBeUndefined()
  })

  it('marks a provider whose credential is not stored as missing', async () => {
    const status = await resolveProviderStatus(api({ configured: { NVIDIA_API_KEY: false } }))
    expect(status.nvidia?.credential).toBe('missing')
    expect(status['opencode-go']?.credential).toBe('configured')
  })

  it('stays unknown when the settings read fails', async () => {
    await expect(resolveProviderStatus(api({ settingsOk: false }))).resolves.toEqual({})
  })

  it('merges catalog failures over the credential status', () => {
    const merged = withCatalogFailures({ nvidia: { credential: 'configured' } }, [{ id: 'nvidia', message: 'boom' }])
    expect(merged.nvidia).toEqual({ credential: 'configured', error: 'boom' })
    expect(withCatalogFailures({}, [])).toEqual({})
  })
})
