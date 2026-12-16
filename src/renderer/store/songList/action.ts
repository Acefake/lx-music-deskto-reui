// import { getSongListSetting } from '@renderer/utils/data'
import { deduplicationList, toNewMusicInfo } from '@renderer/utils'
import musicSdk from '@renderer/utils/musicSdk'
import { markRaw, markRawList } from '@common/utils/vueTools'
import {
  tags,
  sources,
  sortList,
  listInfo,
  listDetailInfo,
  selectListInfo,
  isVisibleListDetail,
  openSongListInputInfo,
} from './state'
import type {
  ListDetailInfo,
  ListInfoItem,
  ListInfo,
  TagInfo,
} from './state'

import { createPager, mergeTags, selectSources, supportsSort } from './merge'

const detailCache = new Map<string, Promise<ListDetailInfo>>()

export const setTags = (tagInfo: TagInfo, source: LX.OnlineSource) => {
  tags[source] = markRaw(tagInfo)
}

let listInfoVersion = 0
export const clearList = () => {
  listInfoVersion++
  readers.clear()
  listInfo.list = []
  listInfo.total = 0
  listInfo.noItemLabel = ''
  listInfo.page = 1
  listInfo.key = ''
}

const setList = (result: Pick<ListInfo, 'list' | 'total' | 'limit'>, tagId: string, sortId: string, page: number) => {
  listInfo.list = markRaw([...result.list])
  listInfo.total = result.total
  listInfo.limit = result.limit
  listInfo.page = page
  listInfo.source = undefined
  listInfo.tagId = tagId
  listInfo.sortId = sortId
  if (result.list.length) listInfo.noItemLabel = ''
  else listInfo.noItemLabel = window.i18n.t('no_item')
}
export const setListDetail = (result: ListDetailInfo, id: string, page: number) => {
  listDetailInfo.list = markRaw([...result.list])
  listDetailInfo.id = id
  listDetailInfo.source = result.source
  if (page == 1 || (result.total && result.list.length)) listDetailInfo.total = result.total
  else listDetailInfo.total = result.limit * page
  listDetailInfo.limit = result.limit
  listDetailInfo.page = page
  listDetailInfo.info = markRaw({ ...result.info })
  if (result.list.length) listDetailInfo.noItemLabel = ''
  else listDetailInfo.noItemLabel = window.i18n.t('no_item')
}

export const setSelectListInfo = (info: ListInfoItem) => {
  selectListInfo.author = info.author
  selectListInfo.desc = info.desc
  selectListInfo.id = info.id
  selectListInfo.img = info.img
  selectListInfo.name = info.name
  selectListInfo.play_count = info.play_count
  selectListInfo.source = info.source
}
let listDetailInfoVersion = 0
export const clearListDetail = () => {
  listDetailInfoVersion++
  listDetailInfo.list = []
  listDetailInfo.id = ''
  listDetailInfo.source = 'kw'
  listDetailInfo.total = 0
  listDetailInfo.limit = 30
  listDetailInfo.page = 1
  listDetailInfo.key = null
  listDetailInfo.info = {}
  listDetailInfo.noItemLabel = ''
}

export const getTags = async<T extends LX.OnlineSource>(source: T) => {
  return musicSdk[source]?.songList.getTags() as Promise<TagInfo<T>>
}


const withTimeout = async<T>(task: Promise<T>) => {
  let timer: number | undefined
  try {
    return await Promise.race([task, new Promise<never>((resolve, reject) => {
      timer = window.setTimeout(() => { reject(new Error('Playlist request timeout')) }, 8000)
    })])
  } finally {
    window.clearTimeout(timer)
  }
}

let loadingTags: Promise<void> | undefined
export const loadTags = async() => {
  const missing = sources.filter(source => !tags[source])
  loadingTags ??= Promise.allSettled(missing.map(async source => withTimeout(getTags(source)))).then(results => {
    // Publish a complete batch so a tag cannot gain sources between pages.
    results.forEach((result, index) => {
      if (result.status == 'fulfilled') setTags(result.value, missing[index])
    })
    loadingTags = undefined
  })
  return loadingTags
}

export const catalog = () => mergeTags(sources.flatMap(source => tags[source] ?? []), window.i18n.t('songlist__tag_info_hot_tag'))

