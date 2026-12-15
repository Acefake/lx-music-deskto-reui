import { shallowRef, toRaw } from '@common/utils/vueTools'
import { loveList } from '@renderer/store/list/state'
import { addListMusics, getListMusics, removeListMusics } from '@renderer/store/list/action'

export type LoveSongTarget = LX.Music.MusicInfo | LX.Download.ListItem | null | undefined

const loveIds = shallowRef<Set<string>>(new Set())
let initialized = false
let refreshSeq = 0

const cloneRawMusicInfo = (info: LX.Music.MusicInfo): LX.Music.MusicInfo => {
  return JSON.parse(JSON.stringify(toRaw(info)))
}

const isSameSet = (a: Set<string>, b: Set<string>): boolean => {
  if (a.size !== b.size) return false
  for (const id of a) {
    if (!b.has(id)) return false
  }
  return true
}

export const resolveLoveMusicInfo = (song: LoveSongTarget): LX.Music.MusicInfo | null => {
  if (!song) return null
  return 'progress' in song ? song.metadata.musicInfo : song
}

export const refreshLoveList = async() => {
  const seq = ++refreshSeq
  const list = await getListMusics(loveList.id)
  if (seq !== refreshSeq) return
  const next = new Set(list.map(m => m.id))
  if (!isSameSet(loveIds.value, next)) loveIds.value = next
}

export const initLoveList = () => {
  if (initialized) return
  initialized = true
  window.app_event.on('myListUpdate', (ids: string[]) => {
    if (ids.includes(loveList.id)) void refreshLoveList()
  })
  void refreshLoveList()
}

export const isLoved = (song: LoveSongTarget): boolean => {
  if (!initialized) initLoveList()
  const info = resolveLoveMusicInfo(song)
  return Boolean(info && loveIds.value.has(info.id))
}

export const toggleLove = async(song: LoveSongTarget) => {
  initLoveList()
  const info = resolveLoveMusicInfo(song)
  if (!info) return
  const rawInfo = cloneRawMusicInfo(info)
  ++refreshSeq
  const next = new Set(loveIds.value)
  const loved = next.has(rawInfo.id)
  if (loved) next.delete(rawInfo.id)
  else next.add(rawInfo.id)
  loveIds.value = next
  try {
    if (loved) {
      await removeListMusics({ listId: loveList.id, ids: [rawInfo.id] })
    } else {
      await addListMusics(loveList.id, [rawInfo])
    }
  } catch {
    await refreshLoveList()
  }
}
