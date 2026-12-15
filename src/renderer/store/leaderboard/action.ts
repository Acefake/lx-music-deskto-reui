import { mergeChartTracks } from '../search/aggregate'
import { deduplicationList, toNewMusicInfo } from '@renderer/utils'
import musicSdk from '@renderer/utils/musicSdk'
import { markRaw, markRawList } from '@common/utils/vueTools'
import { sources, boards, type BoardItem, type Board, listDetailInfo, type ListDetailInfo } from './state'

const detailCache = new Map<string, Promise<ListDetailInfo>>()

export const setBoard = (board: Board, source: LX.OnlineSource) => {
  boards[source] = markRaw(board)
}

export const setListDetail = (result: ListDetailInfo, id: string, page: number) => {
  listDetailInfo.list = markRaw([...result.list])
  listDetailInfo.id = id
  listDetailInfo.source = result.source
  if (page == 1 || (result.total && result.list.length)) listDetailInfo.total = result.total
  else listDetailInfo.total = result.limit * page
  listDetailInfo.limit = result.limit
  listDetailInfo.page = page

  if (result.list.length) listDetailInfo.noItemLabel = ''
  else listDetailInfo.noItemLabel = window.i18n.t('no_item')
}
let listDetailInfoVersion = 0
export const clearListDetail = () => {
  listDetailInfoVersion++
  listDetailInfo.list = []
  listDetailInfo.id = ''
  listDetailInfo.source = null
  listDetailInfo.total = 0
  listDetailInfo.limit = 30
  listDetailInfo.page = 1
  listDetailInfo.key = null
  listDetailInfo.noItemLabel = ''
}

export const getBoardsList = async(source: LX.OnlineSource) => {
  // const source = (await getLeaderboardSetting()).source as LX.OnlineSource
  return musicSdk[source]?.leaderboard.getBoards() as Promise<Board>
}

const aliases = new Map([
  ['TOP500', '热歌榜'], ['韩国榜', '韩语榜'], ['日本榜', '日语榜'],
  ['美国Billboard榜', 'Billboard榜'], ['美国BillBoard榜', 'Billboard榜'],
  ['英国UK榜', '英国单曲榜'], ['UK排行榜周榜', '英国单曲榜'],
  ['日本Oricon榜', '日本公信榜'], ['台湾KKBOX榜', 'KKBOX风云榜'],
  ['Beatport电子舞曲榜', 'beatport电音榜'], ['Beatport全球电子舞曲榜', 'beatport电音榜'],
  ['DJ嗨歌榜', 'DJ热歌榜'], ['DJ舞曲榜', 'DJ热歌榜'],
  ['说唱先锋榜', '说唱榜'], ['喜力电音榜', '电音榜'],
  ['网络红歌榜', '网络热歌榜'], ['网络歌曲榜', '网络热歌榜'],
])

const withDeadline = async<T>(task: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((resolve, reject) => {
    timer = setTimeout(() => { reject(new Error('Chart request timed out')) }, 9000)
  })
  try {
    return await Promise.race([task, timeout])
  } finally {
    clearTimeout(timer)
  }
}

export const getMergedBoards = async() => {
  const results = await Promise.allSettled(sources.map(async source => {
    const board = boards[source] ?? await withDeadline(getBoardsList(source))
    if (board?.list.length) setBoard(board, source)
    return board.list
  }))
  const groups = new Map<string, BoardItem>()
  for (const result of results) {
    if (result.status == 'rejected') continue
    for (const board of result.value) {
      const name = aliases.get(board.name) ?? board.name.trim()
      const key = name.normalize('NFKC').replace(/\s/g, '').toLowerCase()
      const existing = groups.get(key)
      if (!existing) groups.set(key, { ...board, name })
      else if (!existing.id.split('+').includes(board.id)) existing.id += '+' + board.id
    }
  }
  return [...groups.values()]
}

