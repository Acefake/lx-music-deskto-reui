<template>
  <div :class="$style.main">
    <div class="scroll player-scroll" :class="$style.toc">
      <ul :class="$style.tocList" role="tablist">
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
    <div ref="dom_content_ref" class="scroll player-scroll" :class="$style.setting">
      <dl>
        <component :is="section" v-for="section in sections" :key="section" />

      </dl>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick } from '@common/utils/vueTools'
import { SlidersHorizontal, CirclePlay, Captions, Library, Keyboard, Database, Info } from '@lucide/vue'
import { useI18n } from '@renderer/plugins/i18n'
import { useRoute } from '@common/utils/vueRouter'

import SettingBasic from './components/SettingBasic.vue'
import SettingPlay from './components/SettingPlay.vue'
import SettingPlayDetail from './components/SettingPlayDetail.vue'
import SettingDesktopLyric from './components/SettingDesktopLyric.vue'
import SettingSearch from './components/SettingSearch.vue'
import SettingList from './components/SettingList.vue'
import SettingDownload from './components/SettingDownload.vue'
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
    SettingBasic,
    SettingPlay,
    SettingPlayDetail,
    SettingDesktopLyric,
    SettingSearch,
    SettingList,
    SettingDownload,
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
      SettingLibrary: ['SettingSearch', 'SettingList', 'SettingDislike', 'SettingDownload'],
      SettingHotKey: ['SettingHotKey'],
      SettingData: ['SettingBackup', 'SettingSync', 'SettingOther', 'SettingNetwork', 'SettingOpenAPI'],
      SettingAbout: ['SettingUpdate', 'SettingAbout'],
    }
    const tocList = computed(() => Object.keys(groups).map(id => ({ id, title: t('tab_' + id) })))
    const target = route.query.name == 'SettingOdc' ? 'SettingSearch' : route.query.name
    const activeTab = ref(Object.keys(groups).find(id => id == target || groups[id].includes(target)) ?? 'SettingBasic')
    const sections = computed(() => groups[activeTab.value])

    const toggleTab = id => {
      activeTab.value = id
      void nextTick(() => {
        dom_content_ref.value?.scrollTo({
          top: 0,
          behavior: 'smooth',
        })
      })
    }

    return {
      sections,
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
  display: flex;
  height: 100%;
}
.toc {
  flex: 0 0 @sidebar-width;
  overflow-y: auto;
}
.tocH2 {
  .sidebar-item();
  display: flex;
  width: calc(100% - 12px);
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
  flex: 1;
  min-width: 0;
  padding: 0 24px 24px;
  font-size: 14px;
  overflow-y: auto;
  position: relative;
  dl { max-width: 820px; margin: 0 auto; }
  :global {
    dt { font-size: 21px; font-weight: 600; margin: 8px 0 20px; }
    dd {
      margin: 0 0 16px;
      padding: 12px 16px;
      border-radius: @radius-border;
      background: var(--glass-surface);
      box-shadow: var(--glass-rim);
      backdrop-filter: var(--glass-blur);
      > div > div.gap-top {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        min-height: 42px;
        margin: 0;
        + .gap-top { border-top: var(--divider); }
      }
    }
    h3 {
      font-size: 13px;
      font-weight: 600;
      margin: 2px 0 10px;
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
        padding: 0 10px;
        margin-inline: -8px;
        border-radius: 9px;
        list-style: none;
        font-size: 13px;
        font-weight: 600;
        &:hover { background: var(--rail-hover); }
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
      > .gap-top { margin: 0; padding: 7px 0 7px 12px; }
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
