<template>
  <material-modal :show="visible" teleport="#root" bg-close max-width="440px" min-width="380px" @close="closeModal" @after-leave="handleAfterLeave">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ listName }}</h2>
      </header>
      <div class="scroll" :class="$style.body">
        <section :class="$style.card">
          <h3 :class="$style.title">{{ $t('list_sort_modal_by_field') }}</h3>
          <ul :class="$style.list">
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_field_name" v-model="sortField" name="list_sort_modal_field" :aria-label="$t('list_sort_modal_by_name')"
                need="need" value="name" :disabled="disabledSortFislds" :label="$t('list_sort_modal_by_name')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_field_singer" v-model="sortField" name="list_sort_modal_field"
                need="need" value="singer" :disabled="disabledSortFislds" :label="$t('list_sort_modal_by_singer')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_field_album" v-model="sortField" name="list_sort_modal_field"
                need="need" value="albumName" :disabled="disabledSortFislds" :label="$t('list_sort_modal_by_album')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_field_time" v-model="sortField" name="list_sort_modal_field"
                need="need" value="interval" :disabled="disabledSortFislds" :label="$t('list_sort_modal_by_time')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_field_source" v-model="sortField" name="list_sort_modal_field"
                need="need" value="source" :disabled="disabledSortFislds" :label="$t('list_sort_modal_by_source')"
              />
            </li>
          </ul>
        </section>
        <section :class="$style.card">
          <h3 :class="$style.title">{{ $t('list_sort_modal_by_type') }}</h3>
          <ul :class="$style.list">
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_type_up" v-model="sortType" name="list_sort_modal_type"
                need="need" value="up" :label="$t('list_sort_modal_by_up')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_type_down" v-model="sortType" name="list_sort_modal_type"
                need="need" value="down" :label="$t('list_sort_modal_by_down')"
              />
            </li>
            <li :class="$style.listItem">
              <base-checkbox
                id="list_sort_modal_type_random" v-model="sortType" name="list_sort_modal_type"
                need="need" value="random" :label="$t('list_sort_modal_by_random')"
              />
            </li>
          </ul>
        </section>
      </div>
      <footer :class="$style.footer">
        <div :class="$style.btns">
          <button type="button" :class="$style.btnSecondary" @click="closeModal">{{ $t('btn_cancel') }}</button>
          <button type="button" :class="$style.btnPrimary" @click="handleSort">{{ $t('btn_confirm') }}</button>
        </div>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { ref, computed } from '@common/utils/vueTools'
import { getListMusics, updateListMusicsPosition } from '@renderer/store/list/action'
import { useI18n } from '@root/lang'
import { LIST_IDS } from '@common/constants'

export default {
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
  setup(props, { emit }) {
    const t = useI18n()
    const sortField = ref('')
    const sortType = ref('')
    const closeModal = () => {
      emit('update:visible', false)
    }
    const handleAfterLeave = () => {
      sortField.value = ''
      sortType.value = ''
    }
    const verify = () => {
      return !!sortType.value && (!!sortField.value || sortType.value == 'random')
    }
    const handleSort = async() => {
      if (!verify()) return

      let list = [...(await getListMusics(props.listInfo.id))]
      list = await window.lx.worker.main.sortListMusicInfo(list, sortType.value, sortField.value, window.i18n.locale)
      console.log(sortType.value, sortField.value)

      closeModal()
      void updateListMusicsPosition({ listId: props.listInfo.id, position: 0, ids: list.map(m => m.id) })
    }

    const listName = computed(() => {
      switch (props.listInfo.id) {
        case LIST_IDS.DEFAULT:
          return t(props.listInfo.name)
        case LIST_IDS.LOVE:
          return t(props.listInfo.name)
        default:
          return props.listInfo.name
      }
    })

    const disabledSortFislds = computed(() => {
      return sortType.value == 'random'
    })

    return {
      sortField,
      sortType,
      disabledSortFislds,
      closeModal,
      handleSort,
      handleAfterLeave,
      listName,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(380px, 440px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    word-break: break-all;
  }
}

.body {
  .modal-body();
  display: flex;
  flex-flow: column nowrap;
  gap: 10px;
}

.card {
  .modal-card();
}

.title {
  .modal-section-label();
}

.list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px 12px;
  font-size: 13.5px;
}

.listItem {
  min-width: 0;
}

.footer {
  .modal-footer();
}

.btns {
  .modal-btn-row();
}

.btnSecondary {
  .modal-btn-secondary();
  min-width: 82px;
}

.btnPrimary {
  .modal-btn-primary();
  min-width: 82px;
}
</style>
