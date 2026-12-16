import test from 'node:test'
import assert from 'node:assert/strict'
import { artistSeeds, loadSongs, pickBatch } from '../src/renderer/utils/homeRecommendations.js'

const song = (singer, id) => ({ id, name: 'track' + id, singer, source: 'kw', interval: '03:00' })
const series = (singer, start) => Array.from({ length: 5 }, (_, i) => song(singer, start + i))
const hits = Array.from({ length: 30 }, (_, i) => song('band' + i, 100 + i))

test('shared artists rank first, then alternate recent and favorite artists', () => {
  const recent = ['A', 'B', 'C', 'D', 'E'].map(song)
  const favorites = ['F', 'G', 'B', 'G', 'H'].map(song)
  assert.deepEqual(artistSeeds(recent, favorites).map(s => s.name), ['B', 'A', 'G', 'C', 'F'])
})

test('limits concurrent lookups, keeps stable order and isolates a failed artist', async() => {
  let active = 0
  let peak = 0
  const seeds = artistSeeds(['A', 'B', 'C', 'D'].map(song), [])
  const songs = await loadSongs(seeds, async seed => {
    peak = Math.max(peak, ++active)
    await new Promise(resolve => setTimeout(resolve, seed.name == 'A' ? 10 : 1))
    active--
    if (seed.name == 'B') throw Error('offline')
    return [seed.name]
  }, new AbortController().signal)
  assert.equal(peak, 2)
  assert.deepEqual(songs.map(s => s.list), [['A'], [], ['C'], ['D']])
})

test('uses recent, favorite and chart slots, filters blocked recordings and caps artists', () => {
  const artists = ['A', 'B', 'C', 'D'].map((name, i) => ({ recent: i < 2, favorite: i >= 2, list: series(name, i * 10) }))
  const list = pickBatch({ artists, charts: hits, exclude: [song('A', 0)] })
  assert.equal(list.length, 9)
  assert.equal(list.filter(t => t.singer.startsWith('band')).length, 2)
  assert.equal(list.filter(t => 'AB'.includes(t.singer)).length, 4)
  assert.ok(!list.some(t => !t.id))
  for (const s of 'ABCD') assert.ok(list.filter(t => t.singer == s).length <= 2)
})

test('cold start, fresh batches, exhausted pool and reuse of earlier batches', () => {
  const first = pickBatch({ charts: hits })
  assert.equal(first.length, 9)
  const next = pickBatch({ charts: hits, current: first })
  const third = pickBatch({ charts: hits, current: next, previous: first })
  assert.equal(new Set([...first, ...next, ...third]).size, 27)
  assert.deepEqual(pickBatch({ charts: first, current: first }), [])
  assert.deepEqual(pickBatch({ charts: first, previous: first }), first)
})
