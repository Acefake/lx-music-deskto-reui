import sdk from './musicSdk'
import { httpFetch } from './request'
import { toNewMusicInfo, formatPlayTime } from './index'

export const artistNames = text => [...new Set((text || '').split(/、|\s+&\s+|\s+\/\s+/).map(name => name.trim()).filter(Boolean))]

const request = async path => {
  const { body } = await httpFetch('https://music.163.com/api/' + path, { method: 'get', timeout: 5000 }).promise
  if (body?.code != 200) throw new Error('Artist unavailable')
  return body
}

const artistTrack = song => {
  const types = [{ type: '128k', size: null }]
  if (song.hMusic?.bitrate >= 320000) types.push({ type: '320k', size: null })
  return toNewMusicInfo({
    source: 'wy',
    songmid: song.id,
    name: song.name,
    singer: song.artists.map(a => a.name).join('、'),
    albumName: song.album?.name ?? '',
    albumId: song.album?.id,
    img: song.album?.picUrl,
    interval: formatPlayTime(song.duration / 1000),
    types,
    _types: Object.fromEntries(types.map(item => [item.type, { size: null }])),
    typeUrl: {},
    lrc: null,
  })
}

const normalize = name => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()

// Some platforms append the translated name, e.g. BIGBANG (빅뱅).
const artistKey = name => normalize(name).replace(/^([a-z0-9 .&'-]+?)\s*\([^)]*[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af][^)]*\)$/, '$1')

const interleave = lists => {
  const items = []
  const length = Math.max(...lists.map(list => list.length))
  for (let i = 0; i < length; i++) {
    for (const list of lists) if (list[i]) items.push(list[i])
  }
  return items
}

const fetchJson = async(url, referer) => {
  const { body } = await httpFetch(url, { method: 'get', timeout: 4000, headers: { Referer: referer } }).promise
  return body
}

const wyArtists = async({ area, type, initial }, page) => {
  const params = new URLSearchParams({ area, type, initial, offset: page * 36, limit: 36 })
  const { artists, more } = await request('v1/artist/list?' + params.toString())
  return {
    list: artists.map(({ id, name, picUrl }) => ({ source: 'wy', id, name, image: picUrl ? picUrl.replace(/^http:/, 'https:') + '?param=320y320' : null })),
    more,
  }
}

const kwArtists = async({ area, type, initial }, page) => {
  const category = area == -1 ? 0 : area == 7 ? type : type + 6
  const prefix = initial == -1 ? '' : String.fromCharCode(initial)
  const url = `https://wapi.kuwo.cn/api/www/artist/artistInfo?category=${category}&prefix=${prefix}&pn=${page + 1}&rn=36`
  const { data } = await fetchJson(url, 'https://www.kuwo.cn/')
  return {
    list: data.artistList.map(({ id, name, pic }) => ({ source: 'kw', id, name, image: pic })),
    more: (page + 1) * 36 < Number(data.total),
  }
}

const qqArtists = async(area, { type, initial }, page) => {
  const param = {
    area,
    sex: type == -1 ? -100 : type - 1,
    genre: -100,
    index: initial == -1 ? -100 : initial == 0 ? 27 : initial - 64,
    sin: page * 80,
    cur_page: page + 1,
  }
  const data = JSON.stringify({ req_1: { module: 'Music.SingerListServer', method: 'get_singer_list', param } })
  const result = await fetchJson('https://u.y.qq.com/cgi-bin/musicu.fcg?data=' + encodeURIComponent(data), 'https://y.qq.com/')
  const { singerlist, total } = result.req_1.data
  return {
    list: singerlist.map(item => ({ source: 'tx', id: item.singer_mid, name: item.singer_name, image: item.singer_pic?.replace(/^http:/, 'https:') })),
    more: (page + 1) * 80 < total,
  }
}

// Each provider has a different page size. Keep unread results between UI pages.
export const createArtistPager = filters => {
  const { area, type, initial } = filters
  const regions = { '-1': [-100], 7: [2, 200], 96: [5], 8: [4], 16: [3], 0: [6] }
  const providers = [wyArtists, ...regions[area].map(region => qqArtists.bind(null, region))]
  // Kuwo combines Japan and Korea and has no independent gender or region filter.
  if (initial != 0 && ((area == -1 && type == -1) || ([7, 96].includes(area) && type != -1))) providers.unshift(kwArtists)
  const feeds = providers.map(fetch => ({ fetch, page: 0, more: true, items: [] }))
  const seen = new Map()
  return async limit => {
    const needed = feeds.filter(feed => feed.more && feed.items.length < Math.ceil(limit / feeds.length))
    const results = await Promise.allSettled(needed.map(async feed => {
      const result = await feed.fetch(filters, feed.page)
      feed.items.push(...result.list)
      feed.page++
      feed.more = result.more && result.list.length > 0
    }))
    const list = []
    while (list.length < limit && feeds.some(feed => feed.items.length)) {
      for (const feed of feeds) {
        const artist = feed.items.shift()
        if (!artist?.name) continue
        const key = artistKey(artist.name)
        const sources = seen.get(key)
        if (!sources) seen.set(key, new Map([[artist.source, new Set([artist.id])]]))
        else if (!sources.has(artist.source)) {
          sources.set(artist.source, new Set([artist.id]))
          continue
        } else {
          const ids = sources.get(artist.source)
          if (ids.has(artist.id)) continue
          ids.add(artist.id)
        }
        list.push({ ...artist, key: artist.source + '_' + artist.id })
        if (list.length == limit) break
      }
    }
    if (!list.length && results.some(result => result.status == 'rejected')) throw new Error('Artist list unavailable')
    return { list, more: feeds.some(feed => feed.more || feed.items.length) }
  }
}

const pageSize = 50

const artistSongs = async(id, offset = 0) => {
  const { songs, more, total } = await request(`v2/artist/songs?id=${id}&order=hot&limit=${pageSize}&offset=${offset}`)
  if (!Array.isArray(songs)) throw new Error('Artist tracks unavailable')
  const nextOffset = offset + songs.length
  return {
    list: songs.map(artistTrack),
    next: songs.length && (more ?? nextOffset < total) ? async() => artistSongs(id, nextOffset) : null,
  }
}

const searchSongs = async(id, name, matches, page = 1) => {
  let timer
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => { reject(new Error('Artist search timeout')) }, 5000)
  })
  const { list, allPage, total } = await Promise.race([
    sdk[id].musicSearch.search(name, page, pageSize), timeout,
  ]).finally(() => { clearTimeout(timer) })
  const hasMore = allPage ? page < allPage : total ? page * pageSize < total : list.length == pageSize
  return {
    list: list.filter(song => artistNames(song.singer).some(matches)).map(song => toNewMusicInfo(song)),
    next: list.length && hasMore ? async() => searchSongs(id, name, matches, page + 1) : null,
  }
}

