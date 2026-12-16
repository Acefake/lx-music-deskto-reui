<template>
  <div :class="$style.main">
    <div :class="$style.toc">
      <div :class="$style.search">
        <Search :size="15" />
        <input
          v-model="query" :placeholder="$t('settings_find')" :aria-label="$t('settings_find')" autocomplete="off"
          @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="selectResult" @keydown.esc.stop="query = ''"
        >
        <button v-if="query" type="button" :aria-label="$t('settings_clear')" @click="query = ''"><X :size="14" /></button>
      </div>
      <div v-if="query.trim()" ref="resultsEl" class="scroll player-scroll" :class="$style.results">
        <p v-if="!results.length" role="status">{{ $t('settings_empty') }}</p>
        <button v-for="(item, i) in results" :key="item.id" type="button" :class="{[$style.active]: i === cursor}" @click="locate(item)">
          <small>{{ item.path }}</small>{{ item.label }}
        </button>
      </div>
      <ul v-else class="scroll player-scroll" :class="$style.tocList" role="tablist">
        <li v-for="h2 in tocList" :key="h2.id" :class="$style.tocListItem" role="presentation">
          <button
            type="button"
            :class="[$style.tocH2, {[$style.active]: activeTab == h2.id }]"
            role="tab" :aria-selected="activeTab == h2.id"
            :aria-label="h2.title" ignore-tip @click="toggleTab(h2.id)"
          >
            <component :is="icons[h2.id]" :size="17" />
            {{ h2.title }}
          </button>

        </li>
      </ul>
    </div>
    <div ref="dom_content_ref" class="scroll player-scroll" :class="[$style.setting, { [$style.paper]: themeId == 'paper' }]">
      <h1>{{ $t('tab_' + activeTab) }}</h1>
      <dl v-for="section in sections" :key="section" :data-section="section">
        <dt v-if="unavailable === section" role="status">{{ $t(section === 'SettingDesktopLyric' && !appSetting['desktopLyric.enable'] ? 'settings_enable_lyrics' : 'settings_unavailable') }}</dt>
        <component :is="section" />
      </dl>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick, watch } from '@common/utils/vueTools'
import { SlidersHorizontal, CirclePlay, Captions, Library, Keyboard, Database, Info, Search, X } from '@lucide/vue'
import { themeId } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'
import { settingsIndex } from './settingsIndex'
import { useI18n } from '@renderer/plugins/i18n'
import { useRoute } from '@common/utils/vueRouter'

import SettingBasic from './components/SettingBasic.vue'
import SettingPlay from './components/SettingPlay.vue'
import SettingPlayDetail from './components/SettingPlayDetail.vue'
import SettingDesktopLyric from './components/SettingDesktopLyric.vue'
import SettingSearch from './components/SettingSearch.vue'
import SettingList from './components/SettingList.vue'
import SettingSync from './components/SettingSync/index.vue'
import SettingOpenAPI from './components/SettingOpenAPI.vue'
import SettingHotKey from './components/SettingHotKey.vue'
import SettingNetwork from './components/SettingNetwork.vue'
import SettingSource from './components/SettingSource.vue'
import SettingDislike from './components/SettingDislike.vue'
import SettingBackup from './components/SettingBackup.vue'
import SettingOther from './components/SettingOther.vue'
import SettingUpdate from './components/SettingUpdate.vue'
import SettingAbout from './components/SettingAbout.vue'

