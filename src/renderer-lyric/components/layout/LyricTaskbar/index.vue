<template>
  <div :class="$style.bar">
    <div :class="$style.info">
      <button type="button" :class="$style.cover" :aria-label="musicInfo.name || 'YM Music'" @click.stop="sendFocusMain">
        <img v-if="musicInfo.pic" :src="musicInfo.pic" alt="" draggable="false">
        <Music2 v-else :size="15" />
        <span :class="$style.coverOverlay" aria-hidden="true">
          <Maximize2 :size="13" :stroke-width="2.2" />
        </span>
      </button>
      <div :class="$style.lines" @pointerdown="handlePointerDown" @pointermove="handlePointerMove" @pointerup="handlePointerUp" @pointercancel="handlePointerUp">
        <div :class="$style.primary">{{ primaryLine }}</div>
        <div v-if="secondaryLine" :class="$style.secondary">{{ secondaryLine }}</div>
      </div>
    </div>
    <div :class="$style.controls">
      <button type="button" :class="$style.btn" :aria-label="$t('player__prev')" @click="sendPlayPrev">
        <SkipBack :size="14" fill="currentColor" />
      </button>
      <button type="button" :class="[$style.btn, $style.playBtn]" :aria-label="isPlay ? $t('player__pause') : $t('player__play')" @click="sendTogglePlay">
        <Pause v-if="isPlay" :size="15" fill="currentColor" />
        <Play v-else :size="15" fill="currentColor" :class="$style.playIcon" />
      </button>
      <button type="button" :class="$style.btn" :aria-label="$t('player__next')" @click="sendPlayNext">
        <SkipForward :size="14" fill="currentColor" />
      </button>
      <button
        type="button"
        :class="[$style.btn, { [$style.loved]: isLoved }]"
        :aria-pressed="isLoved"
        :aria-label="$t(isLoved ? 'setting__hot_key_player_music_unlove' : 'setting__hot_key_player_music_love')"
        @click="sendToggleLove"
      >
        <Heart :size="15" :fill="isLoved ? 'currentColor' : 'none'" :stroke-width="1.9" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Music2, Maximize2, SkipBack, Play, Pause, SkipForward, Heart } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted } from '@common/utils/vueTools'
import { isLoved, isPlay, musicInfo } from '@lyric/store/state'
import { lyric } from '@lyric/store/lyric'
import { sendFocusMain, sendPlayNext, sendPlayPrev, sendToggleLove, sendTogglePlay } from '@lyric/core/mainWindowChannel'
import { setWindowBounds } from '@lyric/utils/ipc'

const primaryLine = computed(() => {
  const cur = lyric.lines[lyric.line]?.text?.trim()
  if (cur) return cur
  if (typeof lyric.text === 'string' && lyric.text.trim()) return lyric.text.trim()
  return musicInfo.name && musicInfo.name !== '^' ? musicInfo.name : 'YM Music'
})

const secondaryLine = computed(() => {
  const ext = lyric.lines[lyric.line]?.extendedLyrics?.[0]?.trim()
  if (ext) return ext
  const next = lyric.lines[lyric.line + 1]?.text?.trim()
  if (next) return next
  return musicInfo.singer && musicInfo.singer !== '^' ? musicInfo.singer : ''
})

let dragging = false
let pointerId: number | null = null
let dragEl: HTMLElement | null = null
let lastScreenX = 0
let winW = 0
let winH = 0

const stopDrag = () => {
  if (dragEl && pointerId != null) {
    try { dragEl.releasePointerCapture(pointerId) } catch {}
  }
  dragging = false
  pointerId = null
  dragEl = null
}

const handlePointerDown = (event: PointerEvent) => {
  if (event.button !== 0) return
  dragging = true
  pointerId = event.pointerId
  dragEl = event.currentTarget as HTMLElement | null
  lastScreenX = event.screenX
  winW = window.innerWidth
  winH = window.innerHeight
  dragEl?.setPointerCapture(event.pointerId)
}

const handlePointerMove = (event: PointerEvent) => {
  if (!dragging) return
  if (event.buttons === 0) {
    stopDrag()
    return
  }
  const dx = Math.round(event.screenX - lastScreenX)
  if (dx === 0) return
  lastScreenX = event.screenX
  setWindowBounds({
    x: dx,
    y: 0,
    w: winW,
    h: winH,
  })
}

const handlePointerUp = () => {
  stopDrag()
}

onMounted(() => {
  window.addEventListener('blur', stopDrag)
})

onBeforeUnmount(() => {
  stopDrag()
  window.removeEventListener('blur', stopDrag)
})
</script>

<style lang="less" module>
.bar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 0 8px;
  box-sizing: border-box;
  border-radius: 8px;
  color: #fff;
  background: transparent;
  transition: background-color .16s ease;
  overflow: hidden;

  &:hover {
    background: rgba(255, 255, 255, .08);
  }
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.cover {
  position: relative;
  flex: none;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, .1);
  color: rgba(255, 255, 255, .75);
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  &:hover .coverOverlay {
    opacity: 1;
  }
}

.coverOverlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, .52);
  color: #fff;
  opacity: 0;
  transition: opacity .15s ease;
}

.lines {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  line-height: 1.25;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

.primary, .secondary {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.primary {
  font-size: 12px;
  font-weight: 500;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, .35);
}

.secondary {
  font-size: 11px;
  color: rgba(255, 255, 255, .72);
  text-shadow: 0 1px 2px rgba(0, 0, 0, .3);
}

.controls {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, .9);
  cursor: pointer;
  transition: background-color .14s ease, color .14s ease, transform .1s ease;

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, .14);
  }

  &:active {
    transform: scale(.92);
  }
}

.playBtn {
  width: 34px;
  height: 26px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .15);
  color: #fff;

  &:hover {
    background: rgba(255, 255, 255, .25);
  }
}

.playIcon {
  margin-left: 1px;
}

.loved {
  color: #e5484d;

  &:hover {
    color: #ff5c61;
    background: rgba(229, 72, 77, .18);
  }
}

@media (prefers-color-scheme: light) {
  .bar {
    color: #1a1a1a;

    &:hover {
      background: rgba(0, 0, 0, .06);
    }
  }

  .cover {
    background: rgba(0, 0, 0, .08);
    color: rgba(0, 0, 0, .65);
  }

  .primary {
    color: #1a1a1a;
    text-shadow: 0 1px 1px rgba(255, 255, 255, .45);
  }

  .secondary {
    color: rgba(0, 0, 0, .65);
    text-shadow: 0 1px 1px rgba(255, 255, 255, .35);
  }

  .btn {
    color: rgba(0, 0, 0, .78);

    &:hover {
      color: #000;
      background: rgba(0, 0, 0, .09);
    }
  }

  .playBtn {
    background: rgba(0, 0, 0, .1);
    color: #111;

    &:hover {
      background: rgba(0, 0, 0, .16);
    }
  }
}
</style>
