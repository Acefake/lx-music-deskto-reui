<template>
  <material-modal :show="visible" bg-close teleport="#root" width="62%" max-width="760px" min-width="460px" @close="$emit('update:visible', false)">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ listName }}</h2>
        <p v-if="duplicateList.length" :class="$style.subtitle">{{ duplicateList.length }} 项重复歌曲</p>
      </header>
      <base-virtualized-list
        v-if="duplicateList.length" v-slot="{ item, index }" :list="duplicateList" key-name="id" :class="$style.list" style="contain: none;"
        :item-height="listItemHeight" container-class="scroll" content-class="list"
      >
        <div class="track-row" :class="$style.listItem">
          <common-track-cover :song="item.musicInfo" @play="handlePlay(index)" />
          <div :class="$style.textContent">
            <h3 :class="$style.text" :aria-label="`${item.musicInfo.name} - ${item.musicInfo.singer}`">{{ item.musicInfo.name }} - {{ item.musicInfo.singer }}</h3>
            <h3 v-if="item.musicInfo.meta.albumName" :class="[$style.text, $style.albumName]" :aria-label="item.musicInfo.meta.albumName">{{ item.musicInfo.meta.albumName }}</h3>
          </div>
          <div :class="$style.sourcePill">{{ item.musicInfo.source }}</div>
          <div :class="$style.label">{{ item.musicInfo.interval }}</div>
          <div :class="$style.btns">
            <button type="button" :class="$style.iconBtn" @click="handlePlay(index)">
              <svg v-once version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" height="50%" viewBox="0 0 287.386 287.386" space="preserve">
                <use xlink:href="#icon-testPlay" />
              </svg>
            </button>
            <button type="button" :class="[$style.iconBtn, $style.dangerBtn]" @click="handleRemove(index)">
              <svg v-once version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" height="50%" viewBox="0 0 212.982 212.982" space="preserve">
                <use xlink:href="#icon-delete" />
              </svg>
            </button>
          </div>
        </div>
      </base-virtualized-list>
      <div v-else :class="$style.noItem">
        <Inbox :size="28" :stroke-width="1.5" />
        <p v-text="$t('no_item')" />
      </div>
    </main>
  </material-modal>
</template>

<script>
import { Inbox } from '@lucide/vue'
import { ref, watch, computed, markRawList } from '@common/utils/vueTools'
import { playList } from '@renderer/core/player'
import { getListMusics, removeListMusics } from '@renderer/store/list/action'
import { isFullscreen } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'
import { getFontSizeWithScreen } from '@renderer/utils'
import { LIST_IDS } from '@common/constants'
import { useI18n } from '@root/lang'

export default {
  components: { Inbox },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    listInfo: { // { id: '', name: '' }
      type: Object,
      required: true,
    },
  },
  emits: ['update:visible'],
  setup(props) {
    const t = useI18n()
    const duplicateList = ref([])
    const listItemHeight = computed(() => {
      return Math.ceil((isFullscreen.value ? getFontSizeWithScreen() : appSetting['common.fontSize']) * 3.4)
    })

    const handlePlay = (index) => {
      const { index: musicInfoIndex } = duplicateList.value[index]
      playList(props.listInfo.id, musicInfoIndex)
    }
    const handleFilterList = async() => {
      duplicateList.value = markRawList(await window.lx.worker.main.filterDuplicateMusic(await getListMusics(props.listInfo.id)))
    }
    const handleRemove = async(index) => {
      const { musicInfo: targetMusicInfo } = duplicateList.value.splice(index, 1)[0]
      duplicateList.value = [...duplicateList.value]
      await removeListMusics({ listId: props.listInfo.id, ids: [targetMusicInfo.id] })
      await handleFilterList()
    }

    watch(() => props.visible, (visible) => {
      if (visible) {
        if (duplicateList.value.length) duplicateList.value = []
        void handleFilterList()
      }
    })

    const listName = computed(() => {
      switch (props.listInfo.id) {
        case LIST_IDS.DEFAULT:
        case LIST_IDS.LOVE:
          return t(props.listInfo.name)

        default: return props.listInfo.name
      }
    })

    return {
      listItemHeight,
      duplicateList,
      handleFilterList,
      handleRemove,
      handlePlay,
      listName,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(460px, 760px);
  min-height: 240px;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    word-break: break-all;
  }
}

.subtitle {
  .modal-subtitle();
}

.list {
  flex: 1 1 auto;
  min-height: 200px;
  padding: 0 18px;
  font-size: 13px;
}

.listItem {
  position: relative;
  padding: 0 10px;
  transition: background-color .16s ease;
  line-height: 1.4;
  height: 100%;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  gap: 8px;
  border-radius: 10px;

  &:hover {
    background-color: color-mix(in srgb, var(--color-font) 6%, transparent);
  }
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

.sourcePill {
  .modal-pill();
  flex: none;
  text-transform: uppercase;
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
  transition: background-color .16s ease, color .16s ease;

  svg {
    height: 15px;
    width: 15px;
  }

  &:hover {
    background-color: color-mix(in srgb, var(--color-font) 10%, transparent);
  }
}

.dangerBtn:hover {
  background-color: rgba(239, 68, 68, .14);
  color: #ef4444;
}

.noItem {
  .modal-empty();
  height: 200px;
}
</style>