export default {
  name: 'Setting',
  components: {
    Search,
    X,
    SettingBasic,
    SettingPlay,
    SettingPlayDetail,
    SettingDesktopLyric,
    SettingSearch,
    SettingList,
    SettingSync,
    SettingOpenAPI,
    SettingHotKey,
    SettingNetwork,
    SettingSource,
    SettingDislike,
    SettingBackup,
    SettingOther,
    SettingUpdate,
    SettingAbout,
  },
  setup() {
    const t = useI18n()
    const route = useRoute()

    const dom_content_ref = ref(null)

    const groups = {
      SettingBasic: ['SettingBasic'],
      SettingPlay: ['SettingSource', 'SettingPlay'],
      SettingLyrics: ['SettingPlayDetail', 'SettingDesktopLyric'],
      SettingLibrary: ['SettingSearch', 'SettingList', 'SettingDislike'],
      SettingHotKey: ['SettingHotKey'],
      SettingData: ['SettingBackup', 'SettingSync', 'SettingOther', 'SettingNetwork', 'SettingOpenAPI'],
      SettingAbout: ['SettingUpdate', 'SettingAbout'],
    }
    const tocList = computed(() => Object.keys(groups).map(id => ({ id, title: t('tab_' + id) })))
    const activeTab = ref('SettingBasic')
    const sections = computed(() => groups[activeTab.value])
    const query = ref('')
    const cursor = ref(0)
    const resultsEl = ref(null)
    const unavailable = ref('')
    watch(() => appSetting['desktopLyric.enable'], () => {
      if (unavailable.value == 'SettingDesktopLyric') unavailable.value = ''
    })
    const results = computed(() => {
      const term = query.value.trim().toLowerCase()
      if (!term) return []
      return tocList.value.flatMap(tab => groups[tab.id].flatMap(section => {
        const entries = settingsIndex[section]
        const group = t(entries[0][1])
        return entries.flatMap(([id, key, aliases = '']) => {
          const label = t(key).replace(/\s*[(（]\{num\}[)）]/, '')
          if (!(`${label} ${aliases}`).toLowerCase().includes(term)) return []
          const path = group === label ? tab.title : tab.title + ' / ' + group
          return [{ id, label, path, tab: tab.id, section }]
        })
      }))
    })
    watch(query, () => {
      cursor.value = 0
      if (resultsEl.value) resultsEl.value.scrollTop = 0
    })
    const move = step => {
      const count = results.value.length
      if (!count) return
      cursor.value = (cursor.value + step + count) % count
      resultsEl.value.children[cursor.value]?.scrollIntoView({ block: 'nearest' })
    }
    const locate = async({ tab, section, id }) => {
      query.value = ''
      activeTab.value = tab
      unavailable.value = ''
      await nextTick()
      const group = dom_content_ref.value?.querySelector('[data-section="' + section + '"]')
      if (!group) return
      const target = group.querySelector('#' + id)
      const details = target?.closest('details')
      if (details) details.open = true
      let row = target?.closest('.gap-top, dd, dt') ?? target
      if (row?.tagName == 'DT') row = row.nextElementSibling
      if (target?.tagName == 'BUTTON') row = target
      if (!target || !row?.getClientRects().length) {
        unavailable.value = section
        await nextTick()
        row = group.firstElementChild
      }
      row.scrollIntoView({ block: 'center' })
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        row.animate([{ backgroundColor: 'color-mix(in srgb, var(--moss-action) 13%, transparent)' }, {}], 1600)
      }
    }
    const selectResult = event => {
      if (!event.isComposing && results.value[cursor.value]) void locate(results.value[cursor.value])
    }
    const toggleTab = id => {
      unavailable.value = ''
      query.value = ''
      activeTab.value = id
      void nextTick(() => {
        dom_content_ref.value?.scrollTo({
          top: 0,
          behavior: 'smooth',
        })
      })
    }
    watch(() => route.query.name, name => {
      const target = name == 'SettingOdc' ? 'SettingSearch' : name
      const tab = Object.keys(groups).find(id => id == target || groups[id].includes(target)) ?? 'SettingBasic'
      if (groups[tab].includes(target)) void locate({ tab, section: target, id: settingsIndex[target][0][0] })
      else toggleTab(tab)
    }, { immediate: true })

    return {
      sections,
      appSetting,
      themeId,
      query,
      cursor,
      resultsEl,
      results,
      move,
      locate,
      unavailable,
      selectResult,
      icons: {
        SettingBasic: SlidersHorizontal,
        SettingPlay: CirclePlay,
        SettingLyrics: Captions,
        SettingLibrary: Library,
        SettingHotKey: Keyboard,
        SettingData: Database,
        SettingAbout: Info,
      },
      tocList,
      activeTab,
      dom_content_ref,
      toggleTab,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.main {
  --settings-panel-radius: 12px;
  --settings-control-radius: 8px;
  --setting-hover: color-mix(in srgb, var(--color-font) 7%, transparent);
  display: flex;
  height: 100%;
}
.toc {
  display: flex;
  flex-direction: column;
  flex: 0 0 clamp(145px, 21%, 204px);
  min-width: 0;
  padding: 10px 12px 90px;
  border-right: var(--divider);
}
.search {
  display: flex;
  align-items: center;
  flex: none;
  gap: 7px;
  margin: 0 0 14px;
  padding: 0 10px;
  height: 36px;
  border-radius: var(--settings-control-radius);
  background: var(--setting-hover);
  color: var(--color-font-label);
  &:focus-within { box-shadow: inset 0 0 0 1px var(--moss-action); }
  input {
    flex: 1;
    width: 0;
    min-width: 0;
    background: none;
    color: var(--color-font);
    font-size: 13px;
    border: 0;
    outline: 0;
  }
  button { display: flex; border: none; padding: 0; color: inherit; cursor: pointer; background: none; }
}
.tocList, .results { overflow-y: auto; }
.results {
  font-size: 13px;
  p { color: var(--color-font-label); padding: 10px; }
  button {
    display: block;
    text-align: left;
    border: none;
    color: inherit;
    font-size: inherit;
    border-radius: var(--settings-control-radius);
    padding: 10px;
    line-height: 1.45;
    width: 100%;
    background: none;
    overflow-wrap: anywhere;
    cursor: pointer;
    small { display: block; color: var(--color-font-label); margin-bottom: 3px; }
    &:hover, &.active { background: var(--setting-hover); }
    &.active { box-shadow: inset 3px 0 var(--moss-action); }
  }
}
.tocH2 {
  .sidebar-item();
  border-radius: var(--settings-control-radius);
  display: flex;
  width: 100%;
  margin: 0 0 4px;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: var(--color-font);
  font-size: 13px;
  cursor: pointer;
  text-align: left;
  svg { flex: none; }
}
.setting {
  &.paper dl > dd {
    background: transparent;
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08);
  }
  flex: 1;
  min-width: 0;
  padding: 10px clamp(14px, 3vw, 40px) 105px;
  font-size: 14px;
  overflow-y: auto;
  position: relative;
  container-type: inline-size;
  h1, dl { max-width: 820px; margin: 0 auto; }
  dl {
    --settings-inset: 16px;
    @container (max-width: 420px) { --settings-inset: 12px; }
  }
  h1 { font-size: 24px; line-height: 36px; font-weight: 650; margin-bottom: 22px; }
  dt[role="status"] { font-size: 13px; color: var(--color-font-label); }
  dl + dl { margin-top: 28px; }
  :global {
    dt { font-size: 15px; font-weight: 600; margin: 0 0 6px; }
    dd {
      margin: 0 0 16px;
      padding: 9px var(--settings-inset);
      &:has(> div:only-child > .gap-top:first-child), &:has(> .gap-top:first-child) { padding-block: 3px; }
      overflow-wrap: anywhere;
      border-radius: var(--settings-panel-radius);
      .selection-list { border-radius: var(--settings-panel-radius); }
      .label-content, button.btn, input:not([type="checkbox"]):not([type="radio"]) {
        border-radius: var(--settings-control-radius);
      }
      background: var(--glass-surface);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-font) 3%, transparent);
      > div > div.gap-top, > div.gap-top {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        min-height: 42px;
        margin: 0;
        + .gap-top { border-top: var(--divider); }
      }
      div:not(.gap-left):has(> input[type="checkbox"]) {
        display: block;
        flex: 1;
        min-width: 0;
        > label {
          display: flex;
          flex-flow: row-reverse nowrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 9px 0;
          line-height: 1.5;
          width: 100%;
          [role="checkbox"] { flex: none; margin: 0; }
          > span { margin-left: 0; white-space: normal; }
        }
      }
      @container (max-width: 420px) {
        > div { max-width: 100%; }
        button { max-width: 100%; white-space: normal; }
      }
    }
    h3 {
      font-size: 13px;
      font-weight: 600;
      margin: 1px 0 7px;
    }
    .p {
      padding: 3px 0;
      line-height: 1.3;
      .btn {
        + .btn {
          margin-left: 10px;
        }
      }
    }

    details.gap-top {
      display: block;
      margin: 12px 0 0;
      border-top: var(--divider);
      padding-top: 6px;

      summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 34px;
        padding: 0 8px;
        margin-inline: -8px;
        border-radius: var(--settings-control-radius);
        list-style: none;
        font-size: 13px;
        font-weight: 600;
        &:hover { background: var(--setting-hover); }
        &::after {
          content: '';
          width: 7px;
          height: 7px;
          margin-right: 5px;
          border: solid currentColor;
          border-width: 0 1.5px 1.5px 0;
          opacity: .7;
          transform: rotate(-45deg);
          transition: transform .18s ease;
        }
      }
      &[open] summary::after { transform: rotate(45deg); }
      > .gap-top { margin: 0; padding: 0; }
      > h3 { margin-top: 14px; }
    }

    dd label > [role="checkbox"], dd label > [role="radio"] {
      width: 30px;
      height: 18px;
      margin-right: 5px;
      border-radius: 20px;
      background: color-mix(in srgb, var(--color-font) 23%, transparent);
      transition: background .18s ease;
      svg { display: none; }
      &::after {
        inset: 3px auto auto 3px;
        width: 12px;
        height: 12px;
        border: none;
        border-radius: 50%;
        background: white;
        box-shadow: 0 1px 3px #0003;
        transition: transform .18s ease;
      }
      &[aria-checked="true"] {
        background: var(--moss-action);
        &::after { transform: translateX(12px); }
      }
      &:focus-visible { outline: 2px solid var(--color-font); outline-offset: 3px; }
    }
    dd label > [role="radio"] {
      width: 16px;
      height: 16px;
      background: transparent;
      box-shadow: inset 0 0 0 1.5px var(--color-font-label);
      &::after { inset: 4px; width: 8px; height: 8px; transform: scale(0); }
      &[aria-checked="true"] {
        box-shadow: none;
        &::after { transform: scale(1); }
      }
    }

    .help-btn {
      padding: 0;
      margin: 0 0.4em;
      border: none;
      background: none;
      color: var(--color-button-font);
      cursor: pointer;
      transition: opacity 0.2s ease;
      &:hover {
        opacity: 0.7;
      }
    }
    .help-icon {
      margin: 0 0.4em;
    }
  }
}
</style>
