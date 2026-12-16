<template>
  <aside :class="[$style.rail, { [$style.collapsed]: collapsed }]">
    <div :class="$style.top">
      <router-link to="/explore" :class="$style.brand" aria-label="YM Music">
        <div ref="note" data-playback-logo :class="[$style.note, { [$style.playing]: fallback }]" :style="{ '--note-mask': `url('${brandNote}')` }">
          <img :src="brandNote" alt="" draggable="false">
        </div>
        <img v-if="!collapsed" :src="themeId == 'paper' ? wordmarkLight : wordmarkDark" alt="" draggable="false">
      </router-link>
    </div>
    <button :class="$style.toggle" :aria-expanded="!collapsed" :aria-label="toggleLabel" :title="toggleLabel" @click="toggleRail">
      <ChevronRight v-if="collapsed" /><ChevronLeft v-else />
    </button>
    <SearchInput :collapsed="collapsed" />
    <nav class="scroll">
      <router-link to="/explore" :class="{ [$style.active]: home && !recent && !library }" :title="$t('reui_home')"><House /><span>{{ $t('reui_home') }}</span></router-link>
      <router-link to="/songList/list" :class="{ [$style.active]: route.meta.name == 'SongList' }" :title="$t('reui_discover')"><Compass /><span>{{ $t('reui_discover') }}</span></router-link>
      <router-link to="/leaderboard" :class="{ [$style.active]: route.name == 'Leaderboard' }" :title="$t('leaderboard')"><ChartNoAxesColumn /><span>{{ $t('leaderboard') }}</span></router-link>
      <router-link to="/artist" :class="{ [$style.active]: route.name == 'Artist' }" :title="$t('artist_nav')" :aria-label="$t('artist_nav')"><Mic2 /><span>{{ $t('artist_nav') }}</span></router-link>
      <small>{{ $t('reui_collection') }}</small>
      <router-link to="/explore?library=1" :class="{ [$style.active]: library }" :title="$t('moss_library')"><Library /><span>{{ $t('moss_library') }}</span></router-link>
      <router-link :to="listLink(loveList)" :class="{ [$style.active]: listId == loveList.id }" :title="$t(loveList.name)" @contextmenu.prevent="playlists?.openMenu($event, -1)"><Heart /><span>{{ $t(loveList.name) }}</span></router-link>
      <router-link to="/explore?recent=1" :class="{ [$style.active]: recent }" :title="$t('reui_recent')"><Clock3 /><span>{{ $t('reui_recent') }}</span></router-link>
      <MyList ref="playlists" :collapsed="collapsed" :list-id="listId" @expand="toggleRail" />
    </nav>
    <footer>
      <router-link to="/setting" :class="{ [$style.active]: route.name == 'Setting' }" :title="$t('setting')"><Settings /><span>{{ $t('setting') }}</span></router-link>
      <button :aria-label="$t('setting__basic_theme')" @click="switchTheme"><Sun v-if="themeId == 'moss'" /><Moon v-else /></button>
    </footer>
  </aside>
</template>

<script setup>
import { ChevronLeft, ChevronRight, House, Compass, ChartNoAxesColumn, Mic2, Library, Heart, Clock3, Settings, Sun, Moon } from '@lucide/vue'
import { computed, ref } from '@common/utils/vueTools'
import { useRoute } from '@common/utils/vueRouter'
import { loveList } from '@renderer/store/list/state'
import { themeId } from '@renderer/store'
import { updateSetting } from '@renderer/store/setting'
import { applyTheme } from '@renderer/store/utils'
import brandNote from '@renderer/assets/images/ym-music/note.png'
import wordmarkDark from '@renderer/assets/images/ym-music/word-dark.svg'
import wordmarkLight from '@renderer/assets/images/ym-music/word-light.svg'
import MyList from '@renderer/views/List/MyList/index.vue'
import SearchInput from './SearchInput.vue'
import useLogoBeat from './useLogoBeat'

