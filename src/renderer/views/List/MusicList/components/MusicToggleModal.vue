<template>
  <material-modal :show="show" teleport="#view" bg-close height="100%" max-width="640px" min-width="520px" @close="handleClose">
    <main :class="$style.main">
      <div :class="$style.tabWrap">
        <base-tab v-model="source" :class="$style.tab" :list="tabs" />
      </div>
      <div class="scroll" :class="$style.list">
        <template v-if="list.length">
          <div
            v-for="item in list"
            :key="item.id"
            :class="[$style.listItem, { [$style.listItemActive]: toggleMusicInfo && toggleMusicInfo.id == item.id }]"
          >
            <common-track-cover :song="item" @play="handlePlay(item)" />
            <div :class="$style.textContent">
              <h3 :class="$style.text" :aria-label="`${item.name} - ${item.singer}`">{{ item.name }}</h3>
              <h3 v-if="item.singer || item.meta.albumName" :class="[$style.text, $style.albumName]" :aria-label="item.meta.albumName">
                {{ item.singer }}
                <span v-if="item.meta.albumName"> / {{ item.meta.albumName }}</span>
              </h3>
            </div>
            <div :class="$style.label">{{ item.interval }}</div>
            <div :class="$style.btns">
              <button type="button" :class="$style.iconBtn" @click="openDetail(item)">
                <svg-icon name="share" />
              </button>
              <button type="button" :class="$style.iconBtn" @click="handlePlay(item)">
                <svg v-once version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" height="50%" viewBox="0 0 287.386 287.386" space="preserve">
                  <use xlink:href="#icon-testPlay" />
                </svg>
              </button>
            </div>
          </div>
        </template>
        <div v-else :class="$style.noItem">
          <ListLoading v-if="loading" />
          <template v-else>
            <Inbox :size="28" :stroke-width="1.5" />
            <p v-text="noItemLabel" />
          </template>
        </div>
      </div>
      <footer :class="$style.footer">
        <div :class="$style.info">
          <div :class="$style.trackCard">
            <div :class="$style.nameLabel">
              <span :class="$style.name">{{ musicInfo.name }}</span>
              <span :class="$style.sourceTag">{{ musicInfo.source }} {{ musicInfo.interval }}</span>
            </div>
            <div :class="$style.singer">
              {{ musicInfo.singer }}
              <span v-if="musicInfo.meta?.albumName"> / {{ musicInfo.meta.albumName }}</span>
            </div>
          </div>
          <template v-if="toggleMusicInfo">
            <ArrowRight :size="15" :class="$style.arrow" />
            <div :class="[$style.trackCard, $style.trackCardTarget]">
              <div :class="$style.nameLabel">
                <span :class="$style.name">{{ toggleMusicInfo.name }}</span>
                <span :class="$style.sourceTag">{{ toggleMusicInfo.source }} {{ toggleMusicInfo.interval }}</span>
              </div>
              <div :class="$style.singer">
                {{ toggleMusicInfo.singer }}
                <span v-if="toggleMusicInfo.meta?.albumName"> / {{ toggleMusicInfo.meta.albumName }}</span>
              </div>
            </div>
          </template>
        </div>
        <button type="button" :disabled="!toggleMusicInfo || musicInfo.id == toggleMusicInfo.id" :class="$style.confirmBtn" @click="handleConfirm">
          {{ $t('music_toggle_confirm') }}
        </button>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { ArrowRight, Inbox } from '@lucide/vue'
import ListLoading from '@renderer/components/material/ListLoading.vue'
import { LIST_IDS } from '@common/constants'
import { openUrl } from '@common/utils/electron'
import { playNext } from '@renderer/core/player'
import { getSourceI18nPrefix } from '@renderer/store'
import { addTempPlayList } from '@renderer/store/player/action'
import { playMusicInfo } from '@renderer/store/player/state'
import { toNewMusicInfo, toOldMusicInfo } from '@renderer/utils'
import musicSdk from '@renderer/utils/musicSdk'
import { markRaw } from 'vue'

