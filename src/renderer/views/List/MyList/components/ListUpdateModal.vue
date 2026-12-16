<template>
  <material-modal :show="visible" bg-close teleport="#root" max-width="520px" min-width="440px" @close="$emit('update:visible', false)">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('list_update_modal__title') }}</h2>
      </header>
      <div class="scroll" :class="$style.body">
        <ul v-if="lists.length" ref="dom_list" :class="$style.list">
          <li v-for="list in lists" :key="list.id" :class="[$style.listItem, { [$style.fetching]: fetchingListStatus[list.id] }]">
            <div :class="$style.listLeft">
              <div :class="$style.titleRow">
                <h3 :class="$style.text">{{ list.name }}</h3>
                <span :class="$style.sourcePill">{{ list.source }}</span>
              </div>
              <div :class="$style.metaRow">
                <base-checkbox
                  :id="`list_auto_update_${list.id}`" :model-value="updateInfo[list.id]?.isAutoUpdate == true"
                  :class="$style.checkbox" :label="$t('list_update_modal__auto_update')" @change="handleChangeAutoUpdate(list, $event)"
                />
                <span v-if="listUpdateTimes[list.id]" :class="$style.timeLabel">{{ listUpdateTimes[list.id] }}</span>
              </div>
            </div>
            <button
              type="button"
              :class="$style.refreshBtn"
              :disabled="fetchingListStatus[list.id]"
              :aria-label="$t('list_update_modal__update')"
              @click.stop="handleUpdate(list)"
            >
              <RefreshCw :size="15" :class="{ [$style.spin]: fetchingListStatus[list.id] }" />
            </button>
          </li>
        </ul>
        <div v-else :class="$style.noItem">
          <Inbox :size="28" :stroke-width="1.5" />
          <p v-text="$t('no_item')" />
        </div>
      </div>
      <footer :class="$style.footer">
        <div :class="$style.tips">{{ $t('list_update_modal__tips') }}</div>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { Inbox, RefreshCw } from '@lucide/vue'
import { computed, ref } from '@common/utils/vueTools'
import { userLists, fetchingListStatus, listUpdateTimes } from '@renderer/store/list/state'
import handleSyncSourceList from '@renderer/store/list/syncSourceList'
import musicSdk from '@renderer/utils/musicSdk'
import { getListUpdateInfo, setListAutoUpdate } from '@renderer/utils/data'

export default {
  components: { Inbox, RefreshCw },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:visible'],
  setup() {
    const lists = computed(() => userLists.filter(l => !!l.source && !!musicSdk[l.source]?.songList))
    const updateInfo = ref({})

    void getListUpdateInfo().then((listUpdateInfo) => {
      updateInfo.value = listUpdateInfo
    })

    const handleUpdate = (targetListInfo) => {
      void handleSyncSourceList(targetListInfo)
    }

    const handleChangeAutoUpdate = (list, enable) => {
      void setListAutoUpdate(list.id, enable)
    }

    return {
      lists,
      updateInfo,
      fetchingListStatus,
      handleUpdate,
      handleChangeAutoUpdate,
      listUpdateTimes,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(440px, 520px);
  min-height: 220px;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
  }
}

.body {
  .modal-body();
  min-height: 120px;
}

.list {
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;
}

.listItem {
  .modal-card();
  padding: 12px 14px;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  gap: 12px;
  transition: background-color .16s ease, opacity .2s ease;

  &:hover {
    background: color-mix(in srgb, var(--color-font) 7%, transparent);
  }

  &.fetching {
    opacity: .65;
  }
}

.listLeft {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-flow: column nowrap;
  gap: 6px;
}

.titleRow {
  display: flex;
  align-items: center;
  gap: 8px;
}

.text {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-font);
  .mixin-ellipsis-1();
}

.sourcePill {
  .modal-pill();
  flex: none;
  text-transform: uppercase;
}

.metaRow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.checkbox {
  font-size: 12.5px;
  opacity: .88;
}

.timeLabel {
  font-size: 11.5px;
  color: color-mix(in srgb, var(--color-font) 52%, transparent);
}

.refreshBtn {
  .modal-btn-secondary();
  flex: none;
  width: 34px;
  min-height: 34px;
  padding: 0;
  border-radius: 10px;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.footer {
  .modal-footer();
}

.tips {
  font-size: 12px;
  line-height: 1.5;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
}

.noItem {
  .modal-empty();
  height: 180px;
}
</style>
