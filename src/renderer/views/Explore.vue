<template>
  <main class="scroll player-scroll" :class="[$style.explore, { [$style.recentPage]: recent }]">
    <div v-if="recent || library" :class="$style.heading">
      <h1>{{ $t(recent ? 'reui_recent' : 'moss_library') }}</h1>
    </div>
    <div v-if="library" :class="$style.collections">
      <router-link v-for="list in collections" :key="list.id" :to="{ path: '/list', query: { id: list.id } }">
        <Heart v-if="list.id == loveList.id" /><ListMusic v-else />
        <span>{{ list.name }}</span>
      </router-link>
    </div>
    <template v-else-if="!recent">
      <div :class="$style.heading">
        <router-link to="/songList/list">{{ $t('reui_picks') }}<ChevronRight /></router-link>
        <div v-if="picks.length > 5" :class="$style.arrows">
          <button :aria-label="$t('player__prev')" @click="shift(-5)"><ChevronLeft /></button>
          <button :aria-label="$t('player__next')" @click="shift(5)"><ChevronRight /></button>
        </div>
      </div>
      <div v-if="picks.length" :class="$style.shelf">
        <div v-for="item in visible" :key="item.id">
          <div class="cover-art">
            <router-link :to="openList(item)"><img :src="item.img" :alt="item.name" @error="fallback"></router-link>
            <common-playlist-play :item="item" />
          </div>
          <router-link :to="openList(item)"><b>{{ item.name }}</b><small>{{ item.author }}</small></router-link>
        </div>
      </div>
      <button v-else :disabled="loading" @click="load">{{ $t(loading ? 'loading' : 'reui_retry') }}</button>
      <div :class="$style.charts">
        <section v-for="board in charts" :key="board.id">
          <div :class="$style.heading">
            <router-link :to="{ path: '/leaderboard', query: { boardId: board.id } }">{{ board.name }}<ChevronRight /></router-link>
          </div>
          <div v-for="entry in board.entries" :key="entry.musicInfo.id" class="track-row" :class="$style.chartTrack">
            <common-track-cover :song="entry.musicInfo" @play="replay(entry)" />
            <button @click="replay(entry)">
              <b>{{ entry.musicInfo.name }}</b>
              <small>{{ entry.musicInfo.singer }}</small>
            </button>
            <common-love-btn :song="entry.musicInfo" hover-only />
          </div>
          <button v-if="!board.entries.length" :disabled="board.loading" @click="loadChart(board, true)">
            {{ $t(board.loading ? 'loading' : 'reui_retry') }}
          </button>
        </section>
      </div>
      <div :class="$style.heading">
        <router-link to="/artist">{{ $t('artist_popular') }}<ChevronRight /></router-link>
      </div>
      <ArtistDirectory compact />
    </template>
    <template v-if="library || recent">
      <div v-if="!recent" :class="$style.heading">
        <router-link to="/explore?recent=1">{{ $t('reui_recent') }}<ChevronRight /></router-link>
      </div>
      <div :class="[$style.recentWrap, { [$style.libraryRecent]: library && !recent }]">
        <material-online-list
          :list="recentList"
          :page="1"
          :limit="recentList.length || 1"
          :total="recentList.length"
          :source-tag="appSetting['list.isShowSource']"
          :no-item="recentList.length ? '' : $t('no_item')"
          custom-play
          @play-list="playRecent"
        />
      </div>
    </template>
  </main>
</template>

<script setup>
import { Heart, ListMusic, ChevronLeft, ChevronRight } from '@lucide/vue'
import { LIST_IDS } from '@common/constants'
import { getMergedBoards, getListDetail } from '@renderer/store/leaderboard/action'
import { computed, markRaw, ref, watch } from '@common/utils/vueTools'
import { defaultList, loveList, userLists } from '@renderer/store/list/state'
import { appSetting } from '@renderer/store/setting'
import { useI18n } from '@root/lang'
import { useRoute } from '@common/utils/vueRouter'
import { playMusicInfo, recentTracks } from '@renderer/store/player/state'
import { addTempPlayList } from '@renderer/store/player/action'
import { playNext, togglePlay } from '@renderer/core/player'
import sdk from '@renderer/utils/musicSdk'
import ArtistDirectory from './ArtistDirectory.vue'
import lake from '../assets/reui-lake.jpg'

