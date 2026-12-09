import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

export type PopoverAlign = 'left' | 'center' | 'right'

interface PopoverProps {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  onClose: () => void
  width: number
  align?: PopoverAlign
  className?: string
  label?: string
  role?: 'dialog' | 'menu'
  children: ReactNode
}

interface Placement {
  top: number
  left: number
}

const EDGE = 8
const GAP = 6

/**
 * A small layer anchored to a button: placed below it, flipped above when it
 * would run past the bottom edge, and closed by Escape or an outside press.
 */
export function Popover({ open, anchorRef, onClose, width, align = 'left', className = '', label, role = 'dialog', children }: PopoverProps): JSX.Element | null {
  const popoverRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)

  // Measure first, then place, so the popover never flashes at a guessed spot.
  // Runs after every render while open: content that changes height re-places it.
  useLayoutEffect(() => {
    if (!open) {
      setPlacement(null)
      return
    }
    const popover = popoverRef.current
    const anchor = anchorRef.current
    if (popover === null || anchor === null || anchor === undefined) return
    const rect = anchor.getBoundingClientRect()
    const height = popover.offsetHeight
    const wanted = align === 'left' ? rect.left : align === 'right' ? rect.right - width : rect.left + rect.width / 2 - width / 2
    const left = Math.min(Math.max(EDGE, wanted), Math.max(EDGE, window.innerWidth - width - EDGE))
    const below = rect.bottom + GAP
    const above = rect.top - height - GAP
    const top = below + height > window.innerHeight - EDGE && above >= EDGE ? above : below
    setPlacement(current => current !== null && current.top === top && current.left === left ? current : { top, left })
  })

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (popoverRef.current?.contains(target) || anchorRef.current?.contains(target)) return
      onClose()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open, onClose, anchorRef])

  if (!open) return null
  return createPortal(
    <div
      ref={popoverRef}
      className={`dmp-popover ${className}`.trim()}
      role={role}
      aria-label={label}
      style={{
        width,
        ...(placement === null ? { visibility: 'hidden' as const, top: 0, left: 0 } : placement),
      }}
    >
      {children}
    </div>,
    document.body,
  )
}
