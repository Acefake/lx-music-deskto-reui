<template>
  <div :class="$style.player">
    <div :class="$style.controls">
      <button :class="$style.mode" :aria-pressed="mode == 'random'" :aria-label="$t('player__play_toggle_mode_random')" @click="toggleNextPlayMode(mode == 'random' ? 'list' : 'random')"><Shuffle :size="17" /></button>
      <button :aria-label="$t('player__prev')" @click="playPrev()"><SkipBack fill="currentColor" :size="19" /></button>
      <button class="main-play" :aria-label="isPlay ? $t('player__pause') : $t('player__play')" @click="togglePlay">
        <Pause v-if="isPlay" :size="24" /><Play v-else :size="24" />
      </button>
      <button :aria-label="$t('player__next')" @click="playNext()"><SkipForward fill="currentColor" :size="19" /></button>
      <button :class="$style.mode" :aria-pressed="looping" :aria-label="nextTogglePlayName" @click="cycleLoop">
        <Repeat1 v-if="mode == 'singleLoop'" :size="17" /><Repeat v-else :size="17" />
      </button>
    </div>
    <div :class="$style.now">
      <button :class="$style.art" :aria-label="$t('player__pic_tip')" @click="detail" @contextmenu="locate">
        <img v-if="musicInfo.pic" :src="musicInfo.pic" alt="" @error="setMusicInfo({ pic: null })">
        <Music2 v-else :size="20" />
      </button>
      <button :class="$style.meta" :title="statusText" @click="detail">
        <b>{{ musicInfo.name || 'YM Music' }}</b>
        <span>{{ [musicInfo.singer, musicInfo.album].filter(Boolean).join(' — ') || statusText }}</span>
      </button>
      <QualitySelect playback />
      <button :aria-label="$t('reui_more')" :aria-expanded="more" @click="more = !more"><Ellipsis :size="20" /></button>
      <div :class="[$style.seek, $style[appSetting['common.playBarProgressStyle']]]" :title="nowPlayTimeStr + ' / ' + maxPlayTimeStr">
        <common-progress-bar v-if="!isShowPlayerDetail" :progress="progress" :handle-transition-end="handleTransitionEnd" :is-active-transition="isActiveTransition" />
      </div>
    </div>
    <div :class="$style.controls">
      <button :aria-label="toggleDesktopLyricBtnTitle" :aria-pressed="appSetting['desktopLyric.enable']" @click="toggleDesktopLyric" @contextmenu="toggleLockDesktopLyric"><MessageSquareQuote :size="18" /></button>
      <QueueDrawer />
      <common-volume-btn />
    </div>
    <template v-if="more">
      <div :class="$style.shade" @click="more = false" />
      <div :class="$style.menu" @click="more = false">
        <span>{{ nowPlayTimeStr }} / {{ maxPlayTimeStr }}</span>
        <button :disabled="!playMusicInfo.musicInfo" @click="add = true"><ListPlus :size="16" />{{ $t('player__add_music_to') }}</button>
        <button @click="toggleNextPlayMode('none')">{{ $t('player__play_toggle_mode_off') }}</button>
        <button @click="toggleNextPlayMode('list')">{{ $t('player__play_toggle_mode_list') }}</button>
      </div>
    </template>
    <common-list-add-modal v-model:show="add" :music-info="playMusicInfo.musicInfo" />
  </div>
</template>

<script setup>
import { computed, ref } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import { Shuffle, SkipBack, SkipForward, Repeat, Repeat1, Play, Pause, MessageSquareQuote, Ellipsis, Music2, ListPlus } from '@lucide/vue'
import { appSetting } from '@renderer/store/setting'
import { musicInfo, isPlay, playMusicInfo, playInfo, isShowPlayerDetail, statusText } from '@renderer/store/player/state'
import { setShowPlayerDetail, setMusicInfo } from '@renderer/store/player/action'
import { togglePlay, playNext, playPrev } from '@renderer/core/player'
import { LIST_IDS } from '@common/constants'
import useNextTogglePlay from '@renderer/utils/compositions/useNextTogglePlay'
import useToggleDesktopLyric from '@renderer/utils/compositions/useToggleDesktopLyric'
import usePlayProgress from '@renderer/utils/compositions/usePlayProgress'
import QualitySelect from '../QualitySelect.vue'
import QueueDrawer from '../QueueDrawer.vue'

const router = useRouter()
const more = ref(false)
const add = ref(false)
const { nextTogglePlayName, toggleNextPlayMode } = useNextTogglePlay()
const { toggleDesktopLyricBtnTitle, toggleDesktopLyric, toggleLockDesktopLyric } = useToggleDesktopLyric()
const { nowPlayTimeStr, maxPlayTimeStr, progress, isActiveTransition, handleTransitionEnd } = usePlayProgress()
const mode = computed(() => appSetting['player.togglePlayMethod'])
const looping = computed(() => ['listLoop', 'singleLoop'].includes(mode.value))
const cycleLoop = () => {
  toggleNextPlayMode(mode.value == 'listLoop' ? 'singleLoop' : mode.value == 'singleLoop' ? 'list' : 'listLoop')
}
const detail = () => {
  if (playMusicInfo.musicInfo) setShowPlayerDetail(true)
}
const locate = () => {
  const id = playMusicInfo.listId
  if (!id || id == LIST_IDS.DOWNLOAD || id == LIST_IDS.TEMP || playInfo.playIndex < 0) return
  void router.push({ path: '/list', query: { id, scrollIndex: playInfo.playIndex } })
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.player, .controls, .now { display: flex; align-items: center; }
.player {
  padding: 0 20px;
  gap: clamp(12px, 2vw, 30px);
  .controls > button, .now > button, .menu button { border: none; cursor: pointer; color: inherit; background: transparent; padding: 0; display: flex; align-items: center; }
  button:hover, button[aria-pressed=true] { color: var(--moss-action); opacity: 1; }
}
.controls { flex: none; height: 24px; gap: 13px; }
.mode { opacity: .48; }
.now { flex: 1; gap: 9px; min-width: 0; padding-bottom: 4px; }
.art {
  flex: none; width: 35px; height: 35px; border-radius: 6px; overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; }
}
.player .now > button.meta {
  flex: 1; display: block; min-width: 0; text-align: left; font-size: 13px; line-height: 1.34;
  span, b { display: block; .mixin-ellipsis-1(); }
  b { min-width: 0; font-weight: 600; }
  span { opacity: .65; font-size: 12px; }
}
.seek {
  position: absolute; bottom: 1px; height: 10px; display: flex; align-items: center;
  > div:first-child { height: 3px; background: var(--color-primary-alpha-800); div:first-child { background: var(--moss-action); } }
}
.mini { left: 29%; right: 24%; }
.middle { left: 18%; right: 18%; }
.full { left: 5%; right: 5%; }
.shade { position: fixed; inset: 0; z-index: 3; }
.menu {
  .glass-panel();
  z-index: 4; position: absolute; bottom: calc(100% + 8px); right: 12%; padding: 12px;
  button:disabled { opacity: .4; cursor: default; }
  span { display: block; opacity: .7; margin: 5px 8px; }
  button { padding: 9px; gap: 8px; width: 100%; }
}
@media (max-width: 950px) {
  .player { padding: 0 13px; gap: 10px; }
  .controls { gap: 7px; }
}
</style>
