<template>
  <button :class="$style.trigger" :aria-label="$t('search')" title="Ctrl + K" @click="open">
    <Search :size="18" /><template v-if="!collapsed">{{ $t('search') }}<kbd>Ctrl K</kbd></template>
  </button>
  <dialog ref="panel" :class="$style.panel" :aria-label="$t('search')" @click.self="close" @cancel.prevent="close">
    <div>
      <header>
        <Search :size="21" />
        <input ref="input" v-model="query" autofocus :placeholder="$t('search')" @keydown.enter="submit">
        <button :aria-label="$t('close')" @click="close"><X :size="18" /></button>
      </header>
      <section v-if="!term" class="scroll">
        <template v-if="appSetting['search.isShowHistorySearch'] && historyList.length">
          <h3><History />{{ $t('history_search') }}</h3>
          <button v-for="word in historyList.slice(0, 8)" :key="word" :class="$style.chip" @click="query = word">{{ word }}</button>
        </template>
        <template v-if="appSetting['search.isShowHotSearch'] && hot.length">
          <h3><TrendingUp />{{ $t('search__hot_search') }}</h3>
          <button v-for="word in hot" :key="word" :class="$style.chip" @click="query = word">{{ word }}</button>
        </template>
      </section>
      <section v-else class="scroll">
        <template v-if="tracks.length">
          <h3>{{ $t('search__type_music') }}</h3>
          <div v-for="(song, index) in tracks" :key="song.id" class="track-row" :class="$style.row">
            <common-track-cover :song="song" @play="play(index)" />
            <button @click="play(index)"><span><b>{{ song.name }}</b><small>{{ song.singer }}</small></span><Play :size="15" /></button>
          </div>
          <h3>{{ $t('music_singer') }}</h3>
          <button v-for="song in artists" :key="song.singer" :class="$style.chip" @click="openArtist(song)">
            <img v-if="song.meta.picUrl" :src="song.meta.picUrl" alt="" @error="$event.target.hidden = true">{{ song.singer }}
          </button>
        </template>
        <template v-if="lists.length">
          <h3>{{ $t('search__type_songlist') }}</h3>
          <button v-for="item in lists" :key="item.source + item.id" :class="$style.row" @click="openList(item)">
            <img :src="item.img" alt=""><span><b>{{ item.name }}</b><small>{{ item.author }}</small></span><ChevronRight :size="16" />
          </button>
        </template>
        <h3 v-if="!tracks.length && !lists.length">{{ $t(busy ? 'loading' : 'no_item') }}</h3>
        <button :class="$style.all" @click="search(term)"><Search :size="15" />{{ $t('search') }}「{{ term }}」<CornerDownLeft :size="15" /></button>
      </section>
    </div>
  </dialog>
</template>

<script setup>
import { Search, X, History, TrendingUp, Play, ChevronRight, CornerDownLeft } from '@lucide/vue'
import { computed, ref, shallowRef, watch, onMounted, onBeforeUnmount } from '@common/utils/vueTools'
import { useRouter, useRoute } from '@common/utils/vueRouter'
import { HOTKEY_COMMON } from '@common/hotKey'
import { searchSources, mergeSearch } from '@renderer/store/search/aggregate'
import { artistNames } from '@renderer/utils/artist'
import { appSetting } from '@renderer/store/setting'
import { getList } from '@renderer/store/hotSearch'
import { historyList, searchText } from '@renderer/store/search/state'
import { getHistoryList, setSearchText } from '@renderer/store/search/action'
import { getListMusics, addListMusics } from '@renderer/store/list/action'
import { defaultList } from '@renderer/store/list/state'
import { assertApiSupport } from '@renderer/store/utils'
import { playList } from '@renderer/core/player'

defineProps({ collapsed: Boolean })
const route = useRoute()
const router = useRouter()
const panel = ref(null)
const input = ref(null)
const query = ref('')
const active = ref(false)
const busy = ref(false)
const hot = ref([])
const tracks = shallowRef([])
const lists = shallowRef([])
const term = computed(() => query.value.trim())
const artists = computed(() => {
  const names = new Map()
  for (const song of tracks.value) {
    for (const singer of artistNames(song.singer)) {
      if (!names.has(singer)) names.set(singer, { singer, meta: song.meta, source: song.source })
    }
  }
  return [...names.values()].slice(0, 4)
})
const openArtist = song => {
  close()
  void router.push({ name: 'Artist', query: { name: song.singer, source: song.source } })
}

