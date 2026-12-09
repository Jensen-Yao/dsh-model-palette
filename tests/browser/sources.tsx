/** Source-level smoke mount: ModelPalette straight from src/ on the fixture doubles. */
import { createRoot } from 'react-dom/client'
import { ModelPalette } from '../../src/client/ModelPalette.tsx'
import { en, zh } from '../../src/client/locales.ts'
import { translate, type Fixture } from './fixture.ts'
import '../../src/client/style.css'

export function mountFromSource(fixture: Fixture): void {
  const root = createRoot(document.getElementById('root')!)
  const render = () => root.render(
    <ModelPalette
      locked={fixture.controls.isLocked()} available isLoopback api={fixture.api}
      directory={fixture.directory.store}
      load={() => { void fixture.directory.load() }}
      select={fixture.directory.select}
      t={(key, params) => translate({ zh, en }, key, params)}
    />,
  )
  fixture.controls.onLockedChange(render)
  render()
}
