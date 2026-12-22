import { build } from 'vite'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'

// Reuse the interactive report components and data; never maintain a second set of figures.
await build({ build: { ssr: 'src/entry-server.ts', outDir: '.prerender', copyPublicDir: false } })
const { renderReport, ROUTES, routePath, vendorPages, kevFeed } = await import('../.prerender/entry-server.js')
const data = JSON.parse(await readFile('public/data/startup.json', 'utf8'))
data.months = data.months.filter((m) => m.ym >= '1999-01')
const template = await readFile('dist/index.html', 'utf8')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
// Pages with `fixed` ship without the app: they are complete as HTML, and the app would route them back to the overview.
const vendors = vendorPages(data.kev)
if (new Set(vendors.map((v) => v.slug)).size !== vendors.length) throw Error('Two vendors share a page address')
const ransom = data.kev.filter((k) => k.ransom).length, total = data.kev.length.toLocaleString('en-GB')
const pages = [
  ...ROUTES.map((r) => ({ ...r, path: routePath(r.id) })),
  { id: 'exploitation', fixed: { kind: 'statistics' }, path: '/kev-statistics/', title: `CISA KEV statistics ${data.meta.generated.slice(0, 4)}: ${total} exploited CVEs`,
    description: 'How many CVEs CISA adds to its Known Exploited Vulnerabilities catalogue each year, with ransomware share, time to listing and top vendors. Updated daily.' },
  { id: 'exploitation', fixed: { kind: 'ransomware' }, path: '/ransomware-cves/', title: `CVEs used in ransomware attacks: ${ransom} in CISA KEV`,
    description: `All ${ransom} CVEs that CISA links to known ransomware campaigns, with severity, EPSS and listing dates. Updated daily.` },
  ...vendors.map((vendor) => ({ id: 'vendors', fixed: { kind: 'vendor', vendor }, path: `/vendors/${vendor.slug}/`, title: `${vendor.name} exploited vulnerabilities: ${vendor.rows.length} CVEs in CISA KEV`,
    description: `All ${vendor.rows.length} ${vendor.name} CVEs that CISA lists as exploited in the wild, with severity, EPSS, ransomware use and listing dates. Updated daily.` })),
]
for (const r of pages) {
  const url = `https://pulse.nimstead.systems${r.path}`
  const title = escape(`${r.title} · Nimstead Pulse`)
  const html = (r.fixed ? template.replace(/\s*<script type="module"[^>]*><\/script>/, '') : template)
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${escape(r.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${escape(r.description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<div id="app"></div>', () => `<div id="app">${renderReport(data, r.id, r.fixed)}</div>`)
  const dir = `dist${r.path}`
  await mkdir(dir, { recursive: true })
  await writeFile(`${dir}index.html`, html)
}
// No artificial lastmod: only add one when tracking substantive changes per report.
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((r) => `  <url><loc>https://pulse.nimstead.systems${r.path}</loc></url>`).join('\n')}\n</urlset>\n`)
await writeFile('dist/kev.xml', kevFeed(data.kev, data.meta.generated))
await rm('.prerender', { recursive: true })
