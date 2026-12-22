import type { Kev } from './data'

const MIN = 5 // fewer listings than this is too thin for a page of its own
export type VendorPage = { name: string; slug: string; rows: Kev[] }

/** Vendors with their own page, most exploited first. Grouped by CISA's vendor name: NVD's first CPE credits distributors with other people's bugs. */
export function vendorPages(kev: Kev[]): VendorPage[] {
  const by = new Map<string, Kev[]>()
  for (const k of kev) (by.get(k.vendor) ?? by.set(k.vendor, []).get(k.vendor)!).push(k)
  return [...by].filter(([, rows]) => rows.length >= MIN)
    .map(([name, rows]) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), rows }))
    .sort((a, b) => b.rows.length - a.rows.length || a.name.localeCompare(b.name))
}
