<script lang="ts">
  // Used by the pages that ship without JavaScript: IDs link into the app instead of opening the record in place.
  import { dateShort, epssPct, kvp, type Kev } from '../lib/data'
  let { rows, label, from, ransomware = true }: { rows: Kev[]; label: string; from: string; ransomware?: boolean } = $props()
</script>

<p class="table-hint">Scroll sideways for severity, EPSS and dates.</p>
<!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling region needs keyboard access) -->
<div class="table-scroll" role="region" aria-label={label} tabindex="0">
  <table class="data">
    <thead><tr><th scope="col">CVE</th><th scope="col">Vulnerability</th><th scope="col">Severity</th><th scope="col" class="r">EPSS</th><th scope="col">Published</th><th scope="col">Added to KEV</th></tr></thead>
    <tbody>
      {#each rows as k (k.id)}
        <tr>
          <td class="row-identity"><a class="mono-id" href="{from}#?cve={k.id}">{k.id}</a></td>
          <td>{k.name || kvp(k.vendor, k.product)}{#if ransomware && k.ransom}{' '}<span class="chip red">Ransomware</span>{/if}</td>
          <td class="nw">{k.score == null ? 'Not scored' : `${k.sev.charAt(0)}${k.sev.slice(1).toLowerCase()} ${k.score}`}</td>
          <td class="r nw">{k.epss == null ? '—' : epssPct(k.epss)}</td>
          <td class="nw">{k.pub ? dateShort(k.pub) : '—'}</td>
          <td class="nw">{dateShort(k.added)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