const { note, fallback } = useLogoBeat()
const playlists = ref(null)
const route = useRoute()
const collapsed = ref(localStorage.getItem('reui.sidebarCollapsed') == '1')
const toggleLabel = computed(() => window.i18n.t(collapsed.value ? 'reui_expand' : 'reui_collapse'))
const toggleRail = () => {
  collapsed.value = !collapsed.value
  localStorage.setItem('reui.sidebarCollapsed', collapsed.value ? '1' : '0')
}
const home = computed(() => route.name == 'Explore')
const library = computed(() => home.value && route.query.library == '1')
const recent = computed(() => home.value && route.query.recent == '1')
const listId = computed(() => route.name == 'List' ? route.query.id : null)
const listLink = list => ({ path: '/list', query: { id: list.id } })
const switchTheme = () => {
  const id = themeId.value == 'moss' ? 'paper' : 'moss'
  themeId.value = id
  applyTheme(id, 'paper', 'moss', '')
  updateSetting({ 'theme.id': id })
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.rail {
  position: relative;
  width: clamp(164px, 18%, 248px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 28px 12px 10px;
  background: var(--rail-background, transparent);
  border-right: var(--divider);
  padding-bottom: 14px;
  transition: width .2s ease;
  z-index: 4;
  -webkit-app-region: drag;
  nav, footer, a, button { -webkit-app-region: no-drag; }
  nav { overflow-y: auto; flex: 1; min-height: 0; }
  nav small { display: block; font-size: 12px; color: color-mix(in srgb, var(--color-font) 60%, transparent); margin: 12px 8px 6px; padding-top: 12px; border-top: var(--divider); }
  a, footer button {
    display: flex; gap: 10px; align-items: center; padding: 10px;
    font-size: 14px; color: inherit; background: transparent; border: none;
    text-decoration: none; cursor: pointer; border-radius: @form-radius;
    svg { width: 18px; height: 18px; stroke-width: 1.8; flex: none; }
    span { .mixin-ellipsis-1(); }
    &:hover { background: var(--rail-hover, var(--color-primary-alpha-900)); }
    &.active { background: var(--rail-selected, var(--color-primary-alpha-900)); font-weight: 600; svg { color: var(--moss-action); } }
  }
  .top { display: flex; justify-content: center; margin-bottom: 28px; }
  .toggle {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(50%, -50%);
    display: grid;
    place-items: center;
    width: 20px;
    height: 42px;
    padding: 0;
    border: var(--divider);
    border-radius: 12px;
    background: var(--color-main-background);
    color: inherit;
    box-shadow: 0 1px 4px #0001;
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transition: opacity .15s ease;
    svg { width: 14px; height: 14px; }
    &:hover { color: var(--moss-action); }
  }
  &:hover .toggle, .toggle:focus-visible {
    opacity: 1;
    pointer-events: auto;
  }
  &:focus-within { transition: none; }
  a.brand {
    flex-direction: column;
    padding: 0;
    width: 52px;
    gap: 9px;
    > img { width: 104px; max-width: none; height: auto; -webkit-app-region: no-drag; }
    &:hover { background: transparent; }
  }
  footer { display: flex; align-items: center; border-top: var(--divider); padding-top: 9px; a { flex: 1; } }
}
.rail.collapsed {
  width: 68px;
  a.brand { width: 42px; }
  a, footer button { justify-content: center; width: 100%; box-sizing: border-box; }
  a span { display: none; }
  nav small { margin: 10px 4px; padding: 0; font-size: 0; }
  footer { flex-direction: column; }
}
.note {
  position: relative;
  width: 100%;
  img { display: block; width: 100%; }
}
@media (prefers-reduced-motion: no-preference) {
  .note {
    transition: transform .32s ease-out, filter .32s ease-out;
    &[data-beat] {
      transition-duration: 90ms;
      transform: scale(1.035);
      filter: brightness(1.09);
    }
    &[data-beat="strong"] { transform: scale(1.075); }
  }
  .playing { animation: note-breathe 1.25s ease-in-out infinite; }
  .note[data-sheen]::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    -webkit-mask: var(--note-mask) center / contain no-repeat;
    background: linear-gradient(48deg, transparent 37%, #96ffda88 47%, #ffffffe6 50%, transparent 60%) 0 100% / 250% 250%;
    opacity: 0;
    animation: note-sheen .56s ease-in-out;
  }
}
@keyframes note-breathe {
  0%, 100% { transform: scale(1); }
  42% { transform: scale(1.035); }
}
@keyframes note-sheen {
  0% { background-position: 0 100%; opacity: 0; }
  45% { opacity: 1; }
  100% { background-position: 100% 0; opacity: 0; }
}
</style>
