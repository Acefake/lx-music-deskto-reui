<template>
  <material-modal :show="sync.isShowSyncMode" :bg-close="false" :close-btn="false" max-width="580px" min-width="440px" @close="handleClose(false)">
    <main v-if="sync.type == 'list' || sync.type == 'dislike'" :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ sync.type == 'list' ? $t('sync__list_title', { name: sync.deviceName }) : $t('sync__dislike_title', { name: sync.deviceName }) }}</h2>
      </header>
      <div class="scroll" :class="$style.content">
        <section :class="$style.groupCard">
          <div :class="$style.label">{{ $t('sync__merge_label') }}</div>
          <div :class="$style.btns">
            <button type="button" :class="$style.btnPrimary" @click="handleSelectMode('merge_local_remote')">{{ $t('sync__merge_btn_local_remote') }}</button>
            <button type="button" :class="$style.btnPrimary" @click="handleSelectMode('merge_remote_local')">{{ $t('sync__merge_btn_remote_local') }}</button>
          </div>
        </section>

        <section :class="$style.groupCard">
          <div :class="$style.label">{{ $t('sync__overwrite_label') }}</div>
          <div :class="$style.btns">
            <button type="button" :class="$style.btnSecondary" @click="handleSelectMode('overwrite_local_remote')">{{ $t('sync__overwrite_btn_local_remote') }}</button>
            <button type="button" :class="$style.btnSecondary" @click="handleSelectMode('overwrite_remote_local')">{{ $t('sync__overwrite_btn_remote_local') }}</button>
          </div>
          <div v-if="sync.type == 'list'" :class="$style.checkWrap">
            <base-checkbox id="sync_mode_modal_isOverwrite" v-model="isOverwrite" :label="$t('sync__overwrite')" />
          </div>
        </section>

        <section :class="$style.tipCard">
          <div :class="$style.tipGroup">
            <span :class="$style.tipTitle">{{ $t('sync__merge_tip') }}</span>
            <p :class="$style.tip">{{ sync.type == 'list' ? $t('sync__list_merge_tip_desc') : $t('sync__dislike_merge_tip_desc') }}</p>
          </div>
          <div :class="$style.tipGroup">
            <span :class="$style.tipTitle">{{ $t('sync__overwrite_tip') }}</span>
            <p :class="$style.tip">{{ sync.type == 'list' ? $t('sync__list_overwrite_tip_desc') : $t('sync__dislike_overwrite_tip_desc') }}</p>
          </div>
          <div :class="$style.tipGroup">
            <span :class="$style.tipTitle">{{ $t('sync__other_tip') }}</span>
            <p :class="$style.tip">{{ sync.type == 'list' ? $t('sync__list_other_tip_desc') : $t('sync__dislike_other_tip_desc') }}</p>
          </div>
        </section>
      </div>
      <footer :class="$style.footer">
        <button type="button" :class="$style.btnCancel" @click="handleSelectMode('cancel')">{{ $t('sync__overwrite_btn_cancel') }}</button>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { ref } from '@common/utils/vueTools'
import { sync } from '@renderer/store'
import { sendSyncAction } from '@renderer/utils/ipc'

export default {
  setup() {
    const isOverwrite = ref(false)
    const handleClose = () => {
      sync.isShowSyncMode = false
    }
    const handleSelectMode = (mode) => {
      if (sync.type == 'list') {
        if (mode.startsWith('overwrite') && isOverwrite.value) mode += '_full'
      }
      void sendSyncAction({ action: 'select_mode', data: { type: sync.type, mode } })
      handleClose()
    }
    return {
      sync,
      isOverwrite,
      handleClose,
      handleSelectMode,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(440px, 580px);
  min-height: 0;
}

.hero {
  .modal-hero();
  padding-right: 22px;

  h2 {
    .modal-title();
    font-size: 15px;
  }
}

.content {
  .modal-body();
  display: flex;
  flex-flow: column nowrap;
  gap: 10px;
}

.groupCard {
  .modal-card();
  display: flex;
  flex-flow: column nowrap;
  gap: 10px;
}

.label {
  .modal-section-label();
  margin-bottom: 0;
}

.btns {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btnPrimary {
  .modal-btn-primary();
  flex: 1;
  white-space: nowrap;
}

.btnSecondary {
  .modal-btn-secondary();
  flex: 1;
  white-space: nowrap;
}

.checkWrap {
  font-size: 13px;
  padding-top: 2px;
}

.tipCard {
  padding: 12px 14px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-font) 3%, transparent);
  display: flex;
  flex-flow: column nowrap;
  gap: 6px;
}

.tipGroup {
  display: flex;
  flex-direction: row;
  gap: 6px;
  font-size: 12px;
  color: color-mix(in srgb, var(--color-font) 66%, transparent);
}

.tipTitle {
  white-space: nowrap;
  font-weight: 600;
  color: var(--color-font);
}

.tip {
  margin: 0;
  line-height: 1.45;
}

.footer {
  .modal-footer();
}

.btnCancel {
  .modal-btn-secondary();
  width: 100%;
}
</style>
