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
      <button :class="$style.art" :aria-label="$t('player__pic_tip')" :title="playMusicInfo.musicInfo ? $t('player__pic_tip') : undefined" @click="detail" @contextmenu="locate">
        <img v-if="musicInfo.pic" :src="musicInfo.pic" alt="" @error="setMusicInfo({ pic: null })">
        <Music2 v-else :size="20" />
        <span v-if="playMusicInfo.musicInfo" :class="$style.expand" aria-hidden="true"><Maximize :size="19" /></span>
      </button>
      <button :class="$style.meta" :title="statusText" @click="detail">
        <b>{{ musicInfo.name || 'YM Music' }}</b>
        <span>{{ [musicInfo.singer, musicInfo.album].filter(Boolean).join(' — ') || statusText }}</span>
      </button>
      <span v-if="playMusicInfo.musicInfo" :class="$style.time">{{ nowPlayTimeStr }} / {{ maxPlayTimeStr }}</span>
      <QualitySelect playback />
      <common-love-btn :song="playMusicInfo.musicInfo" :size="17" />
      <div :class="[$style.seek, $style[appSetting['common.playBarProgressStyle']]]" :title="nowPlayTimeStr + ' / ' + maxPlayTimeStr">
        <common-progress-bar v-if="!isShowPlayerDetail" :progress="progress" :handle-transition-end="handleTransitionEnd" :is-active-transition="isActiveTransition" />
      </div>
    </div>
    <div :class="$style.controls">
      <div :class="$style.lyricWrap">
        <button
          :aria-label="toggleDesktopLyricBtnTitle"
          :aria-pressed="appSetting['desktopLyric.enable']"
          :aria-expanded="lyricMenu"
          @click="lyricMenu = !lyricMenu"
          @contextmenu="toggleLockDesktopLyric"
        >
          <MessageSquareQuote :size="18" />
        </button>
        <template v-if="lyricMenu">
          <div :class="$style.shade" @click="lyricMenu = false" />
          <div :class="$style.lyricMenu" @click="lyricMenu = false">
            <button :aria-pressed="desktopLyricActive" @click="selectLyricMode('desktop')">
              <Monitor :size="15" />
              <span>{{ $t('lyric__mode_desktop') }}</span>
              <Check v-if="desktopLyricActive" :size="14" :class="$style.check" />
            </button>
            <button :aria-pressed="taskbarLyricActive" @click="selectLyricMode('taskbar')">
              <PanelBottom :size="15" />
              <span>{{ $t('lyric__mode_taskbar') }}</span>
              <Check v-if="taskbarLyricActive" :size="14" :class="$style.check" />
            </button>
          </div>
        </template>
      </div>
      <QueueDrawer />
      <common-volume-btn />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import { Shuffle, SkipBack, SkipForward, Repeat, Repeat1, Play, Pause, MessageSquareQuote, Music2, Monitor, PanelBottom, Check, Maximize } from '@lucide/vue'
import { appSetting, updateSetting } from '@renderer/store/setting'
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
const lyricMenu = ref(false)
const { nextTogglePlayName, toggleNextPlayMode } = useNextTogglePlay()
const { toggleDesktopLyricBtnTitle, toggleLockDesktopLyric } = useToggleDesktopLyric()
const { nowPlayTimeStr, maxPlayTimeStr, progress, isActiveTransition, handleTransitionEnd } = usePlayProgress()
const mode = computed(() => appSetting['player.togglePlayMethod'])
const looping = computed(() => ['listLoop', 'singleLoop'].includes(mode.value))
const desktopLyricActive = computed(() => appSetting['desktopLyric.enable'] && !appSetting['desktopLyric.taskbarMode'])
const taskbarLyricActive = computed(() => appSetting['desktopLyric.enable'] && appSetting['desktopLyric.taskbarMode'])
const cycleLoop = () => {
  toggleNextPlayMode(mode.value == 'listLoop' ? 'singleLoop' : mode.value == 'singleLoop' ? 'list' : 'listLoop')
}
const selectLyricMode = (target) => {
  if (target == 'desktop') {
    if (desktopLyricActive.value) updateSetting({ 'desktopLyric.enable': false })
    else updateSetting({ 'desktopLyric.enable': true, 'desktopLyric.taskbarMode': false })
  } else if (target == 'taskbar') {
    if (taskbarLyricActive.value) updateSetting({ 'desktopLyric.enable': false, 'desktopLyric.taskbarMode': false })
    else updateSetting({ 'desktopLyric.enable': true, 'desktopLyric.taskbarMode': true })
  }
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
  .controls > button, .lyricWrap > button, .now > button { border: none; color: inherit; background: transparent; padding: 0; display: flex; align-items: center; }
  .controls > button:not(:disabled), .lyricWrap > button:not(:disabled), .now > button:not(:disabled) { cursor: pointer; }
  button:not(:disabled):hover, button[aria-pressed=true] { color: var(--moss-action); opacity: 1; }
}
.controls { flex: none; height: 24px; gap: 13px; }
.mode { opacity: .48; }
.now { flex: 1; gap: 9px; min-width: 0; padding-bottom: 4px; }
.art {
  position: relative;
  justify-content: center;
  flex: none; width: 35px; height: 35px; border-radius: 6px; overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; }
  &:hover .expand, &:focus-visible .expand { opacity: 1; }
}
.expand {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: white;
  background: #0008;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s ease;
}
.player .now > button.meta {
  flex: 1; display: block; min-width: 0; text-align: left; font-size: 13px; line-height: 1.34;
  span, b { display: block; .mixin-ellipsis-1(); }
  b { min-width: 0; font-weight: 600; }
  span { opacity: .65; font-size: 12px; }
}
.time {
  flex: none;
  font-size: 11.5px;
  opacity: .58;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  user-select: none;
}
.seek {
  position: absolute; bottom: 1px; height: 10px; display: flex; align-items: center;
  > div:first-child { height: 3px; background: var(--color-primary-alpha-800); div:first-child { background: var(--moss-action); } }
}
.mini { left: 29%; right: 24%; }
.middle { left: 18%; right: 18%; }
.full { left: 5%; right: 5%; }
.shade { position: fixed; inset: 0; z-index: 3; }
.lyricWrap {
  display: flex;
  align-items: center;
}
.lyricMenu {
  .glass-panel();
  z-index: 4;
  position: absolute;
  bottom: calc(100% + 12px);
  right: 48px;
  min-width: 148px;
  padding: 5px;
  border-radius: 14px;
  font-size: 13px;
  box-sizing: border-box;
  animation: pop-rise .16s cubic-bezier(.2, .9, .3, 1);
  button {
    display: flex;
    align-items: center;
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    box-sizing: border-box;
    padding: 0 10px;
    height: 32px;
    gap: 8px;
    width: 100%;
    border-radius: 8px;
    white-space: nowrap;
    transition: background-color .14s ease, color .14s ease;
    span { flex: 1; text-align: left; }
    &:hover {
      background: color-mix(in srgb, var(--color-font) 7%, transparent);
    }
  }
}
.check { flex: none; margin-left: 8px; }
@media (prefers-reduced-motion: reduce) {
  .lyricMenu { animation: none; }
}
@keyframes pop-rise {
  from { opacity: 0; transform: translateY(6px) scale(.96); }
}
@media (max-width: 950px) {
  .player { padding: 0 13px; gap: 10px; }
  .controls { gap: 7px; }
}
</style>
