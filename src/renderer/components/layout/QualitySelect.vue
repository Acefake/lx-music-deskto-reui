<template>
  <span :class="$style.wrap">
    <button
      ref="trigger" type="button" :class="[$style.quality, { [$style.lossless]: lossless, [$style.hires]: hires }]"
      :aria-label="title" :title="title" :disabled="!canSelect" aria-haspopup="dialog" @click="position"
    >
      <AudioLines v-if="hires || lossless" :size="11" :stroke-width="2.4" />
      {{ buttonLabel }}
    </button>
    <dialog ref="menu" :class="$style.menu" :aria-label="$t('preferred_quality')" @click.self="dismiss" @keydown.esc.stop.prevent="dismiss">
      <button v-if="!playback && !options.includes(preferred)" type="button" aria-pressed="true" disabled>
        {{ formatQuality(preferred) }} · {{ $t('download__not_available_tip') }}
      </button>
      <button v-for="item in options" :key="item" type="button" :aria-pressed="selectedQuality == item" @click="choose(item)">
        {{ formatQuality(item) }}<Check v-if="selectedQuality == item" :size="14" />
      </button>
    </dialog>
  </span>
</template>

<script setup>
import { AudioLines, Check } from '@lucide/vue'
import { computed, ref, watch } from '@common/utils/vueTools'
import { isPlay, playMusicInfo, streamQuality } from '@renderer/store/player/state'
import { apiSource, qualityList } from '@renderer/store'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { getPlayQuality } from '@renderer/core/music/utils'

