<template>
  <section :class="$style.section" :aria-busy="loading">
    <header :class="$style.header">
      <div :class="$style.title">
        <h2>{{ $t('home_recommendations') }}</h2>
        <small v-if="popular && songs.length">{{ $t('home_popular') }}</small>
      </div>
      <div :class="$style.actions">
        <button :disabled="!songs.length || starting" @click="play(0)">
          <Play fill="currentColor" />{{ $t('home_play_all') }}
        </button>
        <button :disabled="loading" @click="reload++">
          <RefreshCw />{{ $t(loading ? 'loading' : failed ? 'reui_retry' : 'home_shuffle') }}
        </button>
      </div>
    </header>
    <div v-if="songs.length" :class="$style.grid">
      <div v-for="(song, index) in songs" :key="song.source + ':' + song.id" class="track-row" :class="$style.track">
        <common-track-cover :song="song" @play="play(index)" />
        <button @click="play(index)">
          <b>{{ song.name }}</b>
          <small>{{ song.singer }}</small>
        </button>
        <common-love-btn :song="song" hover-only />
      </div>
    </div>
    <p v-if="message" role="status">{{ $t(message) }}</p>
  </section>
</template>

<script setup>
import { Play, RefreshCw } from '@lucide/vue'
import { ref, shallowRef, watch } from '@common/utils/vueTools'
import { LIST_IDS } from '@common/constants'
import { qualityList } from '@renderer/store'
import { assertApiSupport } from '@renderer/store/utils'
import { loveList, tempListMeta } from '@renderer/store/list/state'
import { getListMusics, setTempList } from '@renderer/store/list/action'
import { playMusicInfo, recentTracks } from '@renderer/store/player/state'
import { playList } from '@renderer/core/player'
import { loadArtist } from '@renderer/utils/artist'
import { mergeChartTracks } from '@renderer/store/search/aggregate'
import { artistSeeds, loadSongs, pickBatch } from '@renderer/utils/homeRecommendations'

const props = defineProps({ getCharts: { type: Function, required: true } })
const songs = shallowRef([])
const reload = ref(0)
const popular = ref(false)
const loading = ref(false)
const failed = ref(false)
const starting = ref(false)
const message = ref('')
const cache = new Map()
const previous = new Map()

const unwrap = entry => entry.musicInfo?.metadata?.musicInfo ?? entry.musicInfo

watch([qualityList, reload], async([supported], old, cleanup) => {
  const controller = new AbortController()
  const { signal } = controller
  cleanup(() => { controller.abort() })
  if (old[0] != supported) {
    cache.clear()
    songs.value = []
    previous.clear()
  }
  loading.value = true
  message.value = ''
  failed.value = false
  try {
    const charts = props.getCharts().catch(() => [])
    const favorites = await getListMusics(loveList.id).catch(() => [])
    if (signal.aborted) return
    const seeds = Object.keys(supported).length ? artistSeeds(recentTracks.map(unwrap).filter(Boolean), favorites) : []
    const artists = await loadSongs(seeds, async seed => {
      if (cache.has(seed.id)) return cache.get(seed.id)
      const { list } = await loadArtist(seed.name, seed.source, supported, signal)
      if (!signal.aborted && list.length) cache.set(seed.id, list)
      return list
    }, signal)
    const boards = await charts
    if (signal.aborted) return
    const hits = mergeChartTracks(boards.map(list => list.filter(track => assertApiSupport(track.source))))
    if (!hits.length && !artists.some(artist => artist.list.length)) throw new Error('No recommendation sources')
    const next = pickBatch({
      artists,
      charts: hits,
      exclude: [...favorites, ...recentTracks.map(unwrap), unwrap(playMusicInfo)].filter(Boolean),
      current: songs.value,
      previous: [...previous.values()],
      supported: assertApiSupport,
      unique: tracks => mergeChartTracks([tracks]),
    })
    if (!next.length) {
      message.value = 'home_no_new'
      failed.value = !songs.value.length
      return
    }
    for (const song of songs.value) previous.set(song.source + ':' + song.id, song)
    songs.value = next
    popular.value = !artists.some(artist => artist.list.some(track => next.includes(track)))
  } catch {
    if (signal.aborted) return
    failed.value = true
    message.value = 'list__load_failed'
  } finally {
    if (!signal.aborted) loading.value = false
  }
}, { immediate: true })

const play = async index => {
  const list = songs.value
  if (starting.value || !list[index] || !assertApiSupport(list[index].source)) return
  starting.value = true
  try {
    const id = 'home_recommendations_' + crypto.randomUUID()
    await setTempList(id, [...list])
    if (tempListMeta.id != id) return
    playList(LIST_IDS.TEMP, index)
  } catch {
    message.value = 'list__load_failed'
  } finally {
    starting.value = false
  }
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

@import './exploreShared.less';

.section {
  container-type: inline-size;
  margin-top: 24px;
  p { color: var(--color-font-label); margin-top: 12px; }
}
.header {
  .home-heading();
  flex-wrap: wrap;
  gap: 8px;
  &:first-child { margin-top: 0; }
}
.title { display: flex; align-items: center; gap: 10px; }
.actions {
  .home-actions();
  button { align-items: center; gap: 5px; font-size: 13px; }
  button:disabled { opacity: .45; cursor: default; }
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: min(2vw, 32px);
  @container (width < 720px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @container (width < 480px) { grid-template-columns: minmax(0, 1fr); }
}
.track { .home-track(); }
</style>
