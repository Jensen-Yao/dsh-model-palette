/**
 * Local smoke fixture entry.
 *
 * By default the palette is mounted from src/. With `?built=1` it is instead
 * loaded from lib/client.js the way the host loads it, which proves the
 * shipped bundle (run `pnpm build` first). `?view=config` and friends open
 * the palette straight into a view; `?theme=dark` switches the tokens;
 * `?shot=1` hides the fixture's own controls for documentation screenshots;
 * `?lang=en` renders the English dictionary instead of the Chinese one.
 */
import { createFixture, installFetchMocks, setLocale } from './fixture.ts'

const params = new URLSearchParams(location.search)
if (params.get('lang') === 'en') setLocale('en')

const fixture = createFixture()
installFetchMocks()
Object.assign(window, { __paletteFixture: fixture })

void (async () => {
  if (params.get('built') === null) {
    const { mountFromSource } = await import('./sources.tsx')
    mountFromSource(fixture)
  } else {
    const { mountBuilt } = await import('./built.tsx')
    mountBuilt(fixture)
  }
  // Open straight into a view when asked: ?view=models, ?view=config, …
  const view = params.get('view')
  if (view === null) return
  const timer = setInterval(() => {
    const trigger = document.querySelector<HTMLButtonElement>('.dmp-trigger')
    if (trigger === null) return
    clearInterval(timer)
    trigger.click()
    // The palette opens on the model list; the other views are one tab away.
    if (view === 'models') return
    setTimeout(() => {
      document.querySelector<HTMLButtonElement>(`.dmp-tab[data-view="${view}"]`)?.click()
    }, 120)
  }, 60)
})()
