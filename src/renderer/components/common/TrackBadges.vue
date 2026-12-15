<template>
  <span v-if="badge == 'hires'" class="no-select badge badge-hires">{{ $t('tag__lossless_24bit') }}</span>
  <span v-else-if="badge == 'lossless'" class="no-select badge badge-theme-primary">{{ $t('tag__lossless') }}</span>
  <span v-else-if="badge == 'hq'" class="no-select badge badge-theme-secondary">{{ $t('tag__high_quality') }}</span>
  <span
    v-if="showSource && source"
    class="no-select"
    :class="sourceLogo || source === 'local' ? $style.sourceLogo : 'badge badge-theme-tertiary'"
    :title="sourceLabel"
    :aria-label="sourceLabel"
  >
    <img v-if="sourceLogo" :src="sourceLogo" :alt="sourceLabel" draggable="false">
    <Folder v-else-if="source === 'local'" :size="14" :stroke-width="2" aria-hidden="true" />
    <template v-else>{{ source }}</template>
  </span>
</template>

<script setup lang="ts">
import { Folder } from '@lucide/vue'
import { computed } from '@common/utils/vueTools'
import { useI18n } from '@renderer/plugins/i18n'
import { qualityList } from '@renderer/store'
import wyLogo from '@renderer/assets/images/sources/wy.png'
import txLogo from '@renderer/assets/images/sources/tx.png'
import kgLogo from '@renderer/assets/images/sources/kg.png'
import kwLogo from '@renderer/assets/images/sources/kw.png'
import mgLogo from '@renderer/assets/images/sources/mg.png'

const SOURCE_LOGOS: Record<string, string> = {
  wy: wyLogo,
  tx: txLogo,
  kg: kgLogo,
  kw: kwLogo,
  mg: mgLogo,
}

const props = withDefaults(defineProps<{
  song?: LX.Music.MusicInfo | null
  showSource?: boolean
}>(), {
  song: null,
  showSource: false,
})

const t = useI18n()
const source = computed(() => props.song?.source ?? '')
const sourceLogo = computed(() => SOURCE_LOGOS[source.value] ?? '')
const sourceLabel = computed(() => {
  switch (source.value) {
    case 'wy': return t('source_wy')
    case 'tx': return t('source_tx')
    case 'kg': return t('source_kg')
    case 'kw': return t('source_kw')
    case 'mg': return t('source_mg')
    case 'local': return t('source_local')
    default: return source.value
  }
})

const qualitys = computed(() => {
  const meta = props.song?.meta as { _qualitys?: Partial<Record<LX.Quality, Record<string, unknown>>> } | undefined
  return meta?._qualitys ?? null
})

const badge = computed(() => {
  const q = qualitys.value
  if (!q) return ''
  const src = source.value
  const supported = src && src !== 'local' ? (qualityList.value[src as LX.Source] ?? []) : null
  const canPlay = (level: LX.Quality) => Boolean(q[level]) && (supported == null || supported.includes(level))
  if (canPlay('flac24bit')) return 'hires'
  if (canPlay('ape') || canPlay('flac') || canPlay('wav')) return 'lossless'
  if (canPlay('320k')) return 'hq'
  return ''
})
</script>

<style lang="less" module>
.sourceLogo {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  margin-left: 6px;
  vertical-align: middle;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
    border-radius: 3px;
  }
}
</style>
