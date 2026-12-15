<template>
  <section :class="[$style.lists, { [$style.compact]: collapsed }]">
    <div :class="$style.header">
      <span>{{ $t('reui_lists') }}</span>
      <button :title="$t('lists__new_list_btn')" :aria-label="$t('lists__new_list_btn')" @click="startEdit()"><Plus /></button>
      <button :title="$t('lists__import')" :aria-label="$t('lists__import')" @click="handleImportList(defaultList, 0)"><Import /></button>
      <button :title="$t('list_update_modal__title')" :aria-label="$t('list_update_modal__title')" @click="isShowListUpdateModal = true"><RefreshCw /></button>
    </div>
    <input
      v-if="editingId != null" ref="editor" v-model="draft" :class="$style.input"
      :aria-label="$t(editingId ? 'lists__rename' : 'lists__new_list_btn')" :placeholder="$t('lists__new_list_input')"
      @keydown.stop @keydown.enter.stop="onEnter" @keyup.esc.stop="editingId = null" @blur="save"
    >
    <div :class="[$style.row, { [$style.selected]: listId == defaultList.id, [$style.target]: isShowMenu && menuId == defaultList.id }]" @contextmenu.prevent="openMenu($event, -2)">
      <router-link :to="link(defaultList)" :title="$t(defaultList.name)"><ListMusic /><span>{{ $t(defaultList.name) }}</span></router-link>
      <button v-if="!collapsed" :aria-label="$t(defaultList.name) + ' · ' + $t('action')" @click.stop="openMenu($event, -2)"><Ellipsis /></button>
    </div>
    <div ref="rows">
      <div
        v-for="(item, index) in userLists" :key="item.id"
        :class="[$style.row, { [$style.selected]: listId == item.id, [$style.target]: isShowMenu && menuId == item.id }]"
        @contextmenu.prevent="openMenu($event, index)"
      >
        <router-link :to="link(item)" :title="item.name" :draggable="false">
          <RefreshCw v-if="fetchingListStatus[item.id]" :class="$style.syncing" />
          <ListMusic v-else /><span>{{ item.name }}</span>
        </router-link>
        <button v-if="!collapsed" :aria-label="item.name + ' · ' + $t('action')" @click.stop="openMenu($event, index)"><Ellipsis /></button>
      </div>
    </div>
    <base-menu v-model="isShowMenu" :menus="menus" :xy="menuLocation" item-name="name" @menu-click="handleMenuClick" />
    <DuplicateMusicModal v-model:visible="isShowDuplicateMusicModal" :list-info="duplicateListInfo" />
    <ListSortModal v-model:visible="isShowListSortModal" :list-info="sortListInfo" />
    <ListUpdateModal v-model:visible="isShowListUpdateModal" />
  </section>
</template>

<script setup>
import { Plus, ListMusic, Ellipsis, Import, RefreshCw } from '@lucide/vue'
import { openUrl } from '@common/utils/electron'
import { computed, ref, watch } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import musicSdk from '@renderer/utils/musicSdk'
import { defaultList, fetchingListStatus, loveList, userLists } from '@renderer/store/list/state'
import { removeUserList } from '@renderer/store/list/action'
import { dialog } from '@renderer/plugins/Dialog'
import { saveListPrevSelectId } from '@renderer/utils/data'
import { useI18n } from '@renderer/plugins/i18n'
import DuplicateMusicModal from './components/DuplicateMusicModal.vue'
import ListSortModal from './components/ListSortModal.vue'
import ListUpdateModal from './components/ListUpdateModal.vue'
import useShare from './useShare'
import useMenu from './useMenu'
import useListUpdate from './useListUpdate'
import useSort from './useSort'
import useDrag from './useDarg'
import useEditList from './useEditList'
import useDuplicate from './useDuplicate'

const props = defineProps({ listId: { type: String, default: null }, collapsed: Boolean })
const emit = defineEmits(['expand'])
const router = useRouter()
const t = useI18n()
const rows = ref(null)
const canDrag = computed(() => !props.collapsed)
const link = list => ({ path: '/list', query: { id: list.id } })
const { handleImportList, handleExportList } = useShare()
const { isShowListUpdateModal, handleUpdateSourceList } = useListUpdate()
const { isShowListSortModal, sortListInfo, handleSortList } = useSort()
const { isShowDuplicateMusicModal, duplicateListInfo, handleDuplicateList } = useDuplicate()
const { editingId, draft, editor, edit, save } = useEditList()

