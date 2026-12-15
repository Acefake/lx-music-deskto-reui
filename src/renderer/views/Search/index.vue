<template>
  <div :class="$style.container">
    <div :class="$style.header">
      <button :class="$style.back" @click="returnToBrowse">← {{ $t('back') }}</button>
      <base-tab v-model="source" :list="sources" @change="handleSourceChange" />
      <base-tab v-model="searchType" :list="searchTypes" @change="handleTypeChange" />
    </div>
    <div v-if="emptyAggregate" :class="$style.empty">
      <span v-if="page > 1">{{ $t('no_item') }}</span>
      <button :class="$style.back" @click="retry">{{ $t('reui_retry') }}</button>
    </div>
    <div :class="$style.main">
      <song-list-list v-if="searchType == 'songlist'" v-show="searchText" :page="page" :source-id="source" />
      <music-list v-else v-show="searchText" :page="page" :source-id="source" />
      <blank-view :visible="!searchText" :source="source" />
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter } from '@common/utils/vueRouter'
import { searchText } from '@renderer/store/search/state'
import { getSearchSetting, setSearchSetting } from '@renderer/utils/data'
import * as songLists from '@renderer/store/search/songlist'
import * as music from '@renderer/store/search/music'

import MusicList from './MusicList/index.vue'
import SongListList from './SongListList/index.vue'
import BlankView from './components/BlankView.vue'
import { computed, ref } from '@common/utils/vueTools'
import { sourceNames } from '@renderer/store'

const source = ref('kw')
const searchType = ref(null)
const page = ref(1)

let browsePath = '/explore'
const verifyQueryParams = async(to, from, next) => {
  if (from.name && from.name != 'Search') {
    const returning = from.name == 'Artist' && window.history.state?.current == to.fullPath
    if (!returning) browsePath = from.fullPath
  }
  let _source = to.query.source
  let _type = to.query.type
  let _page = to.query.page

  if (_source == null || _type == null) {
    const setting = await getSearchSetting()
    _source ??= 'all'
    _type ??= setting.type

    next({
      path: to.path,
      query: { ...to.query, source: _source, type: _type, page: _page },
    })
    return
  }
  source.value = _source
  searchType.value = _type

  if (_page) page.value = parseInt(_page)

  if (to.query.text != null) {
    searchText.value = to.query.text
    if (!_page) page.value = 1
  }
  next()
  void setSearchSetting({ source: _source, type: _type })
}

export default {
  components: {
    MusicList,
    SongListList,
    BlankView,
  },
  beforeRouteEnter: verifyQueryParams,
  beforeRouteUpdate: verifyQueryParams,
  setup() {
    const route = useRoute()
    const router = useRouter()

    const sources = ['all', ...music.sources.filter(id => id != 'all')].map(id => {
      return {
        id,
        label: id == 'all' ? window.i18n.t('source_all') : sourceNames.value[id],
      }
    })
    const handleSourceChange = (id) => {
      void router.replace({
        path: route.path,
        query: {
          ...route.query,
          source: id,
          page: 1,
        },
      })
    }

    const searchTypes = computed(() => {
      return [
        { label: window.i18n.t('search__type_music'), id: 'music' },
        { label: window.i18n.t('search__type_songlist'), id: 'songlist' },
      ]
    })
    const handleTypeChange = (type) => {
      void router.replace({
        path: route.path,
        query: {
          ...route.query,
          type,
          page: 1,
        },
      })
    }


    return {
      emptyAggregate: computed(() => {
        const info = (searchType.value == 'songlist' ? songLists : music).listInfos.all
        return source.value == 'all' && searchText.value && info.page == page.value &&
          !info.list.length && info.noItemLabel != window.i18n.t('list__loading')
      }),
      retry: () => {
        const store = searchType.value == 'songlist' ? songLists : music
        void store.search(searchText.value, page.value, 'all')
      },
      returnToBrowse: () => {
        if (window.history.state?.back == browsePath) router.back()
        else void router.replace(browsePath)
      },
      sources,
      source,
      handleSourceChange,
      searchTypes,
      searchType,
      handleTypeChange,
      page,
      searchText,
    }
  },
}


</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.container {
  display: flex;
  flex-flow: column nowrap;
}

.header {
  align-items: center;
  padding: 0 12px;
  flex: none;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
}

.back {
  background: var(--color-primary-alpha-900);
  color: var(--color-primary);
  border-radius: @radius-pill;
  padding: 6px 12px;
  cursor: pointer;
}

.empty { display: flex; gap: 12px; justify-content: center; align-items: center; padding: 10px; }
.main {
  position: relative;
  flex: auto;
  // min-height: 0;
}
</style>
