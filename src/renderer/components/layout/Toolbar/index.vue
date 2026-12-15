<template>
  <aside :class="[$style.rail, { [$style.collapsed]: collapsed }]">
    <div :class="$style.top">
      <router-link v-if="!collapsed" to="/explore" :class="$style.brand">
        <img :src="brandNote" alt="" draggable="false">
        <img :src="themeId == 'paper' ? wordmarkLight : wordmarkDark" alt="YM MUSIC" draggable="false">
      </router-link>
      <button :aria-expanded="!collapsed" :aria-label="toggleLabel" :title="toggleLabel" @click="toggleRail">
        <PanelLeftOpen v-if="collapsed" /><PanelLeftClose v-else />
      </button>
    </div>
    <SearchInput :collapsed="collapsed" />
    <nav class="scroll">
      <router-link to="/explore" :class="{ [$style.active]: home && !recent && !library }" :title="$t('reui_home')"><House /><span>{{ $t('reui_home') }}</span></router-link>
      <router-link to="/songList/list" :class="{ [$style.active]: route.meta.name == 'SongList' }" :title="$t('reui_discover')"><Compass /><span>{{ $t('reui_discover') }}</span></router-link>
      <router-link to="/leaderboard" :class="{ [$style.active]: route.name == 'Leaderboard' }" :title="$t('leaderboard')"><ChartNoAxesColumn /><span>{{ $t('leaderboard') }}</span></router-link>
      <router-link to="/artist" :class="{ [$style.active]: route.name == 'Artist' }" :title="$t('artist_nav')" :aria-label="$t('artist_nav')"><Mic2 /><span>{{ $t('artist_nav') }}</span></router-link>
      <small>{{ $t('reui_collection') }}</small>
      <router-link to="/explore?library=1" :class="{ [$style.active]: library }" :title="$t('moss_library')"><Library /><span>{{ $t('moss_library') }}</span></router-link>
      <router-link :to="listLink(loveList)" :class="{ [$style.active]: listId == loveList.id }" :title="$t(loveList.name)"><Heart /><span>{{ $t(loveList.name) }}</span></router-link>
      <router-link to="/explore?recent=1" :class="{ [$style.active]: recent }" :title="$t('reui_recent')"><Clock3 /><span>{{ $t('reui_recent') }}</span></router-link>
      <router-link v-if="appSetting['download.enable']" to="/download" :class="{ [$style.active]: route.name == 'Download' }" :title="$t('download')"><Download /><span>{{ $t('download') }}</span></router-link>
      <small>{{ $t('reui_lists') }}</small>
      <router-link :to="listLink(defaultList)" :class="{ [$style.active]: listId == defaultList.id }" :title="$t(defaultList.name)"><ListMusic /><span>{{ $t(defaultList.name) }}</span></router-link>
      <router-link v-for="list in userLists" :key="list.id" :title="list.name" :to="listLink(list)" :class="{ [$style.active]: listId == list.id }">
        <ListMusic /><span>{{ list.name }}</span>
      </router-link>
    </nav>
    <footer>
      <router-link to="/setting" :class="{ [$style.active]: route.name == 'Setting' }" :title="$t('setting')"><Settings /><span>{{ $t('setting') }}</span></router-link>
      <button :aria-label="$t('setting__basic_theme')" @click="switchTheme"><Sun v-if="themeId == 'moss'" /><Moon v-else /></button>
    </footer>
  </aside>
</template>

<script setup>
import { PanelLeftClose, PanelLeftOpen, House, Compass, ChartNoAxesColumn, Mic2, Library, Heart, Clock3, ListMusic, Download, Settings, Sun, Moon } from '@lucide/vue'
import { computed, ref } from '@common/utils/vueTools'
import { useRoute } from '@common/utils/vueRouter'
import { defaultList, loveList, userLists } from '@renderer/store/list/state'
import { themeId } from '@renderer/store'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { applyTheme } from '@renderer/store/utils'
import brandNote from '@renderer/assets/images/ym-music/note.png'
import wordmarkDark from '@renderer/assets/images/ym-music/word-dark.svg'
import wordmarkLight from '@renderer/assets/images/ym-music/word-light.svg'
import SearchInput from './SearchInput.vue'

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
  width: clamp(164px, 18%, 248px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 16px 12px 10px;
  background: var(--rail-background, transparent);
  border-right: var(--divider);
  padding-bottom: 14px;
  transition: width .2s ease;
  z-index: 4;
  -webkit-app-region: drag;
  nav, footer, a, button { -webkit-app-region: no-drag; }
  nav { overflow-y: auto; flex: 1; min-height: 0; }
  nav small { display: block; font-size: 12px; color: color-mix(in srgb, var(--color-font) 60%, transparent); margin: 12px 8px 6px; padding-top: 12px; border-top: var(--divider); }
  a, footer button, .top button {
    display: flex; gap: 10px; align-items: center; padding: 10px;
    font-size: 14px; color: inherit; background: transparent; border: none;
    text-decoration: none; cursor: pointer; border-radius: @form-radius;
    svg { width: 18px; height: 18px; stroke-width: 1.8; flex: none; }
    span { .mixin-ellipsis-1(); }
    &:hover { background: var(--rail-hover, var(--color-primary-alpha-900)); }
    &.active { background: var(--rail-selected, var(--color-primary-alpha-900)); font-weight: 600; svg { color: var(--moss-action); } }
  }
  .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .top button { padding: 7px; opacity: .75; }
  .top button:hover { opacity: 1; }
  &:focus-within { transition: none; }
  a.brand {
    min-width: 0;
    padding: 0;
    margin-right: 6px;
    width: 138px;
    gap: 3%;
    img { width: 26%; height: auto; }
    img + img { width: 71%; }
  }
  footer { display: flex; align-items: center; border-top: var(--divider); padding-top: 9px; a { flex: 1; } }
}
.rail.collapsed {
  width: 68px;
  .top { justify-content: center; }
  a, footer button { justify-content: center; width: 100%; box-sizing: border-box; }
  a span { display: none; }
  nav small { margin: 10px 4px; padding: 0; font-size: 0; }
  footer { flex-direction: column; }
}
</style>
