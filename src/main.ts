import { mount, tick } from 'svelte'
import App from './App.svelte'
import { watch } from './views/Watchlist.svelte'
import { DataLoadError, load } from './lib/data'
import { ui, feed } from './lib/state.svelte'
import { readPeriod } from './lib/period'
import { readLocation } from './lib/routes'
// Fonts are bundled so the page talks to no other origin.
import '@fontsource-variable/archivo/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import './app.css'

type Data = NonNullable<Parameters<typeof App>[1]['initialData']>
const target = document.getElementById('app')!
async function start() {
  const status = target.querySelector<HTMLElement>('#analysis-startup, #startup-status') ?? document.createElement('div')
  if (!status.isConnected) { status.id = 'startup-status'; status.className = 'startup-status wrap'; target.prepend(status) }
  const retrying = status.contains(document.activeElement)
  status.setAttribute('role', 'status')
  status.textContent = target.querySelector('#watch-text') ? 'Preparing private analysis. File imports will be available when the public data loads.' : 'Loading interactive data…'
  try {
    const { months: all, kev, meta, epss, vendors, cwe, recent } = await load<Data>('startup.json')
    const months = all.filter((x) => x.ym >= '1999-01')
    const { route, params, windowDays, kevDeadlines, vendorSort, cweSort } = readLocation(location.pathname, location.hash)
    const [from, to] = readPeriod(months.map((m) => m.ym), params.get('from'), params.get('to'))
    Object.assign(ui, { route, from, to, windowDays, kevDeadlines, vendorSort, cweSort, vendor: params.get('vendor') ?? '', cve: params.get('cve') ?? '' })
    feed.generated = meta.generated.slice(0, 10); feed.months = months.map((m) => m.ym); feed.meta = meta
    // The published textarea is usable while data loads; keep its private input in memory.
    const input = target.querySelector<HTMLTextAreaElement>('#watch-text')
    const editing = input === document.activeElement
    const selection = input ? [input.selectionStart, input.selectionEnd, input.selectionDirection] as const : null
    if (input) watch.text = input.value
    // Keep the readable daily report until the interactive data is ready.
    target.replaceChildren()
    mount(App, { target, props: { initialData: { months, kev, meta, epss, vendors, cwe, recent } } })
    if ((editing && selection) || (retrying && input)) {
      await tick()
      const field = target.querySelector<HTMLTextAreaElement>('#watch-text')
      field?.focus({ preventScroll: true })
      if (selection) field?.setSelectionRange(...selection)
    }
  } catch (e) {
    status.setAttribute('role', 'alert')
    // The host serves this file to everyone, so a 403 almost always comes from a filter on the visitor's network.
    const blocked = e instanceof DataLoadError && e.status === 403
    const watchlist = !!target.querySelector('#watch-text')
    const message = document.createElement('p')
    if (blocked) message.textContent = `Your network appears to have blocked Pulse's data file, so ${watchlist
      ? 'private analysis could not start. Your pasted text is still here.'
      : 'filters and search are unavailable. The published report is still here to read.'} Ask your IT team to allow ${location.hostname}, then retry.`
    else message.textContent = watchlist
      ? 'Private analysis could not start because the public data did not load. Your pasted text is still here. Retry without reloading this page.'
      : 'Interactive data could not be loaded. The published report remains available. Retry without reloading this page.'
    const retry = document.createElement('button')
    retry.className = 'startup-retry'
    retry.textContent = 'Retry loading data'
    retry.onclick = () => { void start() }
    status.replaceChildren(message, retry)
  }
}
void start()
