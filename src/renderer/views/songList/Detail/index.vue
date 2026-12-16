<template>
  <div :class="$style.container">
    <div :class="$style.songListHeader">
      <div class="cover-art" :class="$style.songListHeaderLeft" :style="{ backgroundImage: 'url('+(picUrl || (current ? listDetailInfo.info.img : ''))+')' }">
        <common-playlist-play v-if="!unavailable" :item="listDetailInfo" />
      </div>
      <div :class="$style.details">
        <div v-if="current" :class="$style.heading">
          <h3 :title="listDetailInfo.info.name">{{ listDetailInfo.info.name }}</h3>
          <span v-if="listDetailInfo.total">{{ $t('list__track_count', { count: listDetailInfo.total }) }}</span>
        </div>
        <p v-if="current && listDetailInfo.info.desc" :title="listDetailInfo.info.desc">{{ listDetailInfo.info.desc }}</p>
        <div :class="$style.actions">
          <button type="button" :class="$style.primary" :disabled="unavailable" @click="playAll">
            <Play :size="14" fill="currentColor" aria-hidden="true" />
            {{ $t('list__play_all') }}
          </button>
          <button
            type="button" :class="collected && $style.saved"
            :disabled="unavailable || collecting" :aria-busy="collecting"
            :aria-label="collected && !collecting ? $t('list__uncollect') : undefined"
            @click="toggleSongListCollection(listDetailInfo.id, listDetailInfo.source, listDetailInfo.info.name)"
          >
            <LoaderCircle v-if="collecting" :size="15" :class="$style.spinner" aria-hidden="true" />
            <Heart v-else :size="15" :fill="collected ? 'currentColor' : 'none'" aria-hidden="true" />
            <span v-if="collecting">{{ $t('loading') }}</span>
            <span v-else-if="collected" :class="$style.savedLabel">
              <span>{{ $t('list__collected') }}</span>
              <span>{{ $t('list__uncollect') }}</span>
            </span>
            <span v-else>{{ $t('list__collect') }}</span>
          </button>
        </div>
      </div>
      <button type="button" :class="$style.back" :title="$t('back')" :aria-label="$t('back')" @click="handleBack">
        <ArrowLeft :size="18" aria-hidden="true" />
      </button>
    </div>
    <div :class="$style.list">
      <material-online-list
        ref="listRef"
        :page="listDetailInfo.page"
        :limit="listDetailInfo.limit"
        :total="listDetailInfo.total"
        :list="listDetailInfo.list"
        :no-item="listDetailInfo.noItemLabel"
        @play-list="handlePlayList"
        @toggle-page="togglePage"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { ArrowLeft, Heart, LoaderCircle, Play } from '@lucide/vue'
import { dialog } from '@renderer/plugins/Dialog'
import { computed, ref, watch } from '@common/utils/vueTools'
import { listDetailInfo } from '@renderer/store/songList/state'
import { setVisibleListDetail } from '@renderer/store/songList/action'
import { useRouter } from '@common/utils/vueRouter'
import { isCollected, isCollecting, playSongListDetail, toggleSongListCollection } from './action'
import useList from './useList'
import useKeyBack from './useKeyBack'


const source = ref<LX.OnlineSource>('kw')
const id = ref<string>('')
const page = ref<number>(1)
const picUrl = ref<string>('')
const refresh = ref<boolean>(false)


interface Query {
  source?: string
  id?: string
  page?: string
  picUrl?: string
  refresh?: 'true'
  fromName?: string
}

const verifyQueryParams = async function(this: any, to: { query: Query, path: string }, from: any, next: (route?: { path: string, query: Query }) => void) {
  let _source = to.query.source
  let _id = to.query.id
  let _page: string | undefined = to.query.page
  let _picUrl: string | undefined = to.query.picUrl
  let _refresh: 'true' | undefined = to.query.refresh

  if (_source == null || _id == null) {
    if (listDetailInfo.key) {
      _source = listDetailInfo.source
      _id = listDetailInfo.id
      _page = listDetailInfo.page.toString()
      _picUrl = listDetailInfo.info.img
    } else {
      setVisibleListDetail(false)
      next({ path: '/songList/list', query: {} })
      return
    }

    next({
      path: to.path,
      query: { ...to.query, source: _source, id: _id, page: _page, picUrl: _picUrl, refresh: _refresh },
    })
    return
  }
  next()
  setVisibleListDetail(true)
  source.value = _source as LX.OnlineSource
  id.value = _id
  page.value = _page ? parseInt(_page) : 1
  picUrl.value = _picUrl ?? ''
  refresh.value = _refresh ? _refresh == 'true' : false
  if (to.query.fromName) window.lx.songListInfo.fromName = to.query.fromName
}


