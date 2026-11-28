import { providerProfiles, stringField } from './model-config.ts'
import type { PaletteApi } from './remote-compat.ts'

/** The DSH settings namespace that owns provider profiles. */
const SETTINGS_NAMESPACE = 'llm-pi-ai'

export interface ProviderStatus {
  /** Whether the provider's credential reference resolves to a stored key. */
  credential?: 'configured' | 'missing'
  /** Catalog load failure reported by the directory snapshot. */
  error?: string
}

/**
 * Resolve the per-provider state the palette rail shows.
 *
 * Credential state comes from one settings read plus one credentials read, the
 * same pair the configuration panel uses for its card badges. Both calls are
 * read-only and carry no key material; any failure leaves the state unknown
 * rather than reporting a provider as broken.
 */
export async function resolveProviderStatus(api: PaletteApi): Promise<Record<string, ProviderStatus>> {
  const response = await api.settings.describe({})
  if (!response.result.ok) return {}
  const view = response.result.value.namespaces.find(entry => entry.ns === SETTINGS_NAMESPACE)
  if (view === undefined) return {}
  const profiles = providerProfiles(view.user ?? view.value)
  const status: Record<string, ProviderStatus> = {}
  const refsByProvider = new Map<string, string>()
  for (const [providerId, profile] of Object.entries(profiles)) {
    const ref = stringField(profile, 'apiKeyEnv')
    if (ref === '') continue
    refsByProvider.set(providerId, ref)
    status[providerId] = {}
  }
  const refs = [...new Set(refsByProvider.values())]
  if (refs.length === 0) return status
  const described = await api.credentials.describe({ refs })
  if (!described.result.ok) return status
  const credentials = described.result.value.credentials
  for (const [providerId, ref] of refsByProvider) {
    status[providerId] = { ...status[providerId], credential: credentials[ref]?.configured === true ? 'configured' : 'missing' }
  }
  return status
}

/** Merge directory failures into the credential status map. */
export function withCatalogFailures(
  status: Record<string, ProviderStatus>,
  failures: ReadonlyArray<{ id: string; message: string }>,
): Record<string, ProviderStatus> {
  if (failures.length === 0) return status
  const next = { ...status }
  for (const failure of failures) next[failure.id] = { ...next[failure.id], error: failure.message }
  return next
}