watch(() => props.listId, id => {
  if (id) saveListPrevSelectId(id)
}, { immediate: true })

watch(() => userLists.findIndex(list => list.id == props.listId), index => {
  if (index >= 0) rows.value?.children[index]?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })

const startEdit = index => {
  if (props.collapsed) emit('expand')
  edit(index)
}
const onEnter = event => {
  if (!event.isComposing) event.target.blur()
}

const handleOpenSourceDetailPage = async(listInfo) => {
  const { source, sourceListId } = listInfo
  if (!sourceListId) return
  let url
  if (/board__/.test(sourceListId)) {
    const id = sourceListId.replace(/board__/, '')
    url = musicSdk[source].leaderboard.getDetailPageUrl?.(id.split('+')[0])
  } else if (musicSdk[source]?.songList?.getDetailPageUrl) {
    url = await musicSdk[source].songList.getDetailPageUrl(sourceListId)
  }
  if (!url) return
  void openUrl(url)
}

const handleRemove = async(list) => {
  if (!await dialog.confirm({
    message: t('lists__remove_tip', { name: list.name }),
    confirmButtonText: t('lists__remove_tip_button'),
  })) return
  await removeUserList([list.id])
  if (props.listId == list.id) await router.replace(link(defaultList))
}

const { menus, menuLocation, isShowMenu, showMenu, hideMenu, menuClick } = useMenu({
  handleImportList,
  handleExportList,
  handleUpdateSourceList,
  handleOpenSourceDetailPage,
  handleSortList,
  handleDuplicateList,
  handleRename: startEdit,
  handleRemove,
})
useDrag(rows, canDrag, hideMenu)

let menuIndex
const menuId = ref(null)
const openMenu = (event, index) => {
  if (event.type == 'click' && isShowMenu.value && menuIndex == index) {
    hideMenu()
    return
  }
  menuIndex = index
  menuId.value = index == -2 ? defaultList.id : index == -1 ? loveList.id : userLists[index]?.id
  showMenu(event, index)
}
const handleMenuClick = action => {
  if (menuIndex >= 0 && userLists[menuIndex]?.id != menuId.value) {
    isShowMenu.value = false
    return
  }
  menuClick(action, menuIndex)
}
defineExpose({ openMenu })
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.lists {
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 5px;
    border: none;
    background: transparent;
    color: inherit;
    font-size: 12px;
    border-radius: @form-radius;
    cursor: pointer;
    &:hover { background: var(--rail-hover, var(--color-primary-alpha-900)); }
    &[aria-pressed=true] { color: var(--moss-action); font-weight: 600; }
    svg { width: 16px; height: 16px; }
  }
}
.header, .row { display: flex; align-items: center; }
.header {
  gap: 2px;
  margin: 12px 4px 3px 8px;
  padding-top: 7px;
  border-top: var(--divider);
  font-size: 12px;
  span { flex: 1; min-width: 0; .mixin-ellipsis-1(); opacity: .68; }
  button svg { width: 15px; height: 15px; }
}
.input {
  box-sizing: border-box;
  width: 100%;
  font-size: 13px;
  margin: 3px 0;
  padding: 8px;
  border-radius: @form-radius;
  background: var(--rail-hover, var(--color-primary-alpha-900));
  border: 1px solid var(--moss-action);
  color: inherit;
}
.row {
  border-radius: @form-radius;
  a { min-width: 0; flex: 1; }
  button { margin-right: 3px; }
  &.selected {
    background: var(--rail-selected, var(--color-primary-alpha-900));
    font-weight: 600;
    svg { color: var(--moss-action); }
  }
}
.target { background: var(--rail-hover, var(--color-primary-alpha-900)); }
.syncing { animation: spin 1.2s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.ghost { opacity: .4; background: var(--rail-selected); }
.compact .header { margin: 10px 4px; padding: 0; span, button { display: none; } }
</style>