export const getSortNames = (tag: string) => {
  const ids = catalog().ids.get(tag)
  return [...new Set(sources.flatMap(source => {
    if (tag && (!ids?.has(source) || !supportsSort(source, tag))) return []
    return sortList[source]?.map(option => option.name) ?? []
  }))]
}

const readers = new Map<string, ReturnType<typeof createPager>>()

export const getAndSetList = async(tagId: string, sortId: string, page: number, refresh = false) => {
  const key = JSON.stringify([tagId, sortId])
  const version = ++listInfoVersion
  const current = () => version == listInfoVersion
  let read = refresh ? undefined : readers.get(key)
  // An in-flight reader owns its queues until the version check succeeds.
  readers.clear()
  if (!read) {
    const selected = selectSources(sources, sortList, catalog().ids, tagId, sortId)
    read = createPager(selected.map(item => async page => {
      return withTimeout<ListInfo>(musicSdk[item.source].songList.getList(item.sortId, item.tagId, page))
    }))
  }
  listInfo.noItemLabel = window.i18n.t('list__loading')
  try {
    const result = await read(page, current)
    if (!current()) return
    readers.set(key, read)
    listInfo.key = JSON.stringify([tagId, sortId, result.page])
    setList(result, tagId, sortId, result.page)
    return result.page
  } catch {
    if (!current()) return
    listInfo.list = []
    listInfo.total = 0
    listInfo.key = null
    listInfo.noItemLabel = window.i18n.t('list__load_failed')
  }
}

/**
 * 获取歌单内单页歌曲
 * @param id 歌单id
 * @param source 歌单源
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getListDetail = async(id: string, source: LX.OnlineSource, page: number, isRefresh = false): Promise<ListDetailInfo> => {
  const key = `sdetail__${source}__${id}__${page}`
  const cached = detailCache.get(key)
  if (!isRefresh && cached) return cached

  const task: Promise<ListDetailInfo> = musicSdk[source]?.songList?.getListDetail(id, page).then((result: ListDetailInfo) => {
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
 * 获取歌单内全部歌曲
 * @param id 歌单id
 * @param source 歌单源
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getListDetailAll = async(id: string, source: LX.OnlineSource, isRefresh = false): Promise<LX.Music.MusicInfoOnline[]> => {
  const first = await getListDetail(id, source, 1, isRefresh)
  const tracks = [...first.list]
  if (isRefresh && (!tracks.length || !Number.isSafeInteger(Number(first.total)) || Number(first.total) < 1)) throw new Error('Invalid first page')
  if (!Number(first.total)) return tracks
  const pages = Math.ceil(first.total / first.limit)
  if (!Number.isSafeInteger(pages) || pages < 1) throw new Error('Invalid page count')
  for (let page = 2; page <= pages; page++) {
    const result = await getListDetail(id, source, page, isRefresh)
    if (isRefresh && !result.list.length) throw new Error('Empty page: ' + page)
    tracks.push(...result.list)
  }
  return deduplicationList(tracks)
}


/**
 * 获取并设置歌单内单页歌曲
 * @param id 歌单id
 * @param source 歌单源
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getAndSetListDetail = async(id: string, source: LX.OnlineSource, page: number, isRefresh = false) => {
  let key = `sdetail__${source}__${id}__${page}`

  if (!isRefresh && listDetailInfo.key == key && listDetailInfo.list.length) return

  const version = ++listDetailInfoVersion
  listDetailInfo.list = []
  listDetailInfo.key = key
  listDetailInfo.noItemLabel = window.i18n.t('list__loading')

  return getListDetail(id, source, page, isRefresh).then((result: ListDetailInfo) => {
    if (version != listDetailInfoVersion) return
    setListDetail(result, id, page)
  }).catch((error: any) => {
    if (version != listDetailInfoVersion) return
    clearListDetail()
    listDetailInfo.noItemLabel = window.i18n.t('list__load_failed')
    console.log(error)
  })
}

export const setVisibleListDetail = (visible: boolean) => {
  isVisibleListDetail.value = visible
}

export const setOpenSongListInputInfo = (text: string, source: string) => {
  openSongListInputInfo.text = text
  openSongListInputInfo.source = source
}
