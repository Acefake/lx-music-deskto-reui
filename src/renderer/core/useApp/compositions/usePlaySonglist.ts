import { playList } from '@renderer/core/player'
import { setTempList } from '@renderer/store/list/action'
import { tempList, tempListMeta } from '@renderer/store/list/state'
import { getListDetail, getListDetailAll } from '@renderer/store/songList/action'

const getListPlayIndex = (list: LX.Music.MusicInfoOnline[], index?: number) => {
  if (index == null) {
    index = 1
  } else {
    if (index < 1) index = 1
    else if (index > list.length) index = list.length
  }
  return index - 1
}

let playbackRequest = 0

export default () => {
  const playSongListDetail = async(source: LX.OnlineSource, link: string, playIndex?: number) => {
    // console.log(source, link, playIndex)
    if (link == null) return
    const request = ++playbackRequest
    const previousList = tempListMeta.id
    let isPlayingList = false
    const id = decodeURIComponent(link)
    const playListId = `${source}__${id}`
    let list = (await getListDetail(id, source, 1)).list
    if (request != playbackRequest || tempListMeta.id != previousList) return
    if (list.length && (playIndex == null || list.length >= playIndex)) {
      isPlayingList = true
      await setTempList(playListId, list)
      if (request != playbackRequest || tempListMeta.id != playListId) return
      playList(tempList.id, getListPlayIndex(list, playIndex))
    }
    list = await getListDetailAll(id, source)
    if (!list.length || request != playbackRequest || tempListMeta.id != (isPlayingList ? playListId : previousList)) return
    await setTempList(playListId, list)
    if (!isPlayingList) {
      if (request != playbackRequest || tempListMeta.id != playListId) return
      playList(tempList.id, getListPlayIndex(list, playIndex))
    }
  }

  return async(source: LX.OnlineSource, link: string, playIndex?: number) => {
    try {
      await playSongListDetail(source, link, playIndex)
    } catch (err) {
      console.error(err)
      throw new Error('Get play list failed.')
    }
  }
}
