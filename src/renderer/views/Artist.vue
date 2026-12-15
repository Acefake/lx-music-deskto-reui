<template>
  <div :class="$style.page">
    <template v-if="visitedDirectory">
      <ArtistDirectory v-show="!name" />
    </template>
    <template v-if="name">
      <header :class="$style.hero">
        <button :class="$style.back" :aria-label="$t('back')" @click="back"><ArrowLeft :size="20" /></button>
        <div :class="$style.portrait">
          <img v-if="profile.image && !broken" :src="profile.image" alt="" @error="broken = true">
          <Mic2 v-else :size="40" />
        </div>
        <div :class="$style.info">
          <small>{{ $t('music_singer') }}</small>
          <h1 :title="name">{{ name }}</h1>
          <p v-if="profile.bio" :title="profile.bio">{{ profile.bio }}</p>
        </div>
        <button v-if="profile.list.length" :class="$style.play" @click="play(0)">
          <Play :size="15" fill="currentColor" />{{ $t('player__play') }} · {{ profile.list.length }}
        </button>
      </header>
      <div :class="$style.body" @scroll.capture.passive="onScroll">
        <ListLoading v-if="loading" />
        <button v-else-if="failed" :class="$style.retry" @click="reload++"><RotateCw :size="16" />{{ $t('reui_retry') }}</button>
        <material-online-list
          v-else-if="profile.list.length || profile.next" :key="name" :list="profile.list" :page="1"
          :limit="profile.list.length || 50" :total="profile.list.length" check-api-source @play-list="play"
        >
          <template #footer>
            <div :class="$style.footer" aria-live="polite">
              <ListLoading v-if="appending" />
              <button v-else-if="profile.next" :class="$style.retry" @click="loadMore">
                <RotateCw v-if="appendFailed" :size="16" /><ChevronDown v-else :size="16" />
                {{ $t(appendFailed ? 'reui_retry' : 'artist_more') }}
              </button>
              <span v-else>{{ $t('artist_end') }}</span>
            </div>
          </template>
        </material-online-list>
        <span v-else>{{ $t('no_item') }}</span>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ArrowLeft, ChevronDown, Mic2, Play, RotateCw } from '@lucide/vue'
import { computed, ref, shallowRef, watch } from '@common/utils/vueTools'
import { useRoute, useRouter } from '@common/utils/vueRouter'
import { LIST_IDS } from '@common/constants'
import { loadArtist } from '@renderer/utils/artist'
import { setTempList } from '@renderer/store/list/action'
import { playList } from '@renderer/core/player'
import { qualityList } from '@renderer/store'
import { assertApiSupport } from '@renderer/store/utils'
import ArtistDirectory from './ArtistDirectory.vue'
import ListLoading from '@renderer/components/material/ListLoading.vue'

const route = useRoute()
const router = useRouter()
const name = computed(() => String(route.query.name ?? '').trim())
const visitedDirectory = ref(false)
const profile = shallowRef({ list: [] })
const reload = ref(0)
const loading = ref(false)
const broken = ref(false)
const failed = ref(false)
const appending = ref(false)
const appendFailed = ref(false)
const loadMore = async() => {
  const current = profile.value
  if (!current.next || appending.value) return
  appending.value = true
  appendFailed.value = false
  try {
    const page = await current.next()
    if (profile.value !== current) return
    const songs = new Map(current.list.map(song => [song.id, song]))
    for (const song of page.list) {
      if (!songs.has(song.id)) songs.set(song.id, song)
    }
    profile.value = { ...current, list: [...songs.values()], next: page.next }
  } catch {
    if (profile.value !== current) return
    appendFailed.value = true
  }
  appending.value = false
}
const onScroll = ({ target }) => {
  if (appendFailed.value || !target.clientHeight || !target.classList.contains('player-scroll')) return
  if (target.scrollHeight - target.scrollTop - target.clientHeight < 180) void loadMore()
}
const back = () => {
  if (window.history.state?.back) router.back()
  else void router.replace('/explore')
}
watch([name, () => route.query.source, qualityList, () => route.query.id, reload], async([artist, source, supported, id], _, cleanup) => {
  const controller = new AbortController()
  cleanup(() => { controller.abort() })
  profile.value = { list: [] }
  appending.value = appendFailed.value = false
  failed.value = broken.value = false
  loading.value = !!artist
  if (!artist) {
    visitedDirectory.value = true
    return
  }
  try {
    const data = await loadArtist(artist, source, supported, controller.signal, id)
    if (!controller.signal.aborted) profile.value = data
  } catch {
    if (!controller.signal.aborted) failed.value = true
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}, { immediate: true })

const play = async index => {
  const songs = profile.value.list
  if (!songs[index] || !assertApiSupport(songs[index].source)) return
  await setTempList('artist_' + name.value, [...songs])
  playList(LIST_IDS.TEMP, index)
}
</script>

<style module lang="less">
.page { display: flex; flex-direction: column; }
.hero {
  display: flex;
  align-items: center;
  gap: clamp(12px, 2vw, 28px);
  padding: 16px 24px 24px 4px;
  button {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
  }
}
.back {
  width: 32px;
  height: 32px;
  background: transparent;
  color: inherit;
  border-radius: 50%;
  &:hover { background: var(--rail-hover); }
}
.portrait {
  display: grid;
  place-items: center;
  width: clamp(86px, 16vh, 144px);
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
  background: var(--rail-hover);
  img { width: 100%; height: 100%; object-fit: cover; min-height: 0; }
}
.info {
  flex: 1;
  min-width: 0;
  small, p { opacity: .67; }
  h1 {
    font-size: clamp(26px, 3vw, 42px);
    font-weight: 700;
    line-height: 1.3;
    margin: 4px 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  p {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 13px;
    line-height: 1.6;
  }
}
.play {
  border-radius: 24px;
  background: var(--moss-action);
  color: var(--feature-action, #111);
  gap: 8px;
  padding: 11px 20px;
  font-weight: 600;
  &:hover { filter: brightness(1.12); }
}
.body {
  flex: 1;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  > div:first-child:last-child { flex: 1; justify-content: center; }
}
.footer { display: flex; justify-content: center; align-items: center; min-height: 32px; font-size: 13px; }
.footer > span { opacity: .6; }
.retry { display: flex; align-items: center; gap: 8px; cursor: pointer; color: inherit; background: none; border: none; }
</style>