const open = () => {
  if (!panel.value.open) {
    panel.value.showModal()
    active.value = true
    if (appSetting['search.isShowHistorySearch']) void getHistoryList()
    if (appSetting['search.isShowHotSearch'] && !hot.value.length) {
      void getList('all').then(words => { hot.value = words.slice(0, 10) }).catch(() => {})
    }
  }
  input.value.select()
}
const close = () => {
  panel.value.close()
  active.value = false
}
const shortcut = event => {
  if (active.value && event.key == 'Escape' && !event.isComposing) {
    event.preventDefault()
    event.stopPropagation()
    close()
    return
  }
  const local = window.lx.appHotKeyConfig?.local
  if (window.lx.isEditingHotKey || !local?.enable || local.keys['mod+k'] || local.keys['ctrl+k']) return
  if (event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey && event.code == 'KeyK') {
    event.preventDefault()
    event.stopPropagation()
    open()
  }
}
onMounted(() => {
  window.addEventListener('keydown', shortcut, true)
  window.key_event.on(HOTKEY_COMMON.focusSearchInput.action, open)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', shortcut, true)
  window.key_event.off(HOTKEY_COMMON.focusSearchInput.action, open)
})
watch(searchText, text => { if (!active.value) query.value = text })
watch(() => route.name, (name, previous) => {
  if (previous == 'Search' && name != 'SongListDetail' && name != 'Artist') {
    if (appSetting['odc.isAutoClearSearchInput']) query.value = ''
    if (appSetting['odc.isAutoClearSearchList']) setSearchText('')
  }
})

watch([active, term], ([visible, word], _, cleanup) => {
  tracks.value = []
  lists.value = []
  if (!visible || !word) return
  busy.value = true
  let stale = false
  const timer = setTimeout(async() => {
    const preview = async(key, target, limit) => {
      const results = await searchSources(key, word, 1, limit * 2, true)
      if (stale) return
      target.value = mergeSearch(results, key, word, 1)
        .filter(item => key != 'musicSearch' || assertApiSupport(item.source)).slice(0, limit)
    }
    await Promise.all([preview('musicSearch', tracks, 4), preview('songList', lists, 2)])
    if (!stale) busy.value = false
  }, 260)
  cleanup(() => {
    stale = true
    clearTimeout(timer)
  })
})
const search = (text, type) => {
  close()
  void router.push({ path: '/search', query: { text, type, source: 'all' } }).catch(() => {})
}
const submit = event => {
  if (event.isComposing || event.keyCode == 229) return
  event.preventDefault()
  search(term.value)
}
const openList = item => {
  close()
  void router.push({ path: '/songList/detail', query: { id: item.id, source: item.source, picUrl: item.img, fromName: route.name } }).catch(() => {})
}
const play = async index => {
  const song = tracks.value[index]
  if (!song || !assertApiSupport(song.source)) return
  close()
  const songs = await getListMusics(defaultList.id)
  await addListMusics(defaultList.id, [song])
  const position = songs.findIndex(item => item.id == song.id)
  if (position >= 0) playList(defaultList.id, position)
}
</script>

<style module lang="less">
.trigger {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  background: transparent; border: none; color: inherit; padding: 10px;
  border-radius: 10px; font-size: 14px; margin-bottom: 6px; cursor: pointer;
  &:hover { background: var(--rail-hover); }
  kbd { margin-left: auto; opacity: .55; font: 11px system-ui; }
}
.panel {
  position: fixed; inset: 13vh 0 auto; margin: auto; padding: 0;
  width: min(550px, 85vw); border: var(--divider); border-radius: 20px;
  color: var(--color-font); background: var(--panel-glass); background: color-mix(in srgb, var(--panel-glass) 66%, transparent);
  backdrop-filter: blur(36px) saturate(145%); box-shadow: 0 12px 40px #0002, inset 0 1px #fff2;
  -webkit-app-region: no-drag;
  &[open] { animation: appear .18s ease-out; }
  &::backdrop { background: transparent; }
  header, .row, .chip, .all, h3 { display: flex; align-items: center; gap: 10px; }
  header { padding: 16px 20px; }
  input { flex: 1; min-width: 0; background: transparent; border: none; color: inherit; font-size: 19px; outline: none; }
  button { background: none; border: none; color: inherit; cursor: pointer; text-align: left; }
  section { max-height: 60vh; overflow-y: auto; padding: 0 14px 14px; border-top: var(--divider); }
  section:empty { display: none; }
  h3 { font-size: 12px; font-weight: 600; opacity: .7; margin: 14px 8px 7px; svg { width: 15px; height: 15px; } }
  .chip { display: inline-flex; max-width: 95%; overflow: hidden; white-space: nowrap; padding: 7px 12px; border-radius: 20px; margin: 3px; background: color-mix(in srgb, currentColor 6%, transparent); }
  .chip img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
  .row, .all { width: 100%; padding: 5px 9px; border-radius: 10px; box-sizing: border-box; }
  .row:hover, .chip:hover, .all:hover { background: var(--rail-selected); }
  .row > button:nth-child(2) { display: flex; align-items: center; justify-content: space-between; padding: 0; }
  .row > button:first-child { margin: 0; }
  .row > button:nth-child(2), .row span, b { flex: 1; min-width: 0; }
  b, small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  b { font-size: 14px; font-weight: 500; }
  small { opacity: .65; margin-top: 3px; }
  .row svg { flex: none; }
  .row > img { width: 34px; height: 34px; object-fit: cover; border-radius: 7px; }
  .all { padding: 12px; margin-top: 8px; overflow-wrap: anywhere; svg:last-child { margin-left: auto; } }
}
@media (prefers-reduced-motion: reduce) {
  .panel[open] { animation: none; }
}
@keyframes appear {
  from { opacity: 0; transform: translateY(-8px) scale(.985); }
}
</style>
