<script lang="ts">
  // Rendered at build time only: shared classes, no scoped styles (see VendorPage).
  import KevTable from '../components/KevTable.svelte'
  import { addDays, num, pct, type Kev } from '../lib/data'
  import { topVendors } from '../lib/kev-stats'

  let { kev, today }: { kev: Kev[]; today: string } = $props()
  const rows = $derived(kev.filter((k) => k.ransom))
  const lastYear = $derived(rows.filter((k) => k.added > addDays(today, -365)).length)
  const top = $derived(topVendors(rows, 5))
</script>

<header class="view-head">
  <h1>CVEs used in ransomware attacks</h1>
  <p class="insight">CISA links <b>{num(rows.length)}</b> CVEs to known ransomware campaigns. That is {pct(rows.length / kev.length)} of the {num(kev.length)} it lists as exploited in the wild.</p>
  <p>Every entry marked for ransomware use in the Known Exploited Vulnerabilities (KEV) catalogue, newest first. <a href="/kev-statistics/">See KEV statistics by year</a></p>
</header>

<dl class="signal-summary">
  <div><dt>Added in the last 12 months</dt><dd><b>{num(lastYear)}</b></dd></div>
  <div><dt>Most-affected vendors</dt><dd>{#each top as v, i (v.name)}{i ? ', ' : ''}{v.name} <b>{num(v.n)}</b>{/each}</dd></div>
</dl>

<KevTable {rows} label="CVEs used in ransomware attacks" from="/exploitation/" ransomware={false} />
<p class="table-scope">CISA can mark ransomware use long after listing a CVE, so recent entries may be missing here. A CVE that is not on this list may still be used in ransomware attacks.</p>
