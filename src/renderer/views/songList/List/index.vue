<template>
  <div :class="$style.container">
    <div :class="$style.header">
      <div :class="$style.left">
        <tag-list :tag-id="tagId" :sort-id="sortId" />
        <sort-tab :tag-id="tagId" :sort-id="sortId" />
      </div>
      <base-btn :class="$style.btn" outline min @click="visibleOpenSongListModal = true">{{ $t('songlist__import_input_show_btn') }}</base-btn>
      <base-btn :class="$style.btn" outline min @click="refresh">{{ $t('reui_retry') }}</base-btn>
    </div>
    <list-view :reload="reload" :tag-id="tagId" :sort-id="sortId" :page="page" />
    <open-list-modal v-model="visibleOpenSongListModal" :source-list="sourceList" />
  </div>
</template>

<script lang="ts">
import { computed, ref } from '@common/utils/vueTools'
import { getSongListSetting, setSongListSetting } from '@renderer/utils/data'
import TagList from './components/TagList.vue'
import SortTab from './components/SortTab.vue'
import OpenListModal from './components/OpenListModal.vue'
import ListView from './ListView.vue'
import { sources, listInfo, isVisibleListDetail } from '@renderer/store/songList/state'
import { sourceNames } from '@renderer/store'
import { getSortNames, loadTags, catalog } from '@renderer/store/songList/action'

const tagId = ref('')
const sortId = ref('all')
const page = ref(1)

interface Query {
  source?: string
  tagId?: string
  sortId?: string
  page?: string
}

const verifyQueryParams = async(to: { query: Query, path: string }, from: unknown, next: (route?: { path: string, query: Query }) => void) => {
  if (isVisibleListDetail.value) {
    next({ path: '/songList/detail', query: {} })
    return
  }
  let query = to.query
  if (query.source == null) {
    query = listInfo.key
      ? { source: 'all', tagId: listInfo.tagId, sortId: listInfo.sortId, page: String(listInfo.page) }
      : await getSongListSetting()
  }
  const merged = query.source == 'all'
  let tag = merged ? query.tagId ?? '' : ''
  let sort = merged ? query.sortId ?? 'all' : 'all'
  let number = merged ? Number(query.page) : 1
  if (!Number.isSafeInteger(number) || number < 1) number = 1
  if (tag) {
    if (!catalog().ids.has(tag)) await loadTags()
    if (!catalog().ids.has(tag)) {
      tag = ''
      number = 1
    }
  }
  if (sort != 'all' && !getSortNames(tag).includes(sort)) {
    sort = 'all'
    number = 1
  }
  const setting = { source: 'all', tagId: tag, sortId: sort }
  if (to.query.source != 'all' || to.query.tagId !== tag || to.query.sortId !== sort || to.query.page !== String(number)) {
    next({ path: to.path, query: { ...setting, page: String(number) } })
    return
  }
  tagId.value = tag
  sortId.value = sort
  page.value = number
  void setSongListSetting(setting)
  next()
}

export default {
  components: { TagList, SortTab, ListView, OpenListModal },
  beforeRouteEnter: verifyQueryParams,
  beforeRouteUpdate: verifyQueryParams,
  setup() {
    void loadTags()
    const sourceList = computed(() => sources.map(id => ({ id, name: sourceNames.value[id] })))
    const reload = ref(0)
    const refresh = async() => {
      const pending = loadTags()
      if (tagId.value) await pending
      reload.value++
    }
    return { tagId, sortId, page, sourceList, reload, refresh, visibleOpenSongListModal: ref(false) }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.container {
  height: 100%;
  display: flex;
  flex-flow: column nowrap;
  position: relative;
}
.header {
  flex: none;
  width: 100%;
  display: flex;
  flex-flow: row nowrap;
  // padding-right: 5px;
  // box-sizing: border-box;
  padding-bottom: 5px;
}
.left {
  flex: auto;
  min-width: 0;
  display: flex;
  flex-flow: row nowrap;
}

.btn {
  color: var(--color-font);
  transition: color @transition-fast;
  background: none !important;
  &:hover {
    color: var(--color-primary-font-hover);
  }
}
</style>