const props = defineProps({ playback: Boolean })
const QUALITY_ORDER = ['128k', '192k', '320k', 'ape', 'wav', 'flac', 'flac24bit', 'hires', 'atmos', 'atmos_plus', 'master']
const QUALITY_LABELS = {
  flac: 'FLAC',
  flac24bit: 'FLAC 24bit',
  ape: 'APE',
  wav: 'WAV',
  hires: 'Hi-Res',
  atmos: 'Atmos',
  atmos_plus: 'Atmos+',
  master: 'Master',
}
const formatQuality = level => QUALITY_LABELS[level] ?? level
const sortQualities = list => {
  const unique = [...new Set(list.filter(Boolean))]
  return unique.sort((a, b) => {
    const ai = QUALITY_ORDER.indexOf(a)
    const bi = QUALITY_ORDER.indexOf(b)
    if (ai !== -1 && bi !== -1) return ai - bi
    if (ai !== -1) return -1
    if (bi !== -1) return 1
    return 0
  })
}
const LOSSLESS_QUALITIES = new Set(['flac', 'ape', 'wav'])
const HIRES_QUALITIES = new Set(['flac24bit', 'hires', 'atmos', 'atmos_plus', 'master'])
const preferred = computed(() => appSetting['player.playQuality'])
const onlineTrack = computed(() => {
  const track = playMusicInfo.musicInfo
  if (!track || 'progress' in track || track.source == 'local') return null
  return track.meta.toggleMusicInfo ?? track
})
const options = computed(() => {
  if (!props.playback) {
    return sortQualities(Object.values(qualityList.value).flatMap(list => list ?? []))
  }
  const target = onlineTrack.value
  if (!target) return []
  const sourceList = qualityList.value[target.source] ?? []
  if (!sourceList.length) return []
  const canProbe = apiSource.value == 'temp' && (target.source == 'wy' || target.source == 'kw')
  const trackQualities = target.meta?._qualitys
  const hasTrackQualities = Boolean(trackQualities && Object.keys(trackQualities).length)
  if (!canProbe && hasTrackQualities) {
    const matched = sourceList.filter(level => Boolean(trackQualities[level]))
    if (matched.length) return sortQualities(matched)
  }
  return sortQualities(sourceList)
})
const activeQuality = computed(() => {
  if (!props.playback) return preferred.value
  const track = playMusicInfo.musicInfo
  if (!track) return null
  if ('progress' in track) return track.metadata.quality
  if (track.source == 'local') return null
  const target = onlineTrack.value
  if (!target || (!isPlay.value && !streamQuality.value)) return null
  return getPlayQuality(preferred.value, target)
})
const selectedQuality = computed(() => (props.playback ? activeQuality.value : preferred.value))
const lossless = computed(() => {
  const q = selectedQuality.value
  return Boolean(q && LOSSLESS_QUALITIES.has(q))
})
const hires = computed(() => {
  const q = selectedQuality.value
  if (q && HIRES_QUALITIES.has(q)) return true
  if (!props.playback) return false
  return Boolean(playMusicInfo.musicInfo && !onlineTrack.value && streamQuality.value?.bits >= 24)
})
const buttonLabel = computed(() => {
  if (!props.playback) return formatQuality(preferred.value)
  if (activeQuality.value) return formatQuality(activeQuality.value)
  return streamQuality.value?.label ?? window.i18n.t('stream_quality')
})
const canSelect = computed(() => {
  if (!props.playback) return options.value.length > 0
  return Boolean(onlineTrack.value && (isPlay.value || streamQuality.value) && options.value.length > 1)
})
const title = computed(() => {
  const preference = window.i18n.t('preferred_quality') + ' · ' + (formatQuality(preferred.value) ?? '—')
  return props.playback && streamQuality.value ? streamQuality.value.title + ' / ' + preference : preference
})
const trigger = ref(null)
const menu = ref(null)
const position = () => {
  if (!canSelect.value) return
  const el = menu.value
  const rect = trigger.value.getBoundingClientRect()
  el.showModal()
  el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, rect.left + (rect.width - el.offsetWidth) / 2)) + 'px'
  el.style.top = (rect.top >= el.offsetHeight + 16 ? rect.top - el.offsetHeight - 8 : rect.bottom + 8) + 'px'
  el.querySelector('[aria-pressed=true]:enabled')?.focus()
}
watch(canSelect, enabled => {
  if (!enabled && menu.value?.open) menu.value.close()
})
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
  color: var(--color-font);
  background: var(--glass-surface, var(--color-primary-alpha-900));
  background: color-mix(in srgb, var(--color-font) 9%, transparent);
  font: 600 11px/1 system-ui;
  letter-spacing: .02em;
  border: 1px solid color-mix(in srgb, var(--color-font) 15%, transparent);
  border-radius: 6px;
  padding: 0 7px;
  display: inline-flex;
  align-items: center;
  gap: 3.5px;
  white-space: nowrap;
  height: 20px;
  cursor: pointer;
  width: auto;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .12);
  transition: background-color .16s ease, border-color .16s ease, color .16s ease, box-shadow .16s ease;

  &:not(:disabled):hover {
    color: var(--color-font);
    background: color-mix(in srgb, var(--color-font) 15%, transparent);
    border-color: color-mix(in srgb, var(--color-font) 24%, transparent);
  }

  &:disabled {
    opacity: .48;
    cursor: default;
  }

  &.lossless {
    color: var(--moss-action, var(--color-primary));
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 14%, transparent);
    border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 34%, transparent);
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, var(--moss-action, var(--color-primary)) 22%, transparent),
      0 1px 4px rgba(0, 0, 0, .08);

    &:not(:disabled):hover {
      color: var(--moss-action, var(--color-primary));
      background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 21%, transparent);
      border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 48%, transparent);
    }
  }

  &.hires {
    color: #243314;
    border-color: rgba(98, 116, 67, .35);
    background: linear-gradient(120deg, #e5f1c1, #c1d68e 56%, #e7f2c5);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, .65),
      0 2px 6px rgba(38, 52, 21, .18);

    &:not(:disabled):hover {
      color: #1c290f;
      background: linear-gradient(120deg, #ecf5cc, #cae098 56%, #edf6d0);
      border-color: rgba(98, 116, 67, .5);
    }
  }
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
