<template>
  <material-modal :show="show" :bg-close="bgClose" :teleport="teleport" max-width="420px" min-width="340px" @close="handleClose">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('download__multiple_tip', { len: list.length }) }}</h2>
        <p :class="$style.subtitle">{{ $t('download__multiple_tip2') }}</p>
      </header>
      <div :class="$style.list">
        <button type="button" :class="$style.qualityItem" @click="handleClick('128k')">
          <span>{{ $t('download__normal') }}</span>
          <span :class="$style.qualityTag">128K</span>
        </button>
        <button type="button" :class="$style.qualityItem" @click="handleClick('320k')">
          <span>{{ $t('download__high_quality') }}</span>
          <span :class="$style.qualityTag">320K</span>
        </button>
        <button type="button" :class="$style.qualityItem" @click="handleClick('flac')">
          <span>{{ $t('download__lossless') }}</span>
          <span :class="$style.qualityTag">FLAC</span>
        </button>
        <button type="button" :class="$style.qualityItem" @click="handleClick('flac24bit')">
          <span>{{ $t('download__lossless') }}</span>
          <span :class="[$style.qualityTag, $style.qualityAccent]">FLAC Hi-Res</span>
        </button>
      </div>
    </main>
  </material-modal>
</template>

<script>
import { createDownloadTasks } from '@renderer/store/download/action'

export default {
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    bgClose: {
      type: Boolean,
      default: true,
    },
    listId: {
      type: String,
      default: '',
    },
    list: {
      type: Array,
      default() {
        return []
      },
    },
    teleport: {
      type: String,
      default: '#root',
    },
  },
  emits: ['update:show', 'confirm'],
  methods: {
    handleClick(quality) {
      void createDownloadTasks(this.list.filter(item => item.source != 'local'), quality, this.listId)
      this.handleClose()
      this.$emit('confirm')
    },
    handleClose() {
      this.$emit('update:show', false)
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
    font-size: 15px;
  }
}

.subtitle {
  .modal-subtitle();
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

.qualityTag {
  .modal-pill();
  flex: none;
}

.qualityAccent {
  .modal-pill-accent();
}
</style>
