<template>
  <button
    type="button"
    :class="[$style.btn, { [$style.loved]: loved, [$style.hoverOnly]: hoverOnly }]"
    :disabled="!hasSong"
    :aria-pressed="loved"
    :aria-label="label"
    :title="label"
    @click.stop.prevent="handleToggle"
    @dblclick.stop
  >
    <Heart :size="size" :fill="loved ? 'currentColor' : 'none'" :stroke-width="1.9" />
  </button>
</template>

<script setup lang="ts">
import { Heart } from '@lucide/vue'
import { computed } from '@common/utils/vueTools'
import { useI18n } from '@renderer/plugins/i18n'
import { isLoved, resolveLoveMusicInfo, toggleLove, type LoveSongTarget } from '@renderer/core/loveList'

const props = withDefaults(defineProps<{
  song?: LoveSongTarget
  size?: number
  hoverOnly?: boolean
}>(), {
  song: null,
  size: 15,
  hoverOnly: false,
})

const t = useI18n()
const hasSong = computed(() => Boolean(resolveLoveMusicInfo(props.song)))
const loved = computed(() => isLoved(props.song))
const label = computed(() => t(loved.value ? 'setting__hot_key_player_music_unlove' : 'setting__hot_key_player_music_love'))

const handleToggle = () => {
  void toggleLove(props.song)
}
</script>

<style lang="less" module>
.btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  opacity: .56;
  cursor: pointer;
  transition: opacity .15s ease, color .15s ease, transform .15s ease, background-color .15s ease;

  &:hover:not(:disabled), &:focus-visible:not(:disabled) {
    opacity: 1;
    color: #e5484d !important;
    background: rgba(229, 72, 77, .1);
  }

  &:active:not(:disabled) {
    transform: scale(.9);
  }

  &:disabled {
    opacity: .28;
    cursor: default;
  }

  &.loved {
    opacity: 1;
    color: #e5484d !important;
  }

  &.hoverOnly:not(.loved) {
    opacity: 0;
  }

  :global(.list-item:hover) &.hoverOnly:not(.loved),
  :global(.track-row:hover) &.hoverOnly:not(.loved),
  &.hoverOnly:focus-visible {
    opacity: .56;

    &:hover {
      opacity: 1;
    }
  }
}
</style>
