import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons.tsx'
import { pushModalLayer } from './modal-stack.ts'

interface ModalProps {
  title: string
  /** Spoken label for the close button. */
  closeLabel: string
  onClose: () => void
  /** When false the close button, Escape and the backdrop are inert. */
  closeable?: boolean
  wide?: boolean
  footer?: ReactNode
  children: ReactNode
}

/**
 * A dialog layered above the palette: model editing, the template gallery,
 * imports. While it is open the palette's own shortcuts stand down.
 */
export function Modal({ title, closeLabel, onClose, closeable = true, wide = false, footer, children }: ModalProps): JSX.Element {
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef({ onClose, closeable })
  closeRef.current = { onClose, closeable }

  useEffect(() => {
    const release = pushModalLayer()
    const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const panel = panelRef.current
    // Fields marked autoFocus keep their focus; otherwise the panel takes it.
    if (panel !== null && (document.activeElement === origin || document.activeElement === document.body)) panel.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        if (closeRef.current.closeable) closeRef.current.onClose()
        return
      }
      if (event.key !== 'Tab' || panel === null) return
      const focusable = [...panel.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], summary, [tabindex]')]
        .filter(element => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      release()
      origin?.focus()
    }
  }, [])

  return createPortal(
    <div
      className="dmp-modal-overlay"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget && closeable) onClose()
      }}
    >
      <section ref={panelRef} tabIndex={-1} className={`dmp-modal${wide ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="dmp-modal-head">
          <h3>{title}</h3>
          <button type="button" className="dmp-close" disabled={!closeable} aria-label={closeLabel} onClick={onClose}><Icon name="close" size={16} /></button>
        </header>
        <div className="dmp-modal-body">{children}</div>
        {footer !== undefined && <footer className="dmp-modal-foot">{footer}</footer>}
      </section>
    </div>,
    document.body,
  )
}
