import { markRawList } from '@common/utils/vueTools'
import music from '@renderer/utils/musicSdk'
import { createSearchHistory, mergeSearch, searchSources } from '../aggregate'

import type { ListInfoItem } from './state'
import { listInfos } from './state'

interface SearchResult {
  list: ListInfoItem[]
  limit: number
  total: number
  source: LX.OnlineSource
}


const requests = new Map<string, symbol>()
const history = createSearchHistory()
const setLists = (results: SearchResult[], page: number, text: string): ListInfoItem[] => {
  const info = listInfos.all
  const previousTotal = history.text == text && page > 1 ? info.total : 0
  const list: ListInfoItem[] = mergeSearch(results, 'songList', text, page, history)
  info.page = page
  info.list = markRawList(list)
  info.total = Math.max(previousTotal, (page - 1) * info.limit + 1, ...results.map(result => Number(result.total) || 0))
  info.noItemLabel = ''
  if (!list.length) info.noItemLabel = window.i18n.t(results.length ? 'no_item' : 'list__load_failed')
  return info.list
}

const setList = (datas: SearchResult, page: number, text: string): ListInfoItem[] => {
  // console.log(datas.source, datas.list)
  let listInfo = listInfos[datas.source]!
  listInfo.list = markRawList(datas.list)
  if (page == 1 || (datas.total && datas.list.length)) listInfo.total = datas.total
  else listInfo.total = datas.limit * page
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
  listInfo.page = 1
  listInfo.total = 0
  listInfo.list = []
  listInfo.key = null
  listInfo.noItemLabel = ''
  listInfo.tagId = ''
  listInfo.sortId = ''
  return []
}

export const search = async(text: string, page: number, sourceId: LX.OnlineSource | 'all'): Promise<ListInfoItem[]> => {
  const listInfo = listInfos[sourceId]
  if (!text) {
    if (sourceId == 'all') history.pages.clear()
    return resetListInfo(sourceId)
  }
  const key = `${page}__${sourceId}__${text}`
  if (!listInfo) return []
  if (listInfo.key == key && listInfo.list.length) return listInfo.list

  const request = Symbol(key)
  requests.set(sourceId, request)
  listInfo.key = key
  listInfo.list = []
  listInfo.noItemLabel = window.i18n.t('list__loading')
  try {
    if (sourceId == 'all') {
      const results: SearchResult[] = await searchSources('songList', text, page, listInfo.limit)
      if (requests.get(sourceId) != request) return []
      return setLists(results, page, text)
    }
    const data: SearchResult = await music[sourceId].songList.search(text, page, listInfo.limit)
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
