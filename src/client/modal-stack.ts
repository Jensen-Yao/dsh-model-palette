/**
 * How many layered dialogs (model editor, template gallery, …) are open on
 * top of the palette. The palette's own shortcut and Escape handling stands
 * down while a layer is open, so Escape closes the topmost layer only.
 */
let depth = 0

/** Register an open layer; the returned function unregisters it. */
export function pushModalLayer(): () => void {
  depth += 1
  let released = false
  return () => {
    if (released) return
    released = true
    depth = Math.max(0, depth - 1)
  }
}

export function modalLayerDepth(): number {
  return depth
}
