import type { JSX } from 'react'

export type IconName =
  | 'models' | 'providers' | 'media' | 'relay' | 'quick' | 'video' | 'download' | 'history' | 'copy' | 'trash'
  | 'search' | 'star' | 'eye' | 'chevron' | 'refresh' | 'check' | 'merge' | 'plus' | 'all' | 'edit' | 'close'

/** One stroke weight and grid for every glyph the palette draws itself. */
const STROKES: Record<IconName, JSX.Element> = {
  models: <><path d="M3 4.5h10M3 8h13M3 11.5h7" /></>,
  all: <><rect x="2.8" y="2.8" width="4.2" height="4.2" rx="1.1" /><rect x="9" y="2.8" width="4.2" height="4.2" rx="1.1" /><rect x="2.8" y="9" width="4.2" height="4.2" rx="1.1" /><rect x="9" y="9" width="4.2" height="4.2" rx="1.1" /></>,
  providers: <><path d="M3 5h4.6M11.4 5H13M3 11h1.6M8.4 11H13" /><circle cx="9.5" cy="5" r="1.9" /><circle cx="6.5" cy="11" r="1.9" /></>,
  media: <><rect x="2.6" y="3.4" width="10.8" height="9.2" rx="1.6" /><circle cx="5.9" cy="6.5" r="1" /><path d="M12.6 11.2 9.6 8.2l-4.6 4.4" /></>,
  video: <><rect x="2.4" y="4.2" width="8.6" height="7.6" rx="1.6" /><path d="m11 7.4 2.8-1.9v5L11 8.6" /></>,
  download: <><path d="M8 2.8v7.4M5.2 7.6 8 10.4l2.8-2.8M3 12.6h10" /></>,
  history: <><circle cx="8" cy="8" r="5.4" /><path d="M8 5v3.2l2.2 1.4" /></>,
  copy: <><rect x="5.4" y="5.4" width="7.6" height="7.6" rx="1.4" /><path d="M10.6 5.4V4.2A1.2 1.2 0 0 0 9.4 3H4.2A1.2 1.2 0 0 0 3 4.2v5.2a1.2 1.2 0 0 0 1.2 1.2h1.2" /></>,
  trash: <><path d="M3 4.6h10M6.2 4.6V3.4h3.6v1.2M4.4 4.6l.6 8h6l.6-8M6.7 7v3.6M9.3 7v3.6" /></>,
  relay: <><path d="M3 4.8h2.4l5.2 6.4H13M3 11.2h2.4M10.6 4.8H13" /><path d="M11.6 3.3 13.1 4.8l-1.5 1.5M11.6 9.7l1.5 1.5-1.5 1.5" /></>,
  quick: <><path d="M8.9 2.2 3.9 9h3.7l-.5 4.8L12.1 7H8.4z" /></>,
  search: <><circle cx="7" cy="7" r="4.4" /><path d="m10.4 10.4 3.2 3.2" /></>,
  star: <><path d="m8 2.3 1.72 3.5 3.88.56-2.8 2.74.66 3.86L8 11.14 4.54 12.96l.66-3.86-2.8-2.74 3.88-.56Z" /></>,
  eye: <><path d="M2.2 8s2.3-4 5.8-4 5.8 4 5.8 4-2.3 4-5.8 4S2.2 8 2.2 8Z" /><circle cx="8" cy="8" r="1.7" /></>,
  chevron: <><path d="m4.5 6.3 3.5 3.4 3.5-3.4" /></>,
  refresh: <><path d="M13 8a5 5 0 1 1-1.5-3.6" /><path d="M13 3.2v3.3H9.7" /></>,
  check: <><path d="m3.5 8.3 3 3 6-6.6" /></>,
  merge: <><path d="M3 4.5h3l4 7h3M3 11.5h3l1.3-2.3M8.7 6.8 10 4.5h3" /></>,
  plus: <><path d="M8 3.5v9M3.5 8h9" /></>,
  edit: <><path d="M11.3 2.8a1.5 1.5 0 0 1 2.1 2.1L6.2 12.1 3 13l.9-3.2Z" /></>,
  close: <><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8" /></>,
}

interface IconProps {
  name: IconName
  size?: number
  /** Filled glyphs (a starred favorite) instead of the default stroke. */
  filled?: boolean
  className?: string
}

export function Icon({ name, size = 16, filled = false, className }: IconProps): JSX.Element {
  const glyph = STROKES[name]
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyph}
    </svg>
  )
}
