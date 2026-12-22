<script lang="ts">
  // Rendered at build time only, so it uses shared classes: scoped styles here would never reach the client CSS.
  import VendorLinks from '../components/VendorLinks.svelte'
  import { addDays, dateShort, epssPct, kvp, median, num, type Kev } from '../lib/data'
  import { BACKFILL } from '../lib/derive'
  import type { VendorPage } from '../lib/vendor-pages'

  let { page, kev, today }: { page: VendorPage; kev: Kev[]; today: string } = $props()
  const rows = $derived(page.rows)
  const ransom = $derived(rows.filter((k) => k.ransom).length)
  const lastYear = $derived(rows.filter((k) => k.added > addDays(today, -365)).length)
  const lags = $derived(rows.filter((k) => k.lag != null && k.added.slice(0, 7) > BACKFILL.to).map((k) => k.lag!))
</script>

<header class="view-head">
  <h2>{page.name} exploited vulnerabilities</h2>
  <p class="insight">CISA lists <b>{num(rows.length)}</b> {page.name} CVEs as exploited in the wild. The latest, {rows[0].id}, was added on {dateShort(rows[0].added)}.</p>
  <p>Every {page.name} entry in the Known Exploited Vulnerabilities (KEV) catalogue, newest first. <a href="/vendors/">Compare vendors and weaknesses</a></p>
</header>

<dl class="signal-summary">
  <div><dt>Added in the last 12 months</dt><dd><b>{num(lastYear)}</b></dd></div>
  <div><dt>Known ransomware use</dt><dd><b>{num(ransom)}</b> of {num(rows.length)}</dd></div>
  {#if lags.length >= 5}<div><dt>Median days from publication to KEV</dt><dd><b>{num(median(lags)!)}</b> for listings since July 2022, after CISA's initial backfill</dd></div>{/if}
</dl>

<p class="table-hint">Scroll sideways for severity, EPSS and dates.</p>
<!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling region needs keyboard access) -->
<div class="table-scroll" role="region" aria-label="{page.name} KEV listings" tabindex="0">
  <table class="data">
    <thead><tr><th scope="col">CVE</th><th scope="col">Vulnerability</th><th scope="col">Severity</th><th scope="col" class="r">EPSS</th><th scope="col">Published</th><th scope="col">Added to KEV</th></tr></thead>
    <tbody>
      {#each rows as k (k.id)}
        <tr>
          <td class="row-identity"><a class="mono-id" href="/vendors/#?cve={k.id}">{k.id}</a></td>
          <td>{k.name || kvp(k.vendor, k.product)}{#if k.ransom}{' '}<span class="chip red">Ransomware</span>{/if}</td>
          <td class="nw">{k.score == null ? 'Not scored' : `${k.sev.charAt(0)}${k.sev.slice(1).toLowerCase()} ${k.score}`}</td>
          <td class="r nw">{k.epss == null ? '—' : epssPct(k.epss)}</td>
          <td class="nw">{k.pub ? dateShort(k.pub) : '—'}</td>
          <td class="nw">{dateShort(k.added)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="table-scope">KEV is not a complete list of exploited vulnerabilities, so absence does not mean safe. Vendor names here are CISA's; the <a href="/vendors/">vendor comparison</a> groups by NVD's, so its counts can differ.</p>

<VendorLinks {kev} current={page.slug} />
