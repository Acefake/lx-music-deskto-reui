<template>
  <section ref="directory" :class="compact ? $style.compact : [$style.directory, 'scroll player-scroll']" @scroll.passive="onScroll">
    <template v-if="!compact">
      <h1>{{ $t('artist_nav') }}</h1>
      <div :class="$style.filters">
        <div v-for="group in groups" :key="group.key" role="group" :aria-label="$t('artist_' + group.key)">
          <span>{{ $t('artist_' + group.key) }}</span>
          <div>
            <button
              v-for="[value, label] in group.items" :key="value" type="button"
              :aria-pressed="filters[group.key] == value" @click="select(group.key, value)"
            >{{ label.length == 1 ? label : $t('artist_' + label) }}</button>
          </div>
        </div>
      </div>
    </template>
    <div v-if="artists.length" :class="$style.grid">
      <router-link
        v-for="artist in artists" :key="artist.key" :title="artist.name"
        :to="{ name: 'Artist', query: { name: artist.name, source: artist.source, id: artist.id } }"
      >
        <div :class="$style.avatar">
          <img v-if="artist.image" :src="artist.image" alt="" loading="lazy" @error="artist.image = null">
          <Mic2 v-else :size="32" />
        </div>
        <span>{{ artist.name }}</span>
      </router-link>
    </div>
    <div v-if="!compact || loading || failed" :class="artists.length ? $style.footer : $style.status" aria-live="polite">
      <ListLoading v-if="loading" />
      <button v-else-if="failed" @click="load"><RotateCw :size="16" />{{ $t('reui_retry') }}</button>
      <button v-else-if="more" @click="load">{{ $t('artist_more') }}<ChevronDown :size="16" /></button>
      <span v-else>{{ $t(artists.length ? 'artist_end' : 'artist_empty') }}</span>
    </div>
  </section>
</template>

<script setup>
import { ChevronDown, Mic2, RotateCw } from '@lucide/vue'
import { ref, reactive } from '@common/utils/vueTools'
import { createArtistPager } from '@renderer/utils/artist'
import ListLoading from '@renderer/components/material/ListLoading.vue'

const props = defineProps({ compact: Boolean })
const letters = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', letter => [letter.charCodeAt(0), letter])
const groups = [
  { key: 'area', items: [[-1, 'all'], [7, 'chinese'], [96, 'western'], [8, 'japanese'], [16, 'korean'], [0, 'other']] },
  { key: 'type', items: [[-1, 'all'], [1, 'male'], [2, 'female'], [3, 'group']] },
  { key: 'initial', items: [[-1, 'all'], ...letters, [0, '#']] },
]
const filters = reactive({ area: -1, type: -1, initial: -1 })
const directory = ref(null)
const artists = ref([])
const loading = ref(false)
const failed = ref(false)
const more = ref(true)
let fetchPage = createArtistPager({ ...filters })
let generation = 0

const load = async() => {
  if (loading.value || !more.value) return
  const current = generation
  loading.value = true
  failed.value = false
  try {
    const page = await fetchPage(props.compact ? 6 : 36)
    if (current != generation) return
    artists.value.push(...page.list)
    more.value = page.more
  } catch {
    if (current == generation) failed.value = true
  } finally {
    if (current == generation) loading.value = false
  }
}
const select = (key, value) => {
  if (filters[key] == value) return
  filters[key] = value
  generation++
  fetchPage = createArtistPager({ ...filters })
  artists.value = []
  more.value = true
  loading.value = false
  directory.value.scrollTop = 0
  void load()
}
const onScroll = ({ target }) => {
  if (props.compact || failed.value || !target.clientHeight) return
  if (target.scrollHeight - target.scrollTop - target.clientHeight < 180) void load()
}
void load()
</script>

<style module lang="less">
.directory {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
  overflow-y: auto;
  padding: 12px 20px 36px;
  h1 { font-size: 26px; font-weight: 700; margin: 0 0 26px; }
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
  gap: 28px 22px;
  a {
    min-width: 0;
    text-align: center;
    color: inherit;
    text-decoration: none;
    &:hover .avatar, &:focus-visible .avatar { box-shadow: 0 0 0 3px var(--moss-action); }
  }
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 15px;
    font-weight: 600;
  }
}
.avatar {
  display: grid;
  place-items: center;
  width: 90%;
  max-width: 164px;
  aspect-ratio: 1;
  border-radius: 50%;
  margin: 0 auto 12px;
  overflow: hidden;
  background: var(--rail-hover);
  img { width: 100%; height: 100%; min-height: 0; object-fit: cover; }
}
.filters {
  margin-bottom: 26px;
  display: grid;
  gap: 8px;
  > div {
    display: flex;
    align-items: baseline;
    gap: 10px;
    > span { flex: 0 0 5em; opacity: .6; font-size: 13px; }
    > div { display: flex; flex-wrap: wrap; gap: 4px; }
  }
  button {
    min-width: 26px;
    padding: 6px 8px;
    font-size: 13px;
    border: none;
    border-radius: 16px;
    color: inherit;
    background: transparent;
    cursor: pointer;
    &:hover { background: var(--rail-hover); }
    &[aria-pressed=true] { background: var(--moss-action); color: var(--feature-action, #111); font-weight: 600; }
  }
}
.footer { margin: 28px 0 6px; min-height: 36px; }
.status { height: 50%; }
.footer, .status {
  span { opacity: .66; font-size: 13px; }
  button:hover { text-decoration: underline; }
  display: grid;
  place-items: center;
  button { display: flex; align-items: center; gap: 8px; background: none; border: none; color: inherit; cursor: pointer; }
}
.compact {
  .grid { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1.25vw; }
  .avatar { max-width: 128px; margin-bottom: 9px; }
  .grid span { font-size: 14px; }
  .status { height: 120px; }
}
</style>
