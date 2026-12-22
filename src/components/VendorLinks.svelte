<script lang="ts">
  import { num, type Kev } from '../lib/data'
  import { vendorPages } from '../lib/vendor-pages'
  let { kev, current = '' }: { kev: Kev[]; current?: string } = $props()
  const pages = $derived(vendorPages(kev).filter((p) => p.slug !== current))
</script>

<nav class="vendor-links" aria-labelledby="vendor-links-h">
  <h3 id="vendor-links-h">{current ? 'Other vendors' : 'Exploited CVEs by vendor'}</h3>
  <p>The full KEV list for each vendor with five or more listings, using CISA's vendor names.</p>
  <ul>{#each pages as p (p.slug)}<li><a href="/vendors/{p.slug}/">{p.name}</a> <span class="num">{num(p.rows.length)}</span></li>{/each}</ul>
</nav>

<style>
  .vendor-links { border-top: 2px solid var(--rule-strong); margin: 3rem 0; padding-top: 1rem; }
  h3 { font: 800 1.25rem/1.2 var(--sans); letter-spacing: -0.02em; }
  p { margin: 0.4rem 0 1rem; font-size: 0.875rem; color: var(--ink-2); }
  ul { list-style: none; margin: 0; padding: 0; columns: 4 11rem; column-gap: 2rem; }
  li { break-inside: avoid; }
  a { display: inline-block; padding: 0.6rem 0; }
  span { color: var(--ink-3); font-size: 0.875rem; }
</style>
