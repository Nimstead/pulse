<script lang="ts">
  // Rendered at build time only: shared classes, no scoped styles (see VendorPage).
  import { addDays, dateLong, dateShort, num, pct, type Kev } from '../lib/data'
  import { kevByYear, topVendors } from '../lib/kev-stats'
  import { vendorPages } from '../lib/vendor-pages'

  let { kev, today }: { kev: Kev[]; today: string } = $props()
  const years = $derived(kevByYear(kev, today))
  const ransom = $derived(kev.filter((k) => k.ransom).length)
  const critical = $derived(kev.filter((k) => k.sev === 'CRITICAL').length)
  const recent = $derived(kev.filter((k) => k.added > addDays(today, -365)))
  const total = $derived(new Map(topVendors(kev, Infinity).map((v) => [v.name, v.n])))
  const slug = $derived(new Map(vendorPages(kev).map((p) => [p.name, p.slug])))
</script>

<header class="view-head">
  <h1>CISA KEV statistics</h1>
  <p class="insight">CISA lists <b>{num(kev.length)}</b> CVEs as exploited in the wild. It has added <b>{num(years[0].n)}</b> so far in {years[0].year}{#if years[1]}, compared with {num(years[1].n)} in all of {years[1].year}{/if}.</p>
  <p>Figures from the Known Exploited Vulnerabilities (KEV) catalogue, recalculated daily. <a href="/exploitation/">Explore the charts</a></p>
</header>

<dl class="signal-summary">
  <div><dt>Added in the last 12 months</dt><dd><b>{num(recent.length)}</b></dd></div>
  <div><dt>Known ransomware use</dt><dd><b>{num(ransom)}</b> of {num(kev.length)} ({pct(ransom / kev.length)}). <a href="/ransomware-cves/">See the list</a></dd></div>
  <div><dt>Rated Critical</dt><dd><b>{num(critical)}</b> of {num(kev.length)} ({pct(critical / kev.length)})</dd></div>
</dl>

<section class="page-section">
  <h2>Exploited CVEs added each year</h2>
  <p class="table-hint">Scroll sideways for time to listing.</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling region needs keyboard access) -->
  <div class="table-scroll" role="region" aria-label="KEV listings by year" tabindex="0">
    <table class="data">
      <thead><tr><th scope="col">Year added</th><th scope="col" class="r">CVEs</th><th scope="col" class="r">Known ransomware use</th><th scope="col" class="r">Median days from publication</th><th scope="col" class="r">Added within 7 days</th></tr></thead>
      <tbody>
        {#each years as y, i (y.year)}
          <tr>
            <th scope="row" class="row-identity">{y.year}{i ? '' : ` to ${dateShort(today).slice(0, -5)}`}</th>
            <td class="r">{num(y.n)}</td>
            <td class="r nw">{num(y.ransom)}{y.n ? ` (${pct(y.ransom / y.n)})` : ''}</td>
            <td class="r">{y.median == null ? '—' : num(y.median)}</td>
            <td class="r">{y.week == null ? '—' : pct(y.week)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="table-scope">The catalogue began in November 2021 with a backlog of older CVEs, added in batches until June 2022. Those months count towards the totals but not the last two columns. CISA can mark ransomware use long after listing a CVE, so recent years may rise.</p>
</section>

<section class="page-section">
  <h2>Vendors with the most additions in the last 12 months</h2>
  <table class="data">
    <thead><tr><th scope="col">Vendor</th><th scope="col" class="r">Last 12 months</th><th scope="col" class="r">All time</th></tr></thead>
    <tbody>
      {#each topVendors(recent) as v (v.name)}
        <tr><th scope="row">{#if slug.has(v.name)}<a href="/vendors/{slug.get(v.name)}/">{v.name}</a>{:else}{v.name}{/if}</th><td class="r">{num(v.n)}</td><td class="r">{num(total.get(v.name)!)}</td></tr>
      {/each}
    </tbody>
  </table>
  <p class="table-scope">Vendor names are CISA's. More listings can mean wider use or closer scrutiny, not weaker software. <a href="/vendors/">See all vendors</a></p>
</section>

<section class="page-section">
  <h2>Reading and citing these figures</h2>
  <p>A listing date is when CISA added the CVE, not when exploitation began. KEV is not a complete list of exploited vulnerabilities, so absence does not mean safe.</p>
  <p>To cite this page: Nimstead Pulse, “CISA KEV statistics”, {dateLong(today)}, https://pulse.nimstead.systems/kev-statistics/</p>
</section>
