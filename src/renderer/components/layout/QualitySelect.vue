<template>
  <span :class="$style.wrap">
    <button
      ref="trigger" type="button" :class="[$style.quality, { [$style.hires]: hires }]"
      :aria-label="title" :title="title" :disabled="!options.length" aria-haspopup="dialog" @click="position"
    >
      <AudioLines v-if="hires" :size="11" :stroke-width="2.5" />
      {{ playback ? streamQuality?.label ?? $t('stream_quality') : formatQuality(preferred) }}
    </button>
    <dialog ref="menu" :class="$style.menu" :aria-label="$t('preferred_quality')" @click.self="dismiss" @keydown.esc.stop.prevent="dismiss">
      <div v-if="playback" :class="$style.caption">
        <div v-if="streamQuality">{{ streamQuality.title }}</div>
        {{ $t('preferred_quality') }}
      </div>
      <button v-if="!options.includes(preferred)" type="button" aria-pressed="true" disabled>
        {{ formatQuality(preferred) }} · {{ $t('download__not_available_tip') }}
      </button>
      <button v-for="item in options" :key="item" type="button" :aria-pressed="preferred == item" @click="choose(item)">
        {{ formatQuality(item) }}<Check v-if="preferred == item" :size="14" />
      </button>
    </dialog>
  </span>
</template>

<script setup>
import { AudioLines, Check } from '@lucide/vue'
import { computed, ref } from '@common/utils/vueTools'
import { streamQuality } from '@renderer/store/player/state'
import { qualityList } from '@renderer/store'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { TRY_QUALITYS_LIST } from '@renderer/core/music/utils'

const props = defineProps({ playback: Boolean })
const formatQuality = level => ({ flac: 'FLAC', flac24bit: 'FLAC 24bit' })[level] ?? level
const hires = computed(() => props.playback && streamQuality.value?.bits >= 24)
const levels = ['128k', ...[...TRY_QUALITYS_LIST].reverse()]
const options = computed(() => levels.filter(level => Object.values(qualityList.value).some(list => list?.includes(level))))
const preferred = computed(() => appSetting['player.playQuality'])
const title = computed(() => {
  const preference = window.i18n.t('preferred_quality') + ' · ' + (formatQuality(preferred.value) ?? '—')
  return props.playback && streamQuality.value ? streamQuality.value.title + ' / ' + preference : preference
})
const trigger = ref(null)
const menu = ref(null)
const position = () => {
  const el = menu.value
  const rect = trigger.value.getBoundingClientRect()
  el.showModal()
  el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, rect.left + (rect.width - el.offsetWidth) / 2)) + 'px'
  el.style.top = (rect.top >= el.offsetHeight + 16 ? rect.top - el.offsetHeight - 8 : rect.bottom + 8) + 'px'
  el.querySelector('[aria-pressed=true]:enabled')?.focus()
}
const choose = item => {
  updateSetting({ 'player.playQuality': item })
  dismiss()
}
const dismiss = () => {
  menu.value.close()
  trigger.value.focus()
}
</script>

<style module lang="less">
.wrap { flex: none; display: inline-flex; }
.wrap .quality {
  color: #111; background: #fff; font: 650 11px/1 system-ui;
  border: 1px solid #0002; border-radius: 5px; padding: 0 5px;
  display: inline-flex; align-items: center; gap: 3px; white-space: nowrap;
  height: 18px; cursor: pointer; width: auto;
  &:hover { color: #111; }
  &.hires {
    color: #283617; background: linear-gradient(115deg, #dfedb7, #bdd28a 58%, #e2edbd);
    box-shadow: inset 0 1px 0 #ffffff80, inset 0 0 0 1px #62744340, 0 1px 3px #26341518;
  }
}
.caption {
  padding: 6px 10px; font-size: 12px; opacity: .72;
  div { margin-bottom: 6px; white-space: nowrap; }
}
.menu {
  position: fixed; inset: auto; margin: 0; padding: 5px;
  border: var(--divider); border-radius: 14px;
  color: var(--color-font); background: var(--panel-glass); background: color-mix(in srgb, var(--panel-glass) 72%, transparent);
  box-shadow: inset 0 1px #fff2, 0 8px 28px #0003;
  backdrop-filter: blur(28px) saturate(155%);
  -webkit-app-region: no-drag;
  &::backdrop { background: transparent; }
  &[open] { animation: rise .16s ease-out; }
  button {
    display: flex; align-items: center; justify-content: space-between;
    min-width: 100px; width: 100%; background: transparent; color: inherit;
    padding: 8px 10px; border: none; border-radius: 9px; cursor: pointer;
    &:disabled { opacity: .6; cursor: default; }
    &:hover, &:focus-visible { background: var(--rail-hover); }
    &[aria-pressed=true] { background: var(--rail-selected); font-weight: 600; }
  }
}
@keyframes rise {
  from { opacity: 0; transform: translateY(5px) scale(.96); }
}
@media (prefers-reduced-motion: reduce) {
  .menu[open] { animation: none; }
}
</style>
