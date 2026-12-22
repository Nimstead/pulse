<script lang="ts">
  // Rendered at build time only, so it uses shared classes: scoped styles here would never reach the client CSS.
  import KevTable from '../components/KevTable.svelte'
  import VendorLinks from '../components/VendorLinks.svelte'
  import { addDays, dateShort, median, num, type Kev } from '../lib/data'
  import { lagsAfterBackfill } from '../lib/kev-stats'
  import type { VendorPage } from '../lib/vendor-pages'

  let { page, kev, today }: { page: VendorPage; kev: Kev[]; today: string } = $props()
  const rows = $derived(page.rows)
  const ransom = $derived(rows.filter((k) => k.ransom).length)
  const lastYear = $derived(rows.filter((k) => k.added > addDays(today, -365)).length)
  const lags = $derived(lagsAfterBackfill(rows))
</script>

<header class="view-head">
  <h1>{page.name} exploited vulnerabilities</h1>
  <p class="insight">CISA lists <b>{num(rows.length)}</b> {page.name} CVEs as exploited in the wild. The latest, {rows[0].id}, was added on {dateShort(rows[0].added)}.</p>
  <p>Every {page.name} entry in the Known Exploited Vulnerabilities (KEV) catalogue, newest first. <a href="/vendors/">Compare vendors and weaknesses</a></p>
</header>

<dl class="signal-summary">
  <div><dt>Added in the last 12 months</dt><dd><b>{num(lastYear)}</b></dd></div>
  <div><dt>Known ransomware use</dt><dd><b>{num(ransom)}</b> of {num(rows.length)}</dd></div>
  {#if lags.length >= 5}<div><dt>Median days from publication to KEV</dt><dd><b>{num(median(lags)!)}</b> for listings since July 2022, after CISA's initial backfill</dd></div>{/if}
</dl>

<KevTable {rows} label="{page.name} KEV listings" from="/vendors/" />
<p class="table-scope">KEV is not a complete list of exploited vulnerabilities, so absence does not mean safe. Vendor names here are CISA's; the <a href="/vendors/">vendor comparison</a> groups by NVD's, so its counts can differ.</p>

<VendorLinks {kev} current={page.slug} />
