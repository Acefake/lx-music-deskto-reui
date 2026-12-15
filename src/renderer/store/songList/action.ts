// import { getSongListSetting } from '@renderer/utils/data'
import { deduplicationList, toNewMusicInfo } from '@renderer/utils'
import musicSdk from '@renderer/utils/musicSdk'
import { markRaw, markRawList } from '@common/utils/vueTools'
import {
  tags,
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

const cache = new Map<string, ListInfo>()
const detailCache = new Map<string, Promise<ListDetailInfo>>()

export const setTags = (tagInfo: TagInfo, source: LX.OnlineSource) => {
  tags[source] = markRaw(tagInfo)
}

let listInfoVersion = 0
export const clearList = () => {
  listInfoVersion++
  listInfo.list = []
  listInfo.total = 0
  listInfo.noItemLabel = ''
  listInfo.page = 1
  listInfo.key = ''
}

export const setList = (result: ListInfo, tagId: string, sortId: string, page: number) => {
  listInfo.list = markRaw([...result.list])
  if (page == 1 || (result.total && result.list.length)) listInfo.total = result.total
  else listInfo.total = result.limit * page
  listInfo.limit = result.limit
  listInfo.page = page
  listInfo.source = result.source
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


/**
 * 获取歌单列表
 * @param source 歌单源
 * @param tabId 类型id
 * @param sortId 排序
 * @param page 页数
 * @param isRefresh 是否跳过缓存
 * @returns
 */
export const getAndSetList = async(source: LX.OnlineSource, tabId: string, sortId: string, page: number, isRefresh = false) => {
  // let source = rootState.setting.songList.source
  // let tabId = rootState.setting.songList.tagInfo.id
  // let sortId = rootState.setting.songList.sortId
  // console.log(sortId)
  let key = `slist__${source}__${sortId}__${tabId}__${page}`
  // if (state.list.list.length && state.list.key == key) return
  if (!isRefresh && listInfo.key == key && listInfo.list.length) return
  const version = ++listInfoVersion
  listInfo.key = key
  if (!isRefresh && cache.has(key)) {
    setList(cache.get(key)!, tabId, sortId, page)
    return
  }
  listInfo.list = []
  listInfo.noItemLabel = window.i18n.t('list__loading')
  return musicSdk[source]?.songList.getList(sortId, tabId, page).then((result: ListInfo) => {
    if (version != listInfoVersion) return
    cache.set(key, result)
    setList(result, tabId, sortId, page)
  }).catch((error: any) => {
    if (version != listInfoVersion) return
    clearList()
    listInfo.noItemLabel = window.i18n.t('list__load_failed')
    console.log(error)
  })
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
