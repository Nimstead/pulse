import assert from 'node:assert/strict'
import { test } from 'node:test'
import { kevByYear, topVendors } from './kev-stats.ts'
import type { Kev } from './data.ts'

const kev = (added: string, lag: number | null, vendor = 'A', ransom = false) => ({ id: added + lag, added, lag, vendor, ransom }) as Kev

test('yearly KEV figures leave the backfill out of the lag and keep an empty current year', () => {
  const rows = kevByYear([kev('2024-05-01', 3, 'A', true), kev('2024-06-01', 21), kev('2022-07-01', 10), kev('2022-06-30', 4000)], '2025-01-02')
  assert.deepEqual(rows, [
    { year: '2025', n: 0, ransom: 0, median: null, week: null },
    { year: '2024', n: 2, ransom: 1, median: 12, week: 0.5 },
    { year: '2023', n: 0, ransom: 0, median: null, week: null },
    { year: '2022', n: 2, ransom: 0, median: 10, week: 0 },
  ])
})
test('top vendors are ordered by count, then name', () => {
  assert.deepEqual(topVendors([kev('2024-05-01', 1, 'B'), kev('2024-05-01', 1, 'A'), kev('2024-05-01', 1, 'C'), kev('2024-05-02', 1, 'C')], 2), [{ name: 'C', n: 2 }, { name: 'A', n: 1 }])
})
