import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

// Catches publishing a JS shell, missing section documents, or broken nested asset URLs.
for (const [path, evidence] of [['', 'Latest additions to KEV'], ['exploitation', 'Days to KEV'], ['severity', 'EPSS'], ['vendors', 'weakness'], ['week', 'New KEV listings']]) {
  test(`${path || 'overview'} is a standalone crawlable report`, async () => {
    const html = await readFile(`dist/${path ? path + '/' : ''}index.html`, 'utf8')
    assert.match(html, /<main[\s>]/)
    assert.ok(html.includes(evidence), `missing report content: ${evidence}`)
    assert.ok(html.includes(`rel="canonical" href="https://pulse.nimstead.systems/${path ? path + '/' : ''}"`))
    assert.match(html, /href="\/week\/"/)
    assert.doesNotMatch(html, /(?:src|href)="\.\/assets\//)
    assert.match(html, /Sources and notes/)
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
    assert.doesNotMatch(html, /<h1[^>]*><a href="\/"/, 'the main heading must name the page, not the product')
  })
}
test('vendor pages are complete without JavaScript, linked and in the sitemap', async () => {
  const html = await readFile('dist/vendors/microsoft/index.html', 'utf8')
  assert.match(html, /<title>Microsoft exploited vulnerabilities: \d+ CVEs in CISA KEV/)
  assert.ok(html.includes('rel="canonical" href="https://pulse.nimstead.systems/vendors/microsoft/"'))
  assert.ok(html.match(/<tr>/g).length > 300)
  assert.doesNotMatch(html, /<script type="module"/)
  assert.match(await readFile('dist/vendors/index.html', 'utf8'), /href="\/vendors\/microsoft\/"/)
  assert.ok((await readFile('dist/sitemap.xml', 'utf8')).includes('<loc>https://pulse.nimstead.systems/vendors/palo-alto-networks/</loc>'))
})
test('statistics and ransomware pages are complete without JavaScript, linked and in the sitemap', async () => {
  const xml = await readFile('dist/sitemap.xml', 'utf8'), home = await readFile('dist/index.html', 'utf8')
  for (const [path, heading, evidence] of [['kev-statistics', 'CISA KEV statistics', /<th scope="row"[^>]*>2023<\/th>\s*<td class="r">\d+</], ['ransomware-cves', 'CVEs used in ransomware attacks', /href="\/exploitation\/#\?cve=CVE-/]]) {
    const html = await readFile(`dist/${path}/index.html`, 'utf8')
    assert.ok(html.includes(`<h1>${heading}</h1>`))
    assert.match(html.replace(/<!--.*?-->/g, ''), evidence)
    assert.doesNotMatch(html, /<script type="module"|NaN|undefined/)
    assert.ok(home.includes(`href="/${path}/"`))
    assert.ok(xml.includes(`<loc>https://pulse.nimstead.systems/${path}/</loc>`))
  }
})
test('the KEV feed is published and discoverable', async () => {
  assert.match(await readFile('dist/kev.xml', 'utf8'), /<item><title>CVE-/)
  assert.match(await readFile('dist/index.html', 'utf8'), /type="application\/rss\+xml"[^>]*href="\/kev\.xml"/)
})
// Company web filters block separate font files; the CSP must allow the inlined ones.
test('Latin fonts ship inside the CSS and the CSP allows them', async () => {
  const [, name] = (await readFile('dist/index.html', 'utf8')).match(/href="\/(assets\/[^"]+\.css)"/)
  const css = await readFile(`dist/${name}`, 'utf8')
  assert.equal(css.match(/url\("?data:font\/woff2/g)?.length, 2)
  assert.doesNotMatch(css, /-latin-wght-normal[^)]*\.woff2/)
  for (const file of ['dist/_headers', 'dist/index.html']) assert.match(await readFile(file, 'utf8'), /font-src 'self' data:/)
})
test('sitemap advertises public reports and robots points to it', async () => {
  const xml = await readFile('dist/sitemap.xml', 'utf8')
  for (const path of ['', 'exploitation/', 'severity/', 'vendors/', 'week/', 'watchlist/']) assert.ok(xml.includes(`<loc>https://pulse.nimstead.systems/${path}</loc>`))
  assert.doesNotMatch(xml, /#|cve=/)
  assert.match(await readFile('dist/robots.txt', 'utf8'), /Sitemap: https:\/\/pulse.nimstead.systems\/sitemap.xml/)
})
