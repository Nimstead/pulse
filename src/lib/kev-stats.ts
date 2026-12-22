import { median, type Kev } from './data.ts'
import { BACKFILL } from './derive.ts'

/** Days to listing, leaving out the backfill: CISA was then listing CVEs that were already years old. */
export const lagsAfterBackfill = (rows: Kev[]) => rows.filter((k) => k.lag != null && k.added.slice(0, 7) > BACKFILL.to).map((k) => k.lag!)

/** One row per calendar year of listing, newest first. The current year is always present, even before its first listing. */
export function kevByYear(kev: Kev[], today: string) {
  const now = +today.slice(0, 4), first = Math.min(now, ...kev.map((k) => +k.added.slice(0, 4)))
  return Array.from({ length: now - first + 1 }, (_, i) => {
    const year = String(now - i), rows = kev.filter((k) => k.added.startsWith(year)), lags = lagsAfterBackfill(rows)
    return { year, n: rows.length, ransom: rows.filter((k) => k.ransom).length, median: median(lags), week: lags.length ? lags.filter((d) => d <= 7).length / lags.length : null }
  })
}

/** Vendors by number of rows, as CISA names them. */
export function topVendors(rows: Kev[], limit = 10) {
  const by = new Map<string, number>()
  for (const k of rows) by.set(k.vendor, (by.get(k.vendor) ?? 0) + 1)
  return [...by].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, limit)
}
