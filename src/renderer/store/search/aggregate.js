import sdk from '@renderer/utils/musicSdk'
import { toNewMusicInfo } from '@renderer/utils'
import { artistNames } from '@renderer/utils/artist'
import { qualityList } from '@renderer/store'

const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
const duration = time => String(time).split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

const signature = (item, tracks) => {
  const name = normalize(item.name)
  if (!tracks) return item.author ? JSON.stringify([name, normalize(item.author)]) : item.source + ':' + item.id
  return JSON.stringify([name, artistNames(item.singer).map(normalize).sort()])
}

// Keep only fingerprints from earlier pages of this query, never preview results.
export const createSearchHistory = () => ({ text: '', pages: new Map() })

export const mergeSearch = (results, kind, text, page, history) => {
  const tracks = kind == 'musicSearch'
  const query = normalize(text)
  const ranked = results.flatMap(result => result.list.filter(item => item?.name).map((raw, rank) => {
    const item = tracks ? toNewMusicInfo(raw) : raw
    const exact = normalize(item.name) == query || (tracks && normalize(item.singer) == query)
    const usable = !tracks || !!qualityList.value[item.source]
    return { item, score: rank + (exact ? 0 : 5) + (usable ? 0 : 1000) }
  })).sort((a, b) => a.score - b.score)
  return uniqueRanked(ranked, tracks, text, page, history)
}

export const mergeChartTracks = lists => {
  const ranked = lists.flatMap(list => list.map((item, rank) => ({ item, rank })))
  ranked.sort((a, b) => a.rank - b.rank)
  return uniqueRanked(ranked, true)
}

const uniqueRanked = (ranked, tracks, text, page, history) => {
  const seen = new Map()
  const ids = new Set()
  const list = []
  const fingerprints = []
  const remember = ({ id, key, seconds }) => {
    ids.add(id)
    if (!seen.has(key)) seen.set(key, [])
    seen.get(key).push(seconds)
  }
  if (history) {
    if (history.text != text || page == 1) {
      history.text = text
      history.pages.clear()
    }
    for (const [number, entries] of history.pages) {
      if (number != page) entries.forEach(remember)
    }
  }
  for (const { item } of ranked) {
    const id = item.source + ':' + item.id
    const key = signature(item, tracks)
    const seconds = tracks ? duration(item.interval) : 0
    if (ids.has(id) || seen.get(key)?.some(t => !tracks || (seconds > 0 && Math.abs(t - seconds) <= 2))) continue
    const fingerprint = { id, key, seconds }
    remember(fingerprint)
    fingerprints.push(fingerprint)
    list.push(item)
  }
  history?.pages.set(page, fingerprints)
  return list
}

export const searchSources = async(kind, text, page, limit, preview = false) => {
  const sources = preview ? ['kw', 'kg', 'wy'] : sdk.sources.map(source => source.id)
  const requests = sources.filter(id => sdk[id]?.[kind]?.search).map(async id => {
    let timer
    try {
      const timeout = new Promise((resolve, reject) => {
        timer = setTimeout(() => { reject(new Error('Search timeout')) }, preview ? 1800 : 4500)
      })
      const data = await Promise.race([sdk[id][kind].search(text, page, limit), timeout])
      if (!Array.isArray(data?.list)) throw new Error('Invalid search response')
      return { ...data, source: id }
    } finally {
      clearTimeout(timer)
    }
  })
  const results = await Promise.allSettled(requests)
  return results.filter(result => result.status == 'fulfilled').map(result => result.value)
}
