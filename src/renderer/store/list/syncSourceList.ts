import { setListUpdateTime } from '@renderer/utils/data'
import { setFetchingListStatus, overwriteListMusics, setUpdateTime } from './action'
import { getListDetailAll } from '@renderer/store/songList/action'
import { getListDetailAll as getBoardListAll } from '@renderer/store/leaderboard/action'
import { fetchingListStatus, incompleteCollections, userLists } from './state'
import { dateFormat } from '@common/utils/common'

export default async(target: LX.List.UserListInfo) => {
  const { id, source, sourceListId } = target
  if (!source || !sourceListId || fetchingListStatus[id]) return
  setFetchingListStatus(id, true)
  try {
    const boardId = sourceListId.startsWith('board__') ? sourceListId.slice(7) : null
    if (boardId === '') throw new Error('Missing chart ID')
    const list = boardId
      ? await getBoardListAll(boardId, true)
      : await getListDetailAll(sourceListId, source, true)
    // An empty provider response must not erase the local copy during auto-sync.
    if (!list.length) throw new Error('Empty source list: ' + sourceListId)
    if (userLists.find(item => item.id === id) !== target || target.source !== source || target.sourceListId !== sourceListId) return
    await overwriteListMusics({ listId: id, musicInfos: list })
    incompleteCollections.delete(target)
    const now = Date.now()
    await setListUpdateTime(id, now)
    setUpdateTime(id, dateFormat(now))
  } finally {
    setFetchingListStatus(id, false)
  }
}