const t = useI18n()
const route = useRoute()
const library = computed(() => route.query.library == '1')
const collections = computed(() => [
  { id: loveList.id, name: t(loveList.name) },
  { id: defaultList.id, name: t(defaultList.name) },
  ...userLists,
])
const recent = computed(() => route.query.recent == '1')
const song = entry => entry.musicInfo.metadata?.musicInfo ?? entry.musicInfo
const tracks = computed(() => {
  const list = recentTracks.length ? recentTracks : playMusicInfo.musicInfo ? [playMusicInfo] : []
  const seen = new Set()
  const unique = []
  for (const entry of list) {
    const info = song(entry)
    if (!info || seen.has(info.id)) continue
    seen.add(info.id)
    unique.push(entry)
  }
  return recent.value ? unique : unique.slice(0, 6)
})
const recentList = computed(() => tracks.value.map(song))
const playRecent = index => {
  const entry = tracks.value[index]
  if (entry) replay(entry)
}
const fallback = event => {
  if (event.target.getAttribute('src') != lake) event.target.src = lake
}
const replay = entry => {
  if (entry.musicInfo.id == playMusicInfo.musicInfo?.id) {
    togglePlay()
    return
  }
  const active = !!playMusicInfo.musicInfo
  addTempPlayList([{ ...entry, isTop: true }])
  if (active) void playNext()
}

const openList = item => ({
  path: '/songList/detail',
  query: { id: item.id, source: item.source, picUrl: item.img, fromName: 'Explore' },
})
const charts = ref([])
const loadChart = async(board, refresh = false) => {
  board.loading = true
  try {
    const { list } = await getListDetail(board.id, 1, refresh)
    board.entries = list.slice(0, 4).map(musicInfo => ({ musicInfo: markRaw(musicInfo), listId: LIST_IDS.PLAY_LATER }))
  } catch {
    board.entries = []
  } finally {
    board.loading = false
  }
}
watch(() => route.name == 'Explore' && !library.value && !recent.value, async home => {
  if (!home || charts.value.length) return
  const list = await getMergedBoards()
  charts.value = list.slice(0, 3).map(({ id, name }) => ({ id, name, entries: [], loading: true }))
  for (const board of charts.value) void loadChart(board)
}, { immediate: true })

const picks = ref([])
const loading = ref(false)
const offset = ref(0)
const visible = computed(() => picks.value.slice(offset.value, offset.value + 5))
const shift = amount => {
  const size = Math.ceil(picks.value.length / 5) * 5
  offset.value = (offset.value + amount + size) % size
}
const load = async() => {
  loading.value = true
  try {
    const data = await sdk.kw.songList.getList('hot', '', 1)
    picks.value = data.list.filter(item => item.img && item.id).slice(0, 20)
  } catch {
    picks.value = []
  } finally {
    loading.value = false
  }
}
void load()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.explore {
  overflow-y: auto;
  padding: 0 clamp(10px, 2vw, 38px);
  box-sizing: border-box;
  font-size: 14px;
  :where(a, button) { border: none; padding: 0; background: none; color: inherit; cursor: pointer; text-decoration: none; }
  small { opacity: .68; font-size: 12px; }
  b, small { display: block; .mixin-ellipsis-1(); line-height: 1.55; }
  b { font-weight: 500; }
  :where(button:hover) { color: var(--moss-action); }
}
.heading {
  display: flex; align-items: center; justify-content: space-between; margin: 24px 0 14px;
  &:first-child { margin-top: 6px; }
  h1 { font-size: 30px; font-weight: 700; }
  a { display: flex; align-items: center; gap: 4px; font-size: 20px; font-weight: 600; }
  svg { width: 19px; height: 19px; }
}
.arrows {
  display: flex; gap: 8px;
  button { display: flex; padding: 4px; opacity: .72; }
}
.shelf {
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1.25vw;
  :global(.cover-art) { position: relative; border-radius: @radius-border; overflow: hidden; margin-bottom: 7px; }
  img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; transition: filter .18s ease; }
  :global(.cover-art:hover) img { filter: brightness(.75); }
}
.collections {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px;
  a { display: flex; align-items: center; gap: 12px; padding: 18px; background: var(--glass-surface); border-radius: @radius-border; }
  a:hover { background: var(--color-primary-alpha-900); }
  span { .mixin-ellipsis-1(); }
  svg { flex: none; }
}
.charts {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2vw; margin-top: 24px;
  .heading { margin: 0 0 8px; }
}
.chartTrack {
  display: flex; align-items: center; gap: 4px; border-radius: @form-radius; padding: 5px 4px;
  &:hover { background: var(--rail-hover); }
  > button:first-child { width: 38px; height: 38px; flex: none; }
  > button:nth-child(2) { min-width: 0; flex: 1; text-align: left; }
}
.recentPage {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.recentWrap {
  flex: 1;
  min-height: 240px;
}
.libraryRecent {
  flex: none;
  height: 400px;
}
</style>
