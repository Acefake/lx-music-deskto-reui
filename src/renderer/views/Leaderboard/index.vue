<template>
  <div :class="$style.leaderboard">
    <div :class="$style.lists">
      <BoardList ref="boardListRef" :board-id="boardId" :list="list" @show-menu="$refs.musicListRef?.hideMenu()" />
    </div>
    <div :class="$style.list">
      <MusicList v-if="boardId" ref="musicListRef" :board-id="boardId" @show-menu="$refs.boardListRef?.hideMenu()" />
      <button v-else-if="failed" @click="load">{{ $t('reui_retry') }}</button>
      <ListLoading v-else />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, shallowRef, watch } from '@common/utils/vueTools'
import { useRoute } from '@common/utils/vueRouter'
import { getLeaderboardSetting, setLeaderboardSetting } from '@renderer/utils/data'
import { getMergedBoards } from '@renderer/store/leaderboard/action'
import ListLoading from '@renderer/components/material/ListLoading.vue'
import BoardList from './BoardList/index.vue'
import MusicList from './MusicList/index.vue'

const route = useRoute()
const musicListRef = ref(null)
const boardListRef = ref(null)
const list = shallowRef([])
const previous = ref('')
const failed = ref(false)
const boardId = computed(() => {
  const ids = String(route.query.boardId ?? previous.value).split('+')
  for (const board of list.value) {
    if (board.id.split('+').some(member => ids.includes(member))) return board.id
  }
  return list.value[0]?.id
})
const load = async() => {
  failed.value = false
  try {
    const [boards, setting] = await Promise.all([getMergedBoards(), getLeaderboardSetting()])
    previous.value = setting.boardId
    list.value = boards
    failed.value = !boards.length
  } catch {
    failed.value = true
  }
}
watch(boardId, id => {
  if (!id) return
  const primary = id.split('+')[0]
  void setLeaderboardSetting({ source: primary.split('__')[0], boardId: id })
})
void load()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.leaderboard {
  height: 100%;
  display: flex;
  position: relative;
}
.lists {
  border-radius: @radius-border;
  flex: none;
  width: @sidebar-width;
  display: flex;
  flex-flow: column nowrap;
}
.list {
  position: relative;
  overflow: hidden;
  height: 100%;
  flex: auto;
  display: flex;
  flex-flow: column nowrap;
  // .noItem {

  // }
}

</style>
