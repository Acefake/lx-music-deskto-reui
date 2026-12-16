import test from 'node:test'
import assert from 'node:assert/strict'
import { createPager, selectSources, mergeTags } from '../src/renderer/store/songList/merge.ts'

const rows = (source, count) => Array.from({ length: count }, (_, id) => ({ id, source, name: source + id, author: 'A' }))
const feed = (items, limit) => async page => ({ list: items.slice((page - 1) * limit, page * limit), total: items.length, limit })
const failed = async() => { throw Error('offline') }

test('interleaves across unequal page sizes, deduplicates and clamps past the last page', async() => {
  const a = rows('kw', 20)
  const b = rows('wy', 19)
  b[15].name = ' KW0 '
  b[15].author = 'a'
  b[16].name = 'kw0'
  b[16].author = 'B'
  b[17].name = 'kw0'
  b[17].author = ''
  b[18].id = 0
  const read = createPager([feed(a, 3), feed(b, 7)])
  const last = await read(5)
  assert.equal(last.page, 2)
  assert.equal(last.total, 37)
  assert.deepEqual(last.list, [a[15], a[16], b[16], a[17], b[17], a[18], a[19]])
  assert.deepEqual((await read(1)).list, a.slice(0, 15).flatMap((item, i) => [item, b[i]]))
})

test('isolates failures, distinguishes empty and stops repeated pages', async() => {
  const list = rows('wy', 2)
  let calls = 0
  const read = createPager([failed, async() => {
    calls++
    return { list, total: 99999, limit: 2 }
  }])
  assert.deepEqual((await read(1)).list, list)
  await read(1)
  assert.equal(calls, 2)
  await assert.rejects(createPager([failed])(1))
  assert.equal((await createPager([feed([], 3)])(1)).total, 0)
})

test('maps unified filters back to platform IDs', () => {
  const tags = mergeTags([
    { source: 'kw', tags: [{ name: '语种', list: [{ name: '国语', id: '1' }] }] },
    { source: 'tx', hotTag: [{ name: ' 国语 ', id: 42 }] },
  ], '热门')
  assert.equal(tags.groups.flatMap(group => group.list).length, 1)
  const sorts = { kw: [{ name: '最新', id: 'new' }], tx: [{ name: '推荐', id: -1 }], wy: [{ name: '最新', id: 'new' }] }
  const select = sort => selectSources(Object.keys(sorts), sorts, tags.ids, '国语', sort)
  assert.deepEqual(select('推荐'), [])
  assert.deepEqual(select('all')[1], { source: 'tx', tagId: 42, sortId: -1 })
  assert.equal(select('all').length, 2)
})

test('later page outage is not treated as the end of the catalog', async() => {
  const read = createPager([async page => {
    if (page > 1) throw Error('offline')
    return { list: rows('kw', 30), limit: 30, total: 60 }
  }])
  assert.equal((await read(1)).total, 60)
  await assert.rejects(read(2))
})

test('same-platform playlists with distinct IDs survive identical names', async() => {
  const list = rows('kw', 2)
  list[1].name = list[0].name
  const copy = { ...list[0], source: 'wy' }
  const read = createPager([feed(list, 2), feed([copy], 1)])
  assert.deepEqual((await read(1)).list, list)
})

test('only tagged endpoints supporting explicit order participate in tagged sorts', () => {
  const sources = ['kw', 'tx', 'mg', 'kg', 'wy']
  const sorts = Object.fromEntries(sources.map(source => [source, [{ id: 'hot', name: '最热' }]]))
  const ids = new Map([['摇滚', new Map(sources.map(source => [source, 'rock']))]])
  assert.deepEqual(selectSources(sources, sorts, ids, '摇滚', '最热').map(item => item.source), ['kg', 'wy'])
  assert.equal(selectSources(sources, sorts, ids, '', '最热').length, 5)
})
