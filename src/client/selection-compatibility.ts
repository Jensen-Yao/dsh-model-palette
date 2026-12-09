import { ensureModelReasoning, providerProfiles, repairProviderCompatibility } from './model-config.ts'
import { BUNDLED_PRESET_REGISTRY } from './model-presets.ts'
import type { PaletteApi } from './remote-compat.ts'
import { settingsEntry } from '../settings-namespace.ts'

const SETTINGS_NAMESPACE = 'llm-pi-ai'

/** Whether a catalog choice may need DeepSeek replay compatibility on a custom route. */
export function mayNeedReasoningCompatibility(
  providerId: string,
  modelId: string,
  modelName: string,
): boolean {
  if (providerId === 'deepseek') return false
  return `${modelId} ${modelName}`.toLocaleLowerCase().includes('deepseek')
}

/**
 * Repair the selected user-configured model before DSH switches to it.
 * Static or inherited routes remain untouched.
 */
export async function ensureSelectionCompatibility(
  api: Pick<PaletteApi, 'settings'>,
  providerId: string,
  modelId: string,
): Promise<string[]> {
  const described = await api.settings.describe({})
  if (!described.result.ok) throw new Error(described.result.error.message)
  const namespace = settingsEntry(described.result.value.namespaces, SETTINGS_NAMESPACE)
  if (namespace === undefined) return []
  const profiles = providerProfiles(namespace.user ?? namespace.value)
  const profile = profiles[providerId]
  if (profile === undefined) return []
  const repaired = repairProviderCompatibility(profile, modelId)
  if (!repaired.changed) return []
  const mutation = await api.settings.mutate({
    ns: namespace.ns,
    ops: [{ op: 'set', path: ['providers', providerId], value: repaired.profile }],
    expectedRevision: namespace.revision,
  })
  if (!mutation.result.ok) throw new Error(mutation.result.error.message)
  return repaired.repairedModels
}

/**
 * Ensure a selected model offers reasoning levels before one is submitted: the
 * levels the registry knows the vendor declares, all seven for anything else.
 */
export async function ensureSelectionReasoning(
  api: Pick<PaletteApi, 'settings'>,
  providerId: string,
  modelId: string,
): Promise<boolean> {
  const described = await api.settings.describe({})
  if (!described.result.ok) throw new Error(described.result.error.message)
  const namespace = settingsEntry(described.result.value.namespaces, SETTINGS_NAMESPACE)
  if (namespace === undefined) throw new Error('The llm-pi-ai settings namespace is not loaded')
  const userProfiles = providerProfiles(namespace.user)
  const effectiveProfiles = providerProfiles(namespace.value)
  const profile = userProfiles[providerId] ?? effectiveProfiles[providerId]
  if (profile === undefined) throw new Error(`Provider ${providerId} is not configurable through llm-pi-ai`)
  const updated = ensureModelReasoning(providerId, profile, modelId, BUNDLED_PRESET_REGISTRY.presets)
  if (!updated.changed) return false
  const mutation = await api.settings.mutate({
    ns: namespace.ns,
    ops: [{ op: 'set', path: ['providers', providerId], value: updated.profile }],
    expectedRevision: namespace.revision,
  })
  if (!mutation.result.ok) throw new Error(mutation.result.error.message)
  return true
}
