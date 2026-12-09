import { useRef, useState } from 'react'
import { Popover } from './popover.tsx'

export interface EffortControlProps {
  value: string
  options: ReadonlyArray<{ id: string; name: string }>
  defaultLabel: string
  label: string
  disabled: boolean
  onChange: (value: string) => void
}

const LEVEL_ORDER = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'] as const

const SHORT_LABELS: Record<string, string> = {
  off: 'Off',
  minimal: 'Min',
  low: 'Low',
  medium: 'Med',
  high: 'High',
  xhigh: 'XHigh',
  max: 'Max',
}

/**
 * Resolve how many bars to fill out of `bars` for a given stop within the
 * model's actual offered levels. Avoids collisions where `medium` and `high`
 * previously both maxed out a 3-bar ladder.
 */
export function effortGlyphScale(
  id: string,
  activeIds: readonly string[],
): { kind: 'default' } | { kind: 'bars'; filled: number; total: number } {
  if (id === '') return { kind: 'default' }
  const ordered = activeIds.filter(level => level !== '' && level !== 'off')
  const total = Math.max(ordered.length, 3)
  if (id === 'off') return { kind: 'bars', filled: 0, total }
  const rank = ordered.indexOf(id)
  if (rank >= 0) {
    // Map [0 .. ordered.length - 1] proportionally onto [1 .. total].
    const filled = ordered.length <= 1
      ? total
      : Math.max(1, Math.min(total, Math.round(((rank + 1) / ordered.length) * total)))
    return { kind: 'bars', filled, total }
  }
  const fallback = Math.max(1, LEVEL_ORDER.indexOf(id as (typeof LEVEL_ORDER)[number]))
  return { kind: 'bars', filled: Math.min(total, fallback), total }
}

/** Short stop label that stays legible even on 6–8 stop ladders. */
function stopShortLabel(stop: { id: string; name: string }): string {
  if (stop.id === '') {
    // Keep concise text for the provider-default stop ("默认" or "Auto").
    return /[\u4e00-\u9fff]/u.test(stop.name) ? '默认' : 'Auto'
  }
  return SHORT_LABELS[stop.id] ?? stop.name
}

/**
 * Ascending-bar glyph: every stop draws the model's exact ladder with bars
 * proportional to its rank among offered levels. Provider default is a hollow
 * ring; "off" is an empty muted ladder.
 */
export function EffortGlyph({ id, activeIds }: { id: string; activeIds: readonly string[] }): JSX.Element {
  const scale = effortGlyphScale(id, activeIds)
  if (scale.kind === 'default') {
    return (
      <svg className="dmp-effort-glyph" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
        <circle cx="6" cy="6" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  const unit = scale.total > 4 ? 2.4 : 2.8
  const gap = scale.total > 4 ? 1.4 : 1.7
  const height = 11
  const width = scale.total * unit + (scale.total - 1) * gap
  return (
    <svg className="dmp-effort-glyph" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" focusable="false">
      {Array.from({ length: scale.total }, (_, bar) => {
        const barHeight = Math.max(unit, ((bar + 1) / scale.total) * height)
        return (
          <rect
            key={bar}
            x={bar * (unit + gap)}
            y={height - barHeight}
            width={unit}
            height={barHeight}
            rx={0.9}
            fill="currentColor"
            opacity={bar < scale.filled ? 1 : 0.24}
          />
        )
      })}
    </svg>
  )
}

/** Diagram-style discrete effort control: a thumb slides between the offered stops. */
export function EffortControl({ value, options, defaultLabel, label, disabled, onChange }: EffortControlProps): JSX.Element {
  const stops = [{ id: '', name: defaultLabel }, ...options.map(option => ({ id: option.id, name: option.name }))]
  const activeIds = options.map(option => option.id).filter(id => id !== '' && id !== 'off')
  const index = value === '' ? 0 : Math.max(0, stops.findIndex(stop => stop.id === value))
  const activeName = value === '' ? defaultLabel : options.find(option => option.id === value)?.name ?? value
  const compact = stops.length >= 6
  const select = (next: number) => {
    if (!disabled && stops[next] !== undefined && stops[next]!.id !== value) onChange(stops[next]!.id)
  }
  return (
    <div className={`dmp-effort-seg${disabled ? ' is-busy' : ''}${compact ? ' is-compact' : ''}`} title={`${label}: ${activeName}`}>
      <div className="dmp-effort-seg-head">
        <span>{label}</span>
        <strong>{activeName}</strong>
      </div>
      <div
        className="dmp-effort-seg-track"
        role="radiogroup"
        aria-label={label}
        onKeyDown={event => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
          event.preventDefault()
          const next = Math.min(stops.length - 1, Math.max(0, index + (event.key === 'ArrowRight' ? 1 : -1)))
          select(next)
          ;(event.currentTarget.querySelectorAll('button')[next] as HTMLElement | undefined)?.focus()
        }}
      >
        <span className="dmp-effort-seg-thumb" style={{ width: `calc((100% - 6px) / ${stops.length})`, transform: `translateX(${index * 100}%)` }} />
        {stops.map((stop, stopIndex) => (
          <button
            key={stop.id === '' ? 'default' : stop.id}
            type="button"
            aria-label={stop.name}
            role="radio"
            aria-checked={stopIndex === index}
            className={stopIndex === index ? 'is-active' : ''}
            disabled={disabled}
            title={`${label}: ${stop.name}`}
            onClick={() => select(stopIndex)}
          >
            <EffortGlyph id={stop.id} activeIds={activeIds} />
            <span className="dmp-effort-stop-label">{stopShortLabel(stop)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Composer-seat effort picker: a small chip naming the level, opening the slider-style control under it. */
export function SeatEffortPopover({ value, options, defaultLabel, label, disabled, onChange }: EffortControlProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLButtonElement>(null)
  const activeName = value === '' ? defaultLabel : options.find(option => option.id === value)?.name ?? value
  const activeIds = options.map(option => option.id).filter(id => id !== '' && id !== 'off')
  const popWidth = Math.min(440, Math.max(320, (options.length + 1) * 62 + 24))
  return (
    <div className="dmp-seat-effort">
      <button
        ref={anchorRef}
        type="button"
        className={`dmp-seat-effort-btn${open ? ' is-open' : ''}`}
        disabled={disabled}
        title={`${label}: ${activeName}`}
        aria-label={`${label}: ${activeName}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(current => !current)}
      >
        <EffortGlyph id={value} activeIds={activeIds} />
        <span className="dmp-seat-effort-name">{activeName}</span>
        <span className="dmp-seat-effort-caret" aria-hidden="true">▾</span>
      </button>
      <Popover open={open} anchorRef={anchorRef} onClose={() => setOpen(false)} width={popWidth} align="center" className="dmp-seat-effort-pop" label={label}>
        <EffortControl
          value={value}
          options={options}
          defaultLabel={defaultLabel}
          label={label}
          disabled={disabled}
          onChange={onChange}
        />
      </Popover>
    </div>
  )
}
