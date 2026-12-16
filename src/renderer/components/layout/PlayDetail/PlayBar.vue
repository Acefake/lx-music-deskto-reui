<template>
  <div :class="$style.footer">
    <div :class="$style.progressRow">
      <span :class="$style.time">{{ nowPlayTimeStr }}</span>
      <div :class="$style.progressContainer">
        <div :class="$style.progressContent">
          <common-progress-bar
            :class-name="$style.progress"
            :progress="progress"
            :handle-transition-end="handleTransitionEnd"
            :is-active-transition="isActiveTransition"
          />
        </div>
      </div>
      <span :class="[$style.time, $style.timeRight]">{{ maxPlayTimeStr }}</span>
    </div>

    <div :class="$style.controlRow">
      <div :class="[$style.sideGroup, $style.leftGroup]">
        <common-love-btn :song="playMusicInfo.musicInfo" :size="18" :class="[$style.iconBtn, $style.loveBtn]" />
        <button :class="$style.iconBtn" :aria-label="$t('player__add_music_to')" :title="$t('player__add_music_to')" @click="isShowAddMusicTo = true">
          <ListPlus :size="19" />
        </button>
        <QualitySelect playback />
        <button
          :class="[$style.iconBtn, { [$style.active]: isShowPlayComment }]"
          :aria-label="$t('comment__show')"
          :title="$t('comment__show')"
          @click="toggleVisibleComment"
        >
          <MessageSquare :size="18" />
        </button>
        <span v-if="status" :class="$style.status" :title="status">{{ status }}</span>
      </div>

      <div :class="$style.centerGroup">
        <div :class="$style.auxWrap">
          <common-toggle-play-mode-btn />
        </div>
        <button :class="$style.skipBtn" :aria-label="$t('player__prev')" :title="$t('player__prev')" @click="playPrev()">
          <SkipBack :size="20" />
        </button>
        <button
          :class="$style.primaryPlayBtn"
          :aria-label="isPlay ? $t('player__pause') : $t('player__play')"
          :title="isPlay ? $t('player__pause') : $t('player__play')"
          @click="togglePlay"
        >
          <Pause v-if="isPlay" :size="21" />
          <Play v-else :size="21" :class="$style.playIconOffset" />
        </button>
        <button :class="$style.skipBtn" :aria-label="$t('player__next')" :title="$t('player__next')" @click="playNext()">
          <SkipForward :size="20" />
        </button>
        <div :class="$style.auxWrap">
          <common-volume-btn />
        </div>
      </div>

      <div :class="[$style.sideGroup, $style.rightGroup]">
        <button
          :class="[$style.iconBtn, { [$style.active]: appSetting['desktopLyric.enable'] }]"
          :aria-label="toggleDesktopLyricBtnTitle"
          :title="toggleDesktopLyricBtnTitle"
          @click="toggleDesktopLyric"
          @contextmenu="toggleLockDesktopLyric"
        >
          <Captions v-if="appSetting['desktopLyric.enable']" :size="19" />
          <CaptionsOff v-else :size="19" />
        </button>
        <button
          :class="[$style.iconBtn, { [$style.active]: appSetting['player.audioVisualization'] }]"
          :aria-label="$t('audio_visualization')"
          :title="$t('audio_visualization')"
          @click="toggleAudioVisualization"
        >
          <AudioLines :size="19" />
        </button>
        <button
          :class="[$style.iconBtn, { [$style.active]: isShowLrcSelectContent }]"
          :aria-label="$t('lyric__select')"
          :title="$t('lyric__select')"
          @click="toggleVisibleLrc"
        >
          <TextAlignStart :size="19" />
        </button>
        <div :class="$style.auxWrap">
          <common-sound-effect-btn />
        </div>
        <div :class="$style.auxWrap">
          <common-playback-rate-btn />
        </div>
      </div>
    </div>

    <common-list-add-modal v-model:show="isShowAddMusicTo" :music-info="playMusicInfo.musicInfo" />
  </div>
</template>

<script setup>
import { ref } from '@common/utils/vueTools'
import {
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Captions,
  CaptionsOff,
  AudioLines,
  TextAlignStart,
  MessageSquare,
  ListPlus,
} from '@lucide/vue'
import QualitySelect from '../QualitySelect.vue'
import { playNext, playPrev, togglePlay } from '@renderer/core/player'
import {
  status,
  isPlay,
  isShowLrcSelectContent,
  isShowPlayComment,
  playMusicInfo,
} from '@renderer/store/player/state'
import {
  setShowPlayLrcSelectContentLrc,
  setShowPlayComment,
} from '@renderer/store/player/action'
import usePlayProgress from '@renderer/utils/compositions/usePlayProgress'
import useToggleDesktopLyric from '@renderer/utils/compositions/useToggleDesktopLyric'
import { useI18n } from '@renderer/plugins/i18n'
import { dialog } from '@renderer/plugins/Dialog'
import { setMediaDeviceId } from '@renderer/plugins/player'
import { appSetting, saveMediaDeviceId, setEnableAudioVisualization } from '@renderer/store/setting'

const t = useI18n()

