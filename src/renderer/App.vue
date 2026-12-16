<template>
  <div id="container" class="view-container">
    <PageAtmosphere />
    <layout-toolbar id="toolbar" />
    <div id="right">
      <div class="transport">
        <layout-play-bar id="player" />
      </div>
      <WindowControls v-if="!isMac" class="window-actions" />
      <layout-view id="view" />
    </div>
    <layout-icons />
    <layout-change-log-modal />
    <layout-update-modal />
    <layout-pact-modal />
    <layout-sync-mode-modal />
    <layout-sync-auth-code-modal />
    <layout-play-detail />
  </div>
</template>

<script setup>
import { isMac } from '@common/utils'
import { onMounted, watch } from '@common/utils/vueTools'
// import BubbleCursor from '@common/utils/effects/cursor-effects/bubbleCursor'
// import '@common/utils/effects/snow.min'
import useApp from '@renderer/core/useApp'

import WindowControls from './components/layout/Toolbar/ControlBtns.vue'
import PageAtmosphere from './components/layout/PageAtmosphere.vue'
import { isPlay, playMusicInfo, recentTracks } from '@renderer/store/player/state'

useApp()

watch([isPlay, () => playMusicInfo.musicInfo], ([playing, track]) => {
  if (!playing || !track) return
  const index = recentTracks.findIndex(item => item.musicInfo.id == track.id)
  if (index >= 0) recentTracks.splice(index, 1)
  recentTracks.unshift({ ...playMusicInfo })
  if (recentTracks.length > 60) recentTracks.pop()
}, { immediate: true })

onMounted(() => {
  document.getElementById('root').style.display = 'block'

  // const styles = getComputedStyle(document.documentElement)
  // window.lxData.bubbleCursor = new BubbleCursor({
  //   fillStyle: styles.getPropertyValue('--color-primary-alpha-900'),
  //   strokeStyle: styles.getPropertyValue('--color-primary-alpha-700'),
  // })
})

// onBeforeUnmount(() => {
//   window.lxData.bubbleCursor?.destroy()
// })

</script>


<style lang="less">
@import './assets/styles/index.less';
@import './assets/styles/layout.less';

html {
  height: 100vh;
}
html, body {
  // overflow: hidden;
  box-sizing: border-box;
}

body {
  user-select: none;
  height: 100%;
}
#root {
  height: 100%;
  position: relative;
  overflow: hidden;
  color: var(--color-font);
  background: var(--background-image) var(--background-image-position) no-repeat;
  background-size: var(--background-image-size);
  transition: background-color @transition-normal;
  background-color: var(--color-content-background);
  box-sizing: border-box;
}

.disableAnimation *:not([data-vinyl], [data-loading-bar], [data-playback-bar], [data-playback-logo]) {
  transition: none !important;
  animation: none !important;
}

:root {
  --glass-blur: blur(24px) saturate(1.8);
  --glass-rim: inset 0 0 0 1Px var(--divider-color);
  --glass-shadow: var(--glass-rim), 0 10px 30px #00000059;
}
#container {
  position: relative;
  display: flex;
  height: 100%;
  background-color: var(--color-app-background);
}

#left {
  flex: none;
  width: @width-app-left;
}
#right {
  flex: auto;
  display: flex;
  flex-flow: column nowrap;
  transition: background-color @transition-normal;
  background-color: var(--color-main-background);

  border-top-left-radius: @radius-border;
  border-bottom-left-radius: @radius-border;
  overflow: hidden;
  box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.1);
}
// macOS 原生窗口按钮位于侧栏上方，折叠时也要给它们留出空间。
html.mac:not(.fullscreen) #toolbar {
  padding-top: 48px;
}
#toolbar, #player {
  flex: none;
}
#view {
  position: relative;
  flex: auto;
  // display: flex;
  min-height: 0;
}

.view-container {
  transition: opacity @transition-normal;
}
#root.show-modal > .view-container {
  opacity: .9;
}
#view.show-modal { z-index: 7; }
#view.show-modal > .view-container {
  opacity: .2;
}

.transport {
  position: absolute;
  bottom: 14px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  width: min(780px, calc(100% - 38px));
  margin: 0 auto;
  height: 56px;
  border-radius: @radius-pill;
  box-shadow: var(--glass-shadow);
  z-index: 6;
  &:before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    --tint: var(--transport-surface, color-mix(in srgb, var(--glass-surface), var(--color-primary) 12%));
    background: linear-gradient(175deg, #ffffff14, transparent 55%), color-mix(in srgb, var(--tint) 70%, transparent);
    backdrop-filter: blur(36px) saturate(1.95);
    box-shadow: inset 0 1Px 0 #ffffff38, inset 0 -1Px 0 #ffffff0d;
  }
}
.window-actions { position: absolute; top: 0; right: 0; z-index: 3; }
.transport #player { flex: 1; min-width: 0; }
#right {
  min-width: 0;
  padding-top: 32px;
  background: transparent;
  box-shadow: none;
  -webkit-app-region: drag;
}
#view .player-scroll {
  @player-clearance: 82px;
  scroll-padding-bottom: @player-clearance;
  &::after {
    content: '';
    display: block;
    flex: none;
    height: @player-clearance;
    pointer-events: none;
  }
}
#view, .transport { -webkit-app-region: no-drag; }
#container .main-play {
  color: var(--moss-action, var(--color-primary));
  svg { fill: currentColor; }
}
#right { position: relative; border-radius: 0; }
</style>

