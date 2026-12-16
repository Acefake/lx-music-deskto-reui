<template>
  <material-modal :show="show" :bg-close="bgClose" :teleport="teleport" max-width="420px" min-width="340px" @close="handleClose">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2 :title="info.name">{{ info.name }}</h2>
        <p v-if="info.singer" :class="$style.subtitle" :title="info.singer">{{ info.singer }}</p>
      </header>
      <div :class="$style.list">
        <button
          v-for="quality in qualitys"
          :key="quality.type"
          type="button"
          :class="$style.qualityItem"
          @click="handleClick(quality.type)"
        >
          <span :class="$style.qualityName">{{ getTypeName(quality.type) }}</span>
          <span v-if="quality.size" :class="$style.qualitySize">{{ quality.size.toUpperCase() }}</span>
        </button>
      </div>
    </main>
  </material-modal>
</template>

<script>
import { qualityList } from '@renderer/store'
import { createDownloadTasks } from '@renderer/store/download/action'

export default {
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    musicInfo: {
      type: [Object, null],
      required: true,
    },
    listId: {
      type: String,
      default: '',
    },
    bgClose: {
      type: Boolean,
      default: true,
    },
    teleport: {
      type: String,
      default: '#root',
    },
  },
  emits: ['update:show'],
  setup() {
    return {
      qualityList,
    }
  },
  computed: {
    info() {
      return this.musicInfo || {}
    },
    sourceQualityList() {
      return this.qualityList[this.musicInfo.source] || []
    },
    qualitys() {
      return this.info.meta?.qualitys?.filter(quality => this.checkSource(quality.type)) || []
    },
  },
  methods: {
    handleClick(quality) {
      void createDownloadTasks([this.musicInfo], quality, this.listId)
      this.handleClose()
    },
    handleClose() {
      this.$emit('update:show', false)
    },
    getTypeName(quality) {
      switch (quality) {
        case 'flac24bit':
          return this.$t('download__lossless') + ' FLAC Hires'
        case 'flac':
        case 'ape':
        case 'wav':
          return this.$t('download__lossless') + ' ' + quality.toUpperCase()
        case '320k':
          return this.$t('download__high_quality') + ' ' + quality.toUpperCase()
        case '192k':
        case '128k':
          return this.$t('download__normal') + ' ' + quality.toUpperCase()
      }
    },
    checkSource(quality) {
      return this.sourceQualityList.includes(quality)
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(340px, 420px);
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    .mixin-ellipsis-1();
  }
}

.subtitle {
  .modal-subtitle();
  .mixin-ellipsis-1();
}

.list {
  .modal-body();
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;
}

.qualityItem {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 11px 14px;
  border: 1Px solid var(--divider-color, rgba(128, 128, 128, .12));
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-font) 5%, transparent);
  color: var(--color-font);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: background-color .16s ease, border-color .16s ease, transform .14s ease;

  &:hover {
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 14%, transparent);
    border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 36%, transparent);
  }

  &:active {
    transform: scale(.985);
  }
}

.qualityName {
  text-align: left;
}

.qualitySize {
  .modal-pill();
  flex: none;
  font-variant-numeric: tabular-nums;
}
</style>
