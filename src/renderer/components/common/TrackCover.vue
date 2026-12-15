<template>
  <button ref="root" type="button" ignore-tip :class="[$style.cover, { [$style.current]: song.id == musicInfo.id }]" :aria-label="$t('player__play') + ' ' + song.name" @click.stop="$emit('play')" @dblclick.stop>
    <Music2 :size="16" />
    <img v-if="src" :key="src" :src="src" alt="" draggable="false" decoding="async" @load="show" @error="hide">
    <span :class="$style.overlay"><Play :size="15" fill="currentColor" /></span>
  </button>
</template>

<script setup>
import { Music2, Play } from '@lucide/vue'
import { ref, watch, onMounted, onBeforeUnmount } from '@common/utils/vueTools'
import { getPicUrl } from '@renderer/core/music/online'
import { musicInfo } from '@renderer/store/player/state'

defineEmits(['play'])
const props = defineProps({ song: { type: Object, required: true } })
const root = ref(null)
const visible = ref(false)
const src = ref('')
const observer = new IntersectionObserver(([entry]) => { visible.value = entry.isIntersecting })
onMounted(() => { observer.observe(root.value) })
onBeforeUnmount(() => { observer.disconnect() })

const show = event => { event.target.style.opacity = '1' }
const hide = event => { event.target.style.opacity = '0' }

watch([visible, () => props.song, () => props.song.id == musicInfo.id ? musicInfo.pic : null], ([inView, song, playingCover], _, cleanup) => {
  src.value = ''
  if (!inView) return
  const url = playingCover ?? song.meta.picUrl
  if (url) {
    src.value = url
    return
  }
  let cancelled = false
  const timer = setTimeout(() => {
    const request = song.source == 'local'
      ? window.lx.worker.main.getMusicFilePic(song.meta.filePath)
      : getPicUrl({ musicInfo: song, isRefresh: false, allowToggleSource: false })
    void request.then(pic => {
      if (!cancelled && pic) src.value = pic
    }).catch(() => {})
  }, 160)
  cleanup(() => {
    cancelled = true
    clearTimeout(timer)
  })
})
</script>

<style lang="less" module>
button.cover {
  display: grid;
  place-items: center;
  position: relative;
  flex: none;
  width: 30px;
  height: 30px;
  margin-right: 9px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--color-primary-alpha-900);
  color: var(--color-font-label);
  cursor: pointer;
  border: none;
  padding: 0;
  &.current { outline: 2px solid var(--moss-action); outline-offset: -2px; }
  .overlay {
    display: grid;
    place-items: center;
    position: absolute;
    inset: 0;
    background: #0006;
    color: white;
    opacity: 0;
    transition: opacity .15s ease;
  }
  &:hover .overlay, &:focus-visible .overlay, :global(.list-item:hover) & .overlay, :global(.track-row:hover) & .overlay { opacity: 1; }
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
}
</style>