export default {
  components: { ArrowLeft, Heart, LoaderCircle, Play },
  beforeRouteEnter: verifyQueryParams,
  beforeRouteUpdate: verifyQueryParams,
  setup() {
    const router = useRouter()

    const {
      listRef,
      listDetailInfo,
      getListData,
      handlePlayList,
    } = useList()


    const current = computed(() => !!id.value && id.value === listDetailInfo.id && source.value === listDetailInfo.source)
    const unavailable = computed(() => !current.value || !!listDetailInfo.noItemLabel)
    const collected = computed(() => isCollected(id.value, source.value))
    const collecting = computed(() => isCollecting(id.value, source.value))
    const playAll = async() => {
      const { id, source, list, page } = listDetailInfo
      try {
        await playSongListDetail(id, source, page === 1 ? list : undefined)
      } catch {
        void dialog({ message: window.i18n.t('list__load_failed') })
      }
    }

    const togglePage = (page: number) => {
      void getListData(source.value, id.value, page, refresh.value)
    }

    const handleBack = () => {
      setVisibleListDetail(false)
      if (window.lx.songListInfo.fromName) void router.replace({ name: window.lx.songListInfo.fromName })
      else router.back()
    }

    useKeyBack(handleBack)

    watch([source, id, page, refresh], async([_source, _id, _page, _refresh]) => {
      if (!_source || !_id) return router.replace({ path: '/songList/list' })
      // console.log(_source, _id, _page, _refresh, picUrl.value)
      // source.value = _source
      // id.value = _id
      // refresh.value = _refresh
      // page.value = _page ?? 1
      void getListData(_source, _id, _page, _refresh)
    }, {
      immediate: true,
    })

    return {
      source,
      id,
      page,
      picUrl,
      listDetailInfo,
      listRef,
      togglePage,
      toggleSongListCollection,
      current,
      unavailable,
      collected,
      collecting,
      playAll,
      handlePlayList,
      handleBack,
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

.songListHeader {
  flex: none;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 0 15px 14px 6px;

  button:focus-visible {
    outline: 2px solid var(--moss-action, var(--color-primary));
    outline-offset: 2px;
  }
}
.songListHeaderLeft {
  flex: none;
  width: 88px;
  height: 88px;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  background: var(--color-button-background) center / cover;
}
.details {
  flex: 1;
  min-width: 0;
  min-height: 88px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4px;
  color: var(--color-font);

  p {
    .mixin-ellipsis-1();
    color: var(--color-font-label);
    font-size: 12px;
    line-height: 18px;
    margin-bottom: 4px;
  }
}
.heading {
  display: flex;
  align-items: baseline;
  gap: 4px 10px;
  h3 {
    .mixin-ellipsis-1();
    min-width: 0;
    font-size: 19px;
    line-height: 26px;
    font-weight: 700;
  }
  span {
    flex: none;
    font-size: 12px;
    color: var(--color-font-label);
  }
}
.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.actions button, button.back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border: 1px solid color-mix(in srgb, var(--color-font) 20%, transparent);
  border-radius: 8px;
  color: var(--color-font);
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color .16s, filter .16s;
  &:hover { background: var(--color-button-background-hover); }
  &:disabled { opacity: .55; cursor: default; }
}
button.back {
  flex: none;
  width: 32px;
  padding: 0;
  border: 0;
}
.actions button.primary {
  color: var(--feature-action, #111);
  background: var(--moss-action, var(--color-primary));
  border-color: transparent;
  font-weight: 600;
  &:enabled:hover { filter: brightness(.9); }
}
.actions button.saved {
  border-color: color-mix(in srgb, #ef4555 38%, transparent);
  svg { color: #ef4555; }
  &:enabled:is(:hover, :focus-visible) .savedLabel {
    span:first-child { visibility: hidden; }
    span:last-child { visibility: visible; }
  }
}
.savedLabel {
  display: grid;
  span { grid-area: 1 / 1; }
  span:last-child { visibility: hidden; }
}
@media (max-width: 620px) {
  .heading { flex-wrap: wrap; }
  .songListHeader { gap: 10px; }
}
@media (prefers-reduced-motion: no-preference) {
  .spinner { animation: spin 1s linear infinite; }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.list {
  position: relative;
  width: 100%;
  min-height: 0;
  flex: auto;
  height: 100%;
}
</style>

