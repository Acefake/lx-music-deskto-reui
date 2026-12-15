<template>
  <button type="button" :class="$style.play" :aria-label="$t('reui_play_list')" :disabled="busy" @click.stop.prevent="play">
    <LoaderCircle v-if="busy" :size="22" /><Play v-else :size="22" fill="currentColor" />
  </button>
</template>

<script setup>
import { Play, LoaderCircle } from '@lucide/vue'
import { ref } from '@common/utils/vueTools'
import { playSongListDetail } from '@renderer/views/songList/Detail/action'
import { dialog } from '@renderer/plugins/Dialog'

const props = defineProps({ item: { type: Object, required: true } })
const busy = ref(false)
const play = async() => {
  if (busy.value) return
  busy.value = true
  try {
    await playSongListDetail(props.item.id, props.item.source)
  } catch {
    void dialog({ message: window.i18n.t('list__load_failed') })
  } finally {
    busy.value = false
  }
}
</script>

<style lang="less" module>
button.play {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 0;
  color: #fff;
  background: #0007;
  backdrop-filter: blur(10px);
  cursor: pointer;
  opacity: 0;
  transition: opacity .18s ease;
  :global(.cover-art:hover) &, &:focus-visible, &:disabled { opacity: 1; color: #fff; }
}
</style>
