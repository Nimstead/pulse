import type { Component } from 'svelte'
import { render } from 'svelte/server'
import App from './App.svelte'
import VendorPage from './views/VendorPage.svelte'
import { ui } from './lib/state.svelte'
import { readPeriod } from './lib/period'
export { ROUTES, routePath } from './lib/routes'
export { vendorPages } from './lib/vendor-pages'
export { kevFeed } from './lib/rss'
import type { VendorPage as Vendor } from './lib/vendor-pages'

export function renderReport(initialData: NonNullable<Parameters<typeof App>[1]['initialData']>, route: string, vendor?: Vendor) {
  const [from, to] = readPeriod(initialData.months.map((m) => m.ym), null, null)
  Object.assign(ui, { route, from, to, vendor: '', cve: '', search: false, windowDays: 7, kevDeadlines: false, vendorSort: 'kev', cweSort: 'kev' })
  // a component that already holds its props, so App needs to know nothing about vendor pages
  const page: Component | undefined = vendor && ((anchor) => VendorPage(anchor, { page: vendor, kev: initialData.kev, today: initialData.meta.generated.slice(0, 10) }))
  return render(App, { props: { initialData, page } }).body
}