const {
  nowPlayTimeStr,
  maxPlayTimeStr,
  progress,
  isActiveTransition,
  handleTransitionEnd,
} = usePlayProgress()

const {
  toggleDesktopLyricBtnTitle,
  toggleDesktopLyric,
  toggleLockDesktopLyric,
} = useToggleDesktopLyric()

const isShowAddMusicTo = ref(false)

const toggleVisibleLrc = () => {
  setShowPlayLrcSelectContentLrc(!isShowLrcSelectContent.value)
}

const toggleVisibleComment = () => {
  setShowPlayComment(!isShowPlayComment.value)
}

const toggleAudioVisualization = async() => {
  const newSetting = !appSetting['player.audioVisualization']
  if (newSetting && appSetting['player.mediaDeviceId'] != 'default') {
    const confirm = await dialog.confirm({
      message: t('setting__player_audio_visualization_tip'),
      cancelButtonText: t('cancel_button_text'),
      confirmButtonText: t('confirm_button_text'),
    })
    if (!confirm) return
    await setMediaDeviceId('default').catch(_ => _)
    saveMediaDeviceId('default')
  }
  setEnableAudioVisualization(newSetting)
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.footer {
  flex: none;
  position: relative;
  z-index: 2;
  display: flex;
  flex-flow: column nowrap;
  gap: 10px;
  padding: 6px 36px 22px;
  user-select: none;
}

.progressRow {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.time {
  flex: none;
  min-width: 38px;
  font-size: 12px;
  line-height: 1;
  color: var(--color-font);
  opacity: .58;
  font-variant-numeric: tabular-nums;
  letter-spacing: .01em;
}

.timeRight {
  text-align: right;
}

.progressContainer {
  flex: 1;
  min-width: 0;
  position: relative;
}

.progressContent {
  position: relative;
  height: 18px;
  display: flex;
  align-items: center;
  width: 100%;
  cursor: pointer;

  &:hover .progress {
    height: 6px;
  }
}

.progress {
  height: 4px;
  background-color: color-mix(in srgb, var(--color-font) 14%, transparent) !important;
  transition: height .16s ease, background-color .2s ease;

  > div:first-child {
    background-color: color-mix(in srgb, var(--color-font) 78%, transparent) !important;
  }
}

.controlRow {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  min-height: 48px;
}

.sideGroup {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.leftGroup {
  justify-content: flex-start;
}

.rightGroup {
  justify-content: flex-end;
}

.status {
  min-width: 0;
  margin-left: 6px;
  font-size: 12px;
  color: var(--color-font);
  opacity: .55;
  .mixin-ellipsis-1();
}

.centerGroup {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.iconBtn,
.auxWrap > button,
.auxWrap > div > button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--color-font);
  cursor: pointer;
  transition: background-color .16s ease, color .16s ease, transform .14s ease, opacity .16s ease;

  svg {
    width: 19px;
    height: 19px;
    stroke-width: 1.8;
    opacity: .68;
    filter: none;
    transition: opacity .16s ease;
  }

  &:hover {
    background: color-mix(in srgb, var(--color-font) 8%, transparent);
    svg { opacity: 1; }
  }

  &:active {
    transform: scale(.92);
  }
}

.iconBtn {
  flex: none;

  &.active {
    color: var(--moss-action, var(--color-primary));
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 12%, transparent);
    svg { opacity: 1; }
  }

  &.loveBtn {
    svg {
      width: 18px;
      height: 18px;
      opacity: 1;
    }
  }
}

.auxWrap {
  flex: none;
  display: inline-flex;
  align-items: center;
}

.skipBtn {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--color-font);
  cursor: pointer;
  transition: background-color .16s ease, transform .14s ease, opacity .16s ease;

  svg {
    stroke-width: 1.8;
    fill: currentColor;
    opacity: .84;
    transition: opacity .16s ease;
  }

  &:hover {
    background: color-mix(in srgb, var(--color-font) 9%, transparent);
    svg { opacity: 1; }
  }

  &:active {
    transform: scale(.92);
  }
}

.primaryPlayBtn {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-font) 90%, transparent);
  color: var(--color-content-background);
  cursor: pointer;
  box-shadow: 0 6px 18px color-mix(in srgb, var(--color-font) 18%, transparent);
  transition: transform .16s cubic-bezier(.2, .9, .3, 1), background-color .16s ease, box-shadow .16s ease;

  svg {
    stroke-width: 1.8;
    fill: currentColor;
  }

  &:hover {
    transform: scale(1.05);
    background: var(--color-font);
    box-shadow: 0 8px 22px color-mix(in srgb, var(--color-font) 24%, transparent);
  }

  &:active {
    transform: scale(.95);
  }
}

.playIconOffset {
  transform: translateX(1.5px);
}

@media (max-width: 820px) {
  .footer {
    padding: 4px 20px 16px;
    gap: 8px;
  }

  .controlRow {
    gap: 8px;
  }

  .sideGroup {
    gap: 2px;
  }

  .centerGroup {
    gap: 6px;
  }

  .iconBtn,
  .auxWrap > button,
  .auxWrap > div > button {
    width: 30px;
    height: 30px;
  }

  .primaryPlayBtn {
    width: 42px;
    height: 42px;
  }
}
</style>
