/** Named model selections, with explicit update, reorder and undo controls. */
import { useId, useRef, useState } from 'react'
import { Icon } from './icons.tsx'
import { modelTitle } from './model-identity.ts'
import { ProviderIcon } from './ProviderIcon.tsx'
import { providerMeta } from './provider-catalog.ts'
import { QUICK_PROFILE_NAME_LIMIT, moveQuickProfile, sameSelection, saveQuickProfile, type QuickProfile } from './quick-profiles.ts'
import type { ModelChoice, Selection } from './types.ts'

interface QuickProfilesProps {
  profiles: QuickProfile[]
  current: Selection | null
  choices: ModelChoice[]
  busy: boolean
  onChange: (profiles: QuickProfile[]) => void
  onActivate: (selection: Selection) => void
  onEditModel?: (providerId: string, modelId: string) => void
  onReload: () => void
  t: (key: string, params?: Record<string, unknown>) => string
}

/**
 * Manage local named selections without writing provider configuration.
 * @param props Current selection, available directory and shortcut actions.
 * @returns Labeled save form and ordered shortcut cards.
 */
export function QuickProfilesPanel({ profiles, current, choices, busy, onChange, onActivate, onEditModel, onReload, t }: QuickProfilesProps): JSX.Element {
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleted, setDeleted] = useState<{ profile: QuickProfile; index: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const errorId = useId()
  const nameInput = useRef<HTMLInputElement>(null)
  const editing = profiles.find(profile => profile.id === editingId)
  const selection = editing?.selection ?? current

  const change = (next: QuickProfile[]): boolean => {
    try {
      onChange(next)
      setError(null)
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'quick.storageFailed')
      return false
    }
  }

  const save = () => {
    if (selection === null || busy) return
    try {
      const profile = { id: editing?.id ?? crypto.randomUUID(), name, selection }
      if (!change(saveQuickProfile(profiles, profile))) return
      setFeedback(t('quick.saved', { name: name.trim() }))
      setName('')
      setEditingId(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'quick.storageFailed')
    }
  }

  const undo = () => {
    if (deleted === null) return
    try {
      if (profiles.some(profile => profile.id === deleted.profile.id || profile.name.toLocaleLowerCase() === deleted.profile.name.toLocaleLowerCase())) throw new Error('quick.nameTaken')
      const restored = saveQuickProfile(profiles, deleted.profile)
      const index = restored.findIndex(profile => profile.id === deleted.profile.id)
      const profile = restored.splice(index, 1)[0]!
      restored.splice(Math.min(deleted.index, restored.length), 0, profile)
      if (change(restored)) { setDeleted(null); setFeedback(t('quick.restored')) }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'quick.storageFailed')
    }
  }

  const describe = (selection: Selection): [string, string] => {
    const choice = choices.find(item => item.provider.id === selection.provider && item.model.id === selection.model)
    const model = choice === undefined ? selection.model : modelTitle(choice.model.id, choice.model.name)
    const provider = (choice?.provider.name ?? selection.provider) + (selection.reasoningEffort === undefined ? '' : ` · ${selection.reasoningEffort}`)
    return [model, provider]
  }

  return (
    <main className="dmp-quick-panel">
      <section className="dmp-card">
        <div className="dmp-card-head">
          <div className="dmp-card-title">
            <span className="dmp-card-icon" aria-hidden="true"><Icon name="quick" size={16} /></span>
            <div><h3>{t('quick.saveTitle')}</h3><p>{t('quick.description')}</p></div>
          </div>
        </div>
        {error !== null && <p id={errorId} className="dmp-banner is-error" role="alert">{t(error)}</p>}
        {feedback !== null && <p className="dmp-banner is-ok" role="status">{feedback}</p>}
        <form onSubmit={event => { event.preventDefault(); save() }} className="dmp-form">
          <label className="dmp-field dmp-span-2">
            <span>{t('quick.name')}</span>
            <input ref={nameInput} autoFocus required value={name} maxLength={QUICK_PROFILE_NAME_LIMIT} placeholder={t('quick.namePlaceholder')}
              disabled={busy} onChange={event => setName(event.currentTarget.value)} aria-invalid={error === 'quick.nameInvalid' || error === 'quick.nameTaken'} aria-describedby={error === null ? undefined : errorId} />
          </label>
          <div className="dmp-field dmp-span-2">
            <span>{t('quick.currentSelection')}</span>
            {selection === null
              ? <p className="dmp-note">{t('quick.noCurrent')}</p>
              : <div className="dmp-quick-selection"><ProviderIcon id={providerMeta(selection.provider).icon} label={describe(selection)[1]} size={15} colored /><strong>{describe(selection)[0]}</strong><span>{describe(selection)[1]}</span></div>}
          </div>
          <div className="dmp-field is-actions dmp-span-2">
            <button type="submit" className="dmp-btn is-primary" disabled={busy || selection === null || name.trim() === ''}>{t(editing === undefined ? 'quick.saveCurrent' : 'quick.saveName')}</button>
            {editingId !== null && <button type="button" className="dmp-btn" disabled={busy} onClick={() => { setEditingId(null); setName(''); setError(null) }}>{t('quick.cancelEdit')}</button>}
            <button type="button" className="dmp-btn" disabled={busy} onClick={onReload}>{t('quick.refresh')}</button>
          </div>
        </form>
      </section>

      {deleted !== null && <div className="dmp-banner is-ok dmp-quick-undo" role="status"><span>{t('quick.deleted', { name: deleted.profile.name })}</span><button type="button" className="dmp-btn" disabled={busy} onClick={undo}>{t('quick.undo')}</button></div>}
      {profiles.length === 0 && <div className="dmp-empty">{t('quick.empty')}</div>}
      <ol className="dmp-quick-list">
        {profiles.map((profile, index) => {
          const choice = choices.find(item => item.provider.id === profile.selection.provider && item.model.id === profile.selection.model)
          const active = sameSelection(current, profile.selection)
          const [model, provider] = describe(profile.selection)
          return (
            <li key={profile.id} className={`dmp-quick-card${active ? ' is-current' : ''}`}>
              <div className="dmp-quick-card-head">
                <button type="button" className="dmp-quick-activate" disabled={busy || choice === undefined} onClick={() => onActivate(profile.selection)}>
                  <strong>{profile.name}</strong>
                  {index < 3 && <kbd>Alt+Shift+{index + 1}</kbd>}
                </button>
                {active && <em className="dmp-pill is-reasoning">{t('palette.current')}</em>}
                <button type="button" className="dmp-icon-btn" disabled={busy || index === 0} aria-label={t('quick.moveUp', { name: profile.name })} title={t('quick.moveUp', { name: profile.name })} onClick={() => change(moveQuickProfile(profiles, profile.id, -1))}>↑</button>
                <button type="button" className="dmp-icon-btn" disabled={busy || index === profiles.length - 1} aria-label={t('quick.moveDown', { name: profile.name })} title={t('quick.moveDown', { name: profile.name })} onClick={() => change(moveQuickProfile(profiles, profile.id, 1))}>↓</button>
              </div>
              <div className="dmp-quick-selection"><ProviderIcon id={providerMeta(profile.selection.provider).icon} label={choice?.provider.name ?? profile.selection.provider} size={15} colored /><strong>{model}</strong><span>{provider}</span></div>
              {choice === undefined && <p className="dmp-quick-unavailable">{t('quick.unavailable')}</p>}
              <div className="dmp-card-actions">
                <button type="button" className="dmp-btn" disabled={busy} onClick={() => {
                  setEditingId(profile.id); setName(profile.name); setError(null)
                  nameInput.current?.focus()
                  nameInput.current?.scrollIntoView({ block: 'nearest' })
                }}>{t('quick.rename')}</button>
                <button type="button" className="dmp-btn" disabled={busy || current === null} onClick={() => {
                  if (current !== null && change(saveQuickProfile(profiles, { ...profile, selection: current }))) setFeedback(t('quick.updated', { name: profile.name }))
                }}>{t('quick.updateCurrent')}</button>
                {onEditModel !== undefined && profile.selection.provider !== 'dsh-free-models' && (
                  <button type="button" className="dmp-btn" disabled={busy} onClick={() => onEditModel(profile.selection.provider, profile.selection.model)}>
                    <Icon name="edit" size={13} />{t('palette.editModel')}
                  </button>
                )}
                <button type="button" className="dmp-btn is-danger-quiet" disabled={busy} onClick={() => {
                  if (change(profiles.filter(item => item.id !== profile.id))) {
                    setDeleted({ profile, index })
                    setFeedback(null)
                    if (editingId === profile.id) { setEditingId(null); setName('') }
                  }
                }}>{t('quick.remove')}</button>
              </div>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