const mergedRequests = new Map<string, symbol>()
const mergedCache = new Map<string, LX.Music.MusicInfoOnline[]>()
const getMergedTracks = async(id: string, refresh: boolean, requireComplete = false) => {
  const cached = mergedCache.get(id)
  if (!refresh && cached) return cached
  const request = Symbol(id)
  mergedRequests.set(id, request)
  const pages = await Promise.allSettled(id.split('+').map(async member => {
    const tracks = await withDeadline(getListDetailAll(member, refresh))
    if (!tracks.length) throw new Error('Empty chart: ' + member)
    return tracks
  }))
  const lists = pages.flatMap(page => page.status == 'fulfilled' ? [page.value] : [])
  if (!lists.length || (requireComplete && lists.length != pages.length)) throw new Error('Chart unavailable: ' + id)
  const tracks: LX.Music.MusicInfoOnline[] = mergeChartTracks(lists)
  // Keep a stable ordering across pages, even when one provider was offline.
  if (mergedRequests.get(id) == request) mergedCache.set(id, tracks)
  return tracks
}

/**
 * 获取排行榜内单页歌曲
 * @param id 排行榜id  {souce}__{id}
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getListDetail = async(id: string, page: number, isRefresh = false): Promise<ListDetailInfo> => {
  if (id.includes('+')) {
    const tracks = await getMergedTracks(id, isRefresh)
    const limit = 100
    return { list: tracks.slice((page - 1) * limit, page * limit), id, page, total: tracks.length, limit, source: null, key: null, noItemLabel: '' }
  }
  const key = `${id}__${page}`
  const cached = detailCache.get(key)
  if (!isRefresh && cached) return cached

  const [source, bangId] = id.split('__') as [LX.OnlineSource, string]
  const task: Promise<ListDetailInfo> = musicSdk[source]?.leaderboard?.getList(bangId, page).then((result: ListDetailInfo) => {
    result.list = markRawList(deduplicationList(result.list.map(m => toNewMusicInfo(m)) as LX.Music.MusicInfoOnline[]))
    return result
  }) ?? Promise.reject(new Error('Source not found: ' + source))
  detailCache.set(key, task)
  try {
    return await task
  } catch (error) {
    if (detailCache.get(key) === task) detailCache.delete(key)
    throw error
  }
}


/**
 * 获取排行榜内全部歌曲
 * @param id 排行榜id  {souce}__{id}
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getListDetailAll = async(id: string, isRefresh = false): Promise<LX.Music.MusicInfoOnline[]> => {
  if (id.includes('+')) return getMergedTracks(id, isRefresh, isRefresh)
  const first = await getListDetail(id, 1, isRefresh)
  const tracks = [...first.list]
  if (isRefresh && (!tracks.length || !Number.isSafeInteger(Number(first.total)) || Number(first.total) < 1)) throw new Error('Invalid first page')
  if (!Number(first.total)) return tracks
  const pages = Math.ceil(first.total / first.limit)
  if (!Number.isSafeInteger(pages) || pages < 1) throw new Error('Invalid page count')
  for (let page = 2; page <= pages; page++) {
    const result = await getListDetail(id, page, isRefresh)
    if (isRefresh && !result.list.length) throw new Error('Empty page: ' + page)
    tracks.push(...result.list)
  }
  return deduplicationList(tracks)
}


/**
 * 获取并设置排行榜内单页歌曲
 * @param id 排行榜id  {souce}__{id}
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getAndSetListDetail = async(id: string, page: number, isRefresh = false) => {
  let key = `${id}__${page}`

  if (!isRefresh && listDetailInfo.key == key && listDetailInfo.list.length) return

  const version = ++listDetailInfoVersion
  listDetailInfo.list = []
  listDetailInfo.key = key
  listDetailInfo.noItemLabel = window.i18n.t('list__loading')

  return getListDetail(id, page, isRefresh).then((result: ListDetailInfo) => {
    if (version != listDetailInfoVersion) return
    setListDetail(result, id, page)
  }).catch((error: any) => {
    if (version != listDetailInfoVersion) return
    clearListDetail()
    listDetailInfo.noItemLabel = window.i18n.t('list__load_failed')
    console.log(error)
  })
}
