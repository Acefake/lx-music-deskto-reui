const key = name => name.normalize('NFKC').trim().toLowerCase()
const primary = song => song.singer?.split(/、|\s+&\s+|\s+\/\s+/)[0]?.trim() ?? ''

const topArtists = (tracks, byCount) => {
  const artists = new Map()
  for (const track of tracks) {
    const name = primary(track)
    if (!name) continue
    const id = key(name)
    if (!artists.has(id)) artists.set(id, { id, name, source: track.source, count: 0 })
    artists.get(id).count++
  }
  const result = [...artists.values()]
  if (byCount) result.sort((a, b) => b.count - a.count)
  return result.slice(0, 4)
}

const interleave = lists => lists.flatMap(list => list.map((item, rank) => ({ item, rank })))
  .sort((a, b) => a.rank - b.rank).map(entry => entry.item)

export const artistSeeds = (recent, favorites) => {
  const a = topArtists(recent, false)
  const b = topArtists(favorites, true)
  const shared = a.filter(artist => b.some(item => item.id == artist.id))
  const others = list => list.filter(artist => !shared.some(item => item.id == artist.id))
  return [...shared, ...interleave([others(a), others(b)])].slice(0, 5).map(artist => ({
    ...artist,
    recent: a.includes(artist),
    favorite: b.includes(artist) || shared.includes(artist),
  }))
}

export const loadSongs = async(seeds, fetchSongs, signal) => {
  const result = []
  let next = 0
  const worker = async() => {
    while (!signal.aborted && next < seeds.length) {
      const index = next++
      const seed = seeds[index]
      try {
        result[index] = { ...seed, list: await fetchSongs(seed) }
      } catch {
        result[index] = { ...seed, list: [] }
      }
    }
  }
  await Promise.all([worker(), worker()])
  return result
}

export const pickBatch = ({
  artists = [], charts = [], exclude = [], current = [], previous = [],
  unique = songs => songs, supported = () => true,
}) => {
  const recent = interleave(artists.filter(a => a.recent).map(a => a.list))
  const favorites = interleave(artists.filter(a => a.favorite).map(a => a.list))
  const groups = [recent, favorites, charts]
  const candidates = groups.flat().filter(track => track?.name && supported(track.source))
  const blocked = [...exclude, ...current]
  const selected = []
  const counts = new Map()
  const fill = skip => {
    // Earlier recordings win, including alternate platform copies of excluded songs.
    const blockedIds = new Set(skip.map(track => track.source + ':' + track.id))
    const available = new Set(unique([...skip, ...candidates]).filter(track => !blockedIds.has(track.source + ':' + track.id)))
    const take = (songs, limit) => {
      for (const track of songs) {
        if (!limit || selected.length == 9) break
        if (!available.delete(track)) continue
        const singer = key(primary(track))
        const count = counts.get(singer) ?? 0
        if (singer && count >= 2) continue
        counts.set(singer, count + 1)
        selected.push(track)
        limit--
      }
    }
    take(recent, 4)
    take(favorites, 3)
    take(charts, 2)
    take(candidates, 9)
  }
  fill([...blocked, ...previous])
  if (selected.length < 9 && previous.length) fill([...blocked, ...selected])
  return selected
}
