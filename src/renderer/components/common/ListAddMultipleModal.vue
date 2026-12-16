<template>
  <material-modal :show="show" :bg-close="bgClose" max-width="640px" min-width="420px" :teleport="teleport" @close="handleClose">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('list_add__multiple_' + (isMove ? 'title_move' : 'title_add'), { num: musicList.length }) }}</h2>
      </header>
      <div class="scroll" :class="$style.btnContent">
        <button
          v-for="(item, index) in lists"
          :key="item.id"
          type="button"
          :class="$style.listBtn"
          :aria-label="$t('list_add__multiple_btn_title', { name: item.name })"
          @click="handleClick(index)"
        >
          <span :class="$style.listName">{{ item.name }}</span>
        </button>
        <div :class="[$style.listBtn, $style.newList, isEditing ? $style.editing : null]" :aria-label="$t('lists__new_list_btn')" @click="handleEditing($event)">
          <Plus :size="16" :class="$style.plusIcon" />
          <base-input :class="$style.newListInput" :value="newListName" :placeholder="$t('lists__new_list_input')" @keyup.enter="handleSaveList($event)" @blur="handleSaveList($event)" />
        </div>
      </div>
    </main>
  </material-modal>
</template>

<script>
import { Plus } from '@lucide/vue'
import { computed } from '@common/utils/vueTools'
import { defaultList, loveList, userLists } from '@renderer/store/list/state'
import { addListMusics, moveListMusics, createUserList } from '@renderer/store/list/action'
import useKeyDown from '@renderer/utils/compositions/useKeyDown'
import { useI18n } from '@root/lang'
import { dialog } from '@renderer/plugins/Dialog'

export default {
  components: {
    Plus,
  },
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    musicList: {
      type: Array,
      default() {
        return []
      },
    },
    bgClose: {
      type: Boolean,
      default: true,
    },
    excludeListId: {
      type: Array,
      default() {
        return []
      },
    },
    fromListId: {
      type: String,
      default: null,
    },
    isMove: {
      type: Boolean,
      default: false,
    },
    teleport: {
      type: String,
      default: '#root',
    },
  },
  emits: ['update:show', 'confirm'],
  setup(props) {
    const keyModDown = useKeyDown('mod')
    const t = useI18n()

    const lists = computed(() => {
      return [
        { ...defaultList, name: t(defaultList.name) },
        { ...loveList, name: t(loveList.name) },
        ...userLists,
      ].filter(l => !props.excludeListId.includes(l.id))
    })
    return {
      keyModDown,
      lists,
    }
  },
  data() {
    return {
      isEditing: false,
      newListName: '',
    }
  },
  methods: {
    handleClick(index) {
      const list = 'progress' in this.musicList[0] ? this.musicList.map(t => t.metadata.musicInfo) : this.musicList

      if (this.isMove) void moveListMusics(this.fromListId, this.lists[index].id, list)
      else void addListMusics(this.lists[index].id, list)

      if (this.keyModDown && !this.isMove) return
      this.$nextTick(() => {
        this.handleClose()
        this.$emit('confirm')
      })
    },
    handleClose() {
      this.$emit('update:show', false)
    },
    handleEditing(event) {
      if (this.isEditing) return
      this.isEditing = true
      this.$nextTick(() => event.currentTarget.querySelector('.' + this.$style.newListInput).focus())
    },
    async handleSaveList(event) {
      let name = event.target.value
      this.newListName = event.target.value = ''
      this.isEditing = false
      if (!name || (
        userLists.some(l => l.name == name) && !(await dialog.confirm(window.i18n.t('list_duplicate_tip'))))
      ) return
      void createUserList({ name })
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(420px, 640px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    font-size: 15px;
  }
}

.btnContent {
  .modal-body();
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
  gap: 10px;
}

.listBtn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 12px;
  border: 1Px solid var(--divider-color, rgba(128, 128, 128, .12));
  border-radius: 11px;
  background: color-mix(in srgb, var(--color-font) 5%, transparent);
  color: var(--color-font);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: background-color .16s ease, border-color .16s ease, transform .14s ease;

  &:hover {
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 14%, transparent);
    border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 36%, transparent);
  }

  &:active {
    transform: scale(.98);
  }
}

.listName {
  .mixin-ellipsis-1();
}

.newList {
  border-style: dashed;
  border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 45%, transparent);
  background: transparent;
  color: var(--moss-action, var(--color-primary));

  &.editing {
    border-style: solid;
    background: color-mix(in srgb, var(--color-font) 5%, transparent);

    .plusIcon {
      display: none;
    }
    .newListInput {
      display: block;
    }
  }
}

.plusIcon {
  flex: none;
}

.newListInput {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: none !important;
  font-size: 13px;
  text-align: center;
  font-family: inherit;
  padding: 0 10px;
  border-radius: 10px;
  display: none;
}
</style>