export default {
  components: { ArrowRight, Inbox, ListLoading },
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    musicInfo: {
      type: Object,
      default() {
        return {}
      },
    },
  },
  emits: ['update:show', 'toggle'],
  data() {
    return {
      tabs: [],
      lists: {},
      source: '',
      isError: false,
      loading: false,
      searchKey: 0,
      toggleMusicInfo: null,
    }
  },
  computed: {
    list() {
      return this.lists[this.source] ?? []
    },
    noItemLabel() {
      return this.loading ? this.$t('list__loading') : this.isError ? this.$t('list__load_failed') : this.$t('no_item')
    },
  },
  watch: {
    show(n) {
      if (n) {
        this.isError = false
        this.toggleMusicInfo = null
        const musicInfo = this.musicInfo
        this.tabs = []
        this.lists = {}
        this.loading = true
        const searchKey = this.searchKey = Math.random()
        void musicSdk.searchMusic({
          name: musicInfo.name,
          singer: musicInfo.singer,
          source: '',
          albumName: musicInfo.meta.albumName,
          interval: musicInfo.interval ?? '',
        }).then((lists) => {
          if (this.searchKey != searchKey) return
          const prefix = getSourceI18nPrefix()
          this.tabs = lists.map(item => {
            return {
              id: item.source,
              label: window.i18n.t(prefix + item.source),
            }
          })
          if (lists.length) this.source = lists[0].source
          for (const s of lists) this.lists[s.source] = s.list.map(s => markRaw(toNewMusicInfo(s)))
        }).catch(() => {
          if (this.searchKey != searchKey) return
          this.isError = true
        }).finally(() => {
          if (this.searchKey != searchKey) return
          this.loading = false
        })
      }
    },
  },
  methods: {
    handleClose() {
      this.$emit('update:show', false)
    },
    handleConfirm() {
      this.$emit('toggle', this.toggleMusicInfo)
    },
    openDetail(minfo) {
      const url = musicSdk[minfo.source]?.getMusicDetailPageUrl(toOldMusicInfo(minfo))
      if (!url) return
      void openUrl(url)
    },
    handlePlay(musicInfo) {
      this.toggleMusicInfo = musicInfo
      const isPlaying = !!playMusicInfo.musicInfo
      addTempPlayList([{ listId: LIST_IDS.PLAY_LATER, musicInfo, isTop: true }])
      if (isPlaying) void playNext()
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  padding: 0 0 16px;
  width: 600px;
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-flow: column nowrap;
  min-height: 0;
  height: 100%;
}

.tabWrap {
  flex: none;
  padding: 16px 56px 8px 18px;
}

.tab {
  flex: none;
}

.list {
  flex: auto;
  min-height: 120px;
  font-size: 13px;
  padding: 0 18px;
  display: flex;
  flex-flow: column nowrap;
  gap: 4px;
}

.listItem {
  position: relative;
  padding: 8px 10px;
  transition: background-color .16s ease, border-color .16s ease;
  line-height: 1.4;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  gap: 8px;
  border-radius: 11px;
  border: 1Px solid transparent;

  &:hover {
    background-color: color-mix(in srgb, var(--color-font) 6%, transparent);
  }
}

.listItemActive {
  background-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 12%, transparent);
  border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 32%, transparent);
}

.textContent {
  flex: auto;
  min-width: 0;
  display: flex;
  flex-flow: column nowrap;
  align-items: flex-start;
  overflow: hidden;
}

.text {
  margin: 0;
  max-width: 100%;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-font);
  .mixin-ellipsis-1();
}

.albumName {
  font-size: 12px;
  font-weight: 400;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
}

.label {
  flex: none;
  font-size: 12px;
  color: color-mix(in srgb, var(--color-font) 52%, transparent);
  font-variant-numeric: tabular-nums;
}

.btns {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
}

.iconBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  background-color: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  padding: 0;
  color: var(--color-button-font);
  outline: none;
  transition: background-color .16s ease;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    background-color: color-mix(in srgb, var(--color-font) 10%, transparent);
  }
}

.noItem {
  .modal-empty();
  height: 100%;
}

.footer {
  flex: none;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 18px 0;
  margin-top: 8px;
  border-top: 1Px solid var(--divider-color, rgba(128, 128, 128, .12));
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-flow: row nowrap;
  gap: 8px;
  align-items: center;
}

.trackCard {
  flex: 1;
  min-width: 0;
  padding: 7px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--color-font) 4%, transparent);
  font-size: 12px;
}

.trackCardTarget {
  background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 12%, transparent);
}

.nameLabel {
  display: flex;
  align-items: center;
  gap: 6px;
}

.name {
  font-weight: 600;
  color: var(--color-font);
  .mixin-ellipsis-1();
}

.sourceTag {
  flex: none;
  font-size: 11px;
  color: var(--moss-action, var(--color-primary));
}

.singer {
  color: color-mix(in srgb, var(--color-font) 60%, transparent);
  margin-top: 2px;
  .mixin-ellipsis-1();
}

.arrow {
  flex: none;
  color: color-mix(in srgb, var(--color-font) 45%, transparent);
}

.confirmBtn {
  .modal-btn-primary();
  flex: none;
  min-width: 84px;
}
</style>
