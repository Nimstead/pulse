import { dateShort, epssPct, type Kev } from './data.ts'

const SITE = 'https://pulse.nimstead.systems'
const xml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function summary(k: Kev) {
  const after = k.lag == null ? '' : k.lag > 0 ? `, ${k.lag} day${k.lag === 1 ? '' : 's'} after NVD published it` : ', on or before the day NVD published it'
  return [
    `CISA added this to its Known Exploited Vulnerabilities catalogue on ${dateShort(k.added)}${after}.`,
    k.score == null ? 'Severity: not scored yet.' : `Severity: ${k.sev.toLowerCase()} (${k.score}).`,
    k.epss == null ? '' : `EPSS: ${epssPct(k.epss)}.`,
    k.ransom ? 'Known ransomware use.' : '',
  ].filter(Boolean).join(' ')
}

/** RSS 2.0 of the latest KEV listings. `kev` is newest first, as the ETL writes it. */
export const kevFeed = (kev: Kev[], generated: string) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Nimstead Pulse: new CISA KEV listings</title>
<link>${SITE}/week/</link>
<atom:link href="${SITE}/kev.xml" rel="self" type="application/rss+xml"/>
<description>Vulnerabilities newly confirmed as exploited in the wild, with severity, EPSS and ransomware use. Rebuilt daily.</description>
<language>en-GB</language>
<lastBuildDate>${new Date(generated).toUTCString()}</lastBuildDate>
${kev.slice(0, 50).map((k) => `<item><title>${xml(`${k.id}: ${k.name}`)}</title><link>${SITE}/week/#?cve=${k.id}</link><guid isPermaLink="false">${k.id}</guid><pubDate>${new Date(k.added).toUTCString()}</pubDate><description>${xml(summary(k))}</description></item>`).join('\n')}
</channel></rss>
`
