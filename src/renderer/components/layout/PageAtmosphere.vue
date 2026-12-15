<template>
  <div :class="[$style.ambient, { [$style.focus]: focus, [$style.paper]: isPaper }]" :style="{ '--glow': glow }" aria-hidden="true">
    <transition name="cover-fade">
      <img v-if="cover" :key="cover" :src="cover" alt="" @error="$event.target.hidden = true">
    </transition>
  </div>
</template>

<script setup>
import { computed, ref, watch } from '@common/utils/vueTools'
import { useRoute } from '@common/utils/vueRouter'
import { themeId } from '@renderer/store'
import { getListMusics } from '@renderer/store/list/action'
import { getPicPath } from '@renderer/core/music'
import { listDetailInfo as board } from '@renderer/store/leaderboard/state'
import { musicInfo } from '@renderer/store/player/state'
import { listDetailInfo, listInfo } from '@renderer/store/songList/state'
import artwork from '../../assets/moss.png'

const props = defineProps({ focus: Boolean })
const route = useRoute()
const isPaper = computed(() => themeId.value == 'paper')
const firstCover = ref('')
watch(() => {
  if (props.focus) return null
  if (route.name == 'List') return route.query.id
  if (route.name == 'Leaderboard') return board.list[0]
  return null
}, (target, _, cleanup) => {
  firstCover.value = ''
  if (!target) return
  let revision = 0
  const load = async() => {
    const current = ++revision
    try {
      const song = typeof target == 'string' ? (await getListMusics(target))[0] : target
      if (current != revision) return
      const pic = song ? await getPicPath({ musicInfo: song }) : ''
      if (current == revision) firstCover.value = pic ?? ''
    } catch {
      if (current == revision) firstCover.value = ''
    }
  }
  const refresh = ids => {
    if (ids.includes(target)) void load()
  }
  if (typeof target == 'string') window.app_event.on('myListUpdate', refresh)
  cleanup(() => {
    revision++
    if (typeof target == 'string') window.app_event.off('myListUpdate', refresh)
  })
  void load()
}, { immediate: true })
const colors = {
  Explore: 'rgba(70, 180, 160, .25)',
  List: 'rgba(190, 95, 150, .25)',
  Leaderboard: 'rgba(125, 105, 215, .25)',
  SongList: 'rgba(80, 130, 220, .25)',
}
const glow = computed(() => props.focus ? 'transparent' : colors[route.name] ?? 'transparent')
const cover = computed(() => {
  if (props.focus) return musicInfo.pic
  if (route.name == 'SongList') return listInfo.list[0]?.img
  if (route.name == 'Leaderboard' || route.name == 'List') return firstCover.value.length ? firstCover.value : musicInfo.pic
  if (route.name == 'SongListDetail') return route.query.picUrl ?? listDetailInfo.info.img
  if (route.name == 'Explore') return musicInfo.pic ?? artwork
  return null
})
</script>

<style lang="less" module>
.ambient {
  position: absolute;
  inset: 0 0 auto;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(#000, rgba(0, 0, 0, .55) 55%, rgba(0, 0, 0, .75));
  img {
    position: absolute;
    inset: -80px;
    width: calc(100% + 160px);
    height: calc(100% + 160px);
    object-fit: cover;
    filter: blur(90px) saturate(1.7) brightness(.48);
    opacity: .75;
  }
  &:after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(70% 90% at 18% -10%, var(--glow), transparent 70%),
      linear-gradient(rgba(0, 0, 0, .15), rgba(0, 0, 0, .55));
  }
}
.paper {
  img { filter: blur(90px); opacity: .055; }
  &:after { background: transparent; }
  &.focus img { opacity: .32; }
}
.focus { height: 100%; mask-image: none; z-index: -1; }
.ambient :global(.cover-fade-enter-active), .ambient :global(.cover-fade-leave-active) { transition: opacity .4s ease; }
.ambient :global(.cover-fade-enter-from), .ambient :global(.cover-fade-leave-to) { opacity: 0; }
@media (prefers-reduced-transparency: reduce) {
  .ambient { display: none; }
}
</style>