const wyProfile = async(name, source, supported, signal, artistId, profile, matches) => {
  const id = source == 'wy' && /^\d+$/.test(artistId)
    ? artistId
    : (await request('search/get/web?type=100&limit=10&offset=0&s=' + encodeURIComponent(name))).result?.artists?.find(a => matches(a.name))?.id
  if (id && !signal.aborted) {
    const { artist, hotSongs } = await request('artist/' + id)
    if (matches(artist?.name)) {
      profile.image = artist.picUrl
      profile.bio = artist.briefDesc
      if (supported.wy && !signal.aborted) {
        try {
          const page = await artistSongs(id)
          if (page.list.length) return page
        } catch {
          // Retry from offset zero because hotSongs can have a different order.
          if (hotSongs?.length) return { list: hotSongs.map(artistTrack), next: async() => artistSongs(id) }
        }
      }
    }
  }
  return { list: [] }
}

export const loadArtist = async(name, source, supported, signal, artistId) => {
  const profile = {}
  const matches = value => value && artistKey(value) == artistKey(name)
  const sources = [...new Set([source, 'kw', 'kg', ...Object.keys(supported)])]
    .filter(id => supported[id] && sdk[id]?.musicSearch)
  const feeds = sources.filter(id => id != 'wy').slice(0, 2).map(id => ({
    next: async() => searchSongs(id, name, matches),
  }))
  const wy = {
    next: async() => {
      const result = await wyProfile(name, source, supported, signal, artistId, profile, matches).catch(() => null)
      if (!signal.aborted && supported.wy && !result?.list.length) return searchSongs('wy', name, matches)
      return result ?? { list: [] }
    },
  }
  if (source == 'wy') feeds.unshift(wy)
  else feeds.push(wy)

  const recordings = new Map()
  const ids = new Set()
  const pending = []
  const next = async() => {
    for (let attempt = 0; attempt < 3 && !signal.aborted; attempt++) {
      if (pending.length >= pageSize || (attempt && pending.length)) break
      const active = feeds.filter(feed => feed.next)
      const pages = await Promise.allSettled(active.map(async feed => {
        const page = await feed.next()
        feed.next = page.next
        return page
      }))
      if (signal.aborted) return { list: [] }
      const lists = pages.filter(page => page.status == 'fulfilled').map(page => page.value.list)
      for (const song of interleave(lists)) {
        const key = normalize(song.name) + '|' + artistNames(song.singer).map(artistKey).sort().join('、')
        if (ids.has(song.id)) continue
        ids.add(song.id)
        const duration = String(song.interval).split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
        const versions = recordings.get(key) ?? []
        if (duration && versions.some(item => item.source != song.source && Math.abs(item.duration - duration) <= 2)) continue
        versions.push({ source: song.source, duration })
        recordings.set(key, versions)
        pending.push(song)
      }
      if (!pending.length && pages.some(page => page.status == 'rejected') &&
        !pages.some(page => page.status == 'fulfilled' && page.value.next)) throw new Error('Artist songs unavailable')
      if (!feeds.some(feed => feed.next)) break
    }
    const list = pending.splice(0, pageSize)
    return { list, next: pending.length || feeds.some(feed => feed.next) ? next : null }
  }
  const kwInfo = source == 'kw' && /^\d+$/.test(artistId)
    ? fetchJson('https://wapi.kuwo.cn/api/www/artist/artist?artistid=' + artistId, 'https://www.kuwo.cn/').catch(() => null)
    : null
  const [first, info] = await Promise.all([next(), kwInfo])
  if (matches(info?.data?.name)) {
    profile.image = info.data.pic300 ?? info.data.pic ?? profile.image
    profile.bio = info.data.info ?? profile.bio
  } else if (source == 'tx' && /^[a-zA-Z0-9]{14}$/.test(artistId)) {
    profile.image = 'https://y.gtimg.cn/music/photo_new/T001R300x300M000' + artistId + '.jpg'
  }
  return { ...profile, ...first }
}
