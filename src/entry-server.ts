import type { Component } from 'svelte'
import { render } from 'svelte/server'
import App from './App.svelte'
import KevStatistics from './views/KevStatistics.svelte'
import Ransomware from './views/Ransomware.svelte'
import VendorPage from './views/VendorPage.svelte'
import { ui } from './lib/state.svelte'
import { readPeriod } from './lib/period'
export { ROUTES, routePath } from './lib/routes'
export { vendorPages } from './lib/vendor-pages'
export { kevFeed } from './lib/rss'
import type { VendorPage as Vendor } from './lib/vendor-pages'

/** Pages that exist only as HTML. Each component is given its props here, so App needs to know nothing about them. */
const PAGES = { vendor: VendorPage, statistics: KevStatistics, ransomware: Ransomware }
export type StaticPage = { kind: keyof typeof PAGES; vendor?: Vendor }

export function renderReport(initialData: NonNullable<Parameters<typeof App>[1]['initialData']>, route: string, fixed?: StaticPage) {
  const [from, to] = readPeriod(initialData.months.map((m) => m.ym), null, null)
  Object.assign(ui, { route, from, to, vendor: '', cve: '', search: false, windowDays: 7, kevDeadlines: false, vendorSort: 'kev', cweSort: 'kev' })
  const props = { kev: initialData.kev, today: initialData.meta.generated.slice(0, 10), page: fixed?.vendor }
  const page = fixed && ((anchor: Parameters<Component>[0]) => (PAGES[fixed.kind] as Component<typeof props>)(anchor, props)) as Component
  return render(App, { props: { initialData, page } }).body
}
