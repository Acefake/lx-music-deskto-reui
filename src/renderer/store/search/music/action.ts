import { markRaw, markRawList } from '@common/utils/vueTools'
import music from '@renderer/utils/musicSdk'
import { deduplicationList, toNewMusicInfo } from '@renderer/utils'
import { createSearchHistory, mergeSearch, searchSources } from '../aggregate'

import { listInfos } from './state'

interface SearchResult {
  list: LX.Music.MusicInfo[]
  allPage: number
  limit: number
  total: number
  source: LX.OnlineSource
}


const requests = new Map<string, symbol>()
const history = createSearchHistory()
const setLists = (results: SearchResult[], page: number, text: string): LX.Music.MusicInfo[] => {
  const info = listInfos.all
  const previousTotal = history.text == text && page > 1 ? info.total : 0
  const list: LX.Music.MusicInfo[] = mergeSearch(results, 'musicSearch', text, page, history)
  info.page = page
  info.list = markRawList(list)
  info.total = Math.max(previousTotal, (page - 1) * info.limit + 1, ...results.map(result => Number(result.total) || 0))
  info.maxPage = Math.ceil(info.total / info.limit)
  info.noItemLabel = ''
  if (!list.length) info.noItemLabel = window.i18n.t(results.length ? 'no_item' : 'list__load_failed')
  return info.list
}

const setList = (datas: SearchResult, page: number, text: string): LX.Music.MusicInfo[] => {
  // console.log(datas.source, datas.list)
  let listInfo = listInfos[datas.source]!
  listInfo.list = deduplicationList(datas.list.map(s => markRaw(toNewMusicInfo(s))))
  if (page == 1 || (datas.total && datas.list.length)) listInfo.total = datas.total
  else listInfo.total = datas.limit * page
  listInfo.maxPage = datas.allPage
  listInfo.page = page
  listInfo.limit = datas.limit
  if (text && !datas.list.length) listInfo.noItemLabel = window.i18n.t('no_item')
  else listInfo.noItemLabel = ''
  return listInfo.list
}

export const resetListInfo = (sourceId: LX.OnlineSource | 'all'): [] => {
  let listInfo = listInfos[sourceId]
  requests.delete(sourceId)
  if (!listInfo) return []
  listInfo.key = null
  listInfo.list = []
  listInfo.page = 0
  listInfo.maxPage = 0
  listInfo.total = 0
  listInfo.noItemLabel = ''
  return []
}

export const search = async(text: string, page: number, sourceId: LX.OnlineSource | 'all'): Promise<LX.Music.MusicInfo[]> => {
  const listInfo = listInfos[sourceId]
  if (!text) {
    if (sourceId == 'all') history.pages.clear()
    return resetListInfo(sourceId)
  }
  const key = `${page}__${text}`
  if (!listInfo) return []
  if (listInfo.key == key && listInfo.list.length) return listInfo.list

  const request = Symbol(key)
  requests.set(sourceId, request)
  listInfo.key = key
  listInfo.list = []
  listInfo.noItemLabel = window.i18n.t('list__loading')
  try {
    if (sourceId == 'all') {
      const results: SearchResult[] = await searchSources('musicSearch', text, page, listInfo.limit)
      if (requests.get(sourceId) != request) return []
      return setLists(results, page, text)
    }
    const data: SearchResult = await music[sourceId].musicSearch.search(text, page, listInfo.limit)
    if (requests.get(sourceId) != request) return []
    return setList(data, page, text)
  } catch (error) {
    if (requests.get(sourceId) != request) return []
    resetListInfo(sourceId)
    listInfo.noItemLabel = window.i18n.t('list__load_failed')
    console.warn(error)
    return []
  }
}
