import assert from 'node:assert/strict'
import { test } from 'node:test'
import { vendorPages } from './vendor-pages.ts'
import { kevFeed } from './rss.ts'
import type { Kev } from './data.ts'

const kev = (vendor: string, i: number, more: Partial<Kev> = {}): Kev => ({ id: `CVE-2026-${1000 + i}`, nv: 'netapp', vendor, product: 'X', name: 'A <b> & c', added: '2026-12-18', due: '', ransom: false, pub: '2026-12-17', lag: 1, score: 8.8, sev: 'HIGH', cwe: '', epss: 0.01124, pct: 0.6, ...more })

test('vendor pages follow CISA names, need five listings and get clean slugs', () => {
  const pages = vendorPages([...Array(5)].map((_, i) => kev('Palo Alto Networks', i)).concat([...Array(6)].map((_, i) => kev('D-Link', i)), kev('Rare', 9)))
  assert.deepEqual(pages.map((p) => [p.name, p.slug, p.rows.length]), [['D-Link', 'd-link', 6], ['Palo Alto Networks', 'palo-alto-networks', 5]])
})
test('the feed escapes names, copes with missing scores and stops at 50', () => {
  const xml = kevFeed([kev('A', 0, { score: null, sev: '', epss: null, lag: null, ransom: true }), ...[...Array(60)].map((_, i) => kev('A', i + 1))], '2026-12-22T10:00:00+00:00')
  assert.equal(xml.match(/<item>/g)?.length, 50)
  assert.match(xml, /CVE-2026-1000: A &lt;b&gt; &amp; c/)
  assert.match(xml, /on 18 Dec 2026\. Severity: not scored yet\. Known ransomware use\./)
  assert.match(xml, /1 day after NVD published it\. Severity: high \(8\.8\)\. EPSS: 1\.1%\./)
  assert.match(xml, /<pubDate>Fri, 18 Dec 2026 00:00:00 GMT/)
})
