<template>
  <div :class="$style.queue" @keydown.esc="open = false">
    <button :aria-label="$t('moss_queue')" :aria-expanded="open" @click="open = !open"><ListMusic :size="20" /><sup v-if="tempPlayList.length">{{ tempPlayList.length }}</sup></button>
    <div v-if="open" :class="$style.shade" @click="open = false" />
    <aside v-if="open" class="scroll">
      <header>{{ $t('moss_queue') }}<button aria-label="Close" @click="open = false"><X :size="16" /></button></header>
      <p v-if="!tempPlayList.length">{{ $t('moss_empty') }}</p>
      <div v-for="(entry, index) in tempPlayList" :key="index" class="track-row" :class="$style.track" draggable="true" @dragstart="dragged = entry" @dragend="dragged = null" @dragover.prevent @drop.prevent="move(dragged, index)">
        <GripVertical :size="16" />
        <common-track-cover :song="song(entry)" @play="playEntry(entry)" />
        <span>{{ song(entry).name }} · {{ song(entry).singer }}</span>
        <button v-if="index" :aria-label="$t('moss_first')" @click="move(entry, 0)"><ArrowUpToLine :size="16" /></button>
        <button :aria-label="$t('list__remove')" @click="removeTempPlayList(index)"><X :size="16" /></button>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { ListMusic, X, ArrowUpToLine, GripVertical } from '@lucide/vue'
import { ref } from '@common/utils/vueTools'
import { playNext } from '@renderer/core/player'
import { tempPlayList } from '@renderer/store/player/state'
import { removeTempPlayList } from '@renderer/store/player/action'

const open = ref(false)
let dragged = null
const song = ({ musicInfo }) => 'progress' in musicInfo ? musicInfo.metadata.musicInfo : musicInfo
const playEntry = entry => {
  move(entry, 0)
  void playNext()
}
const move = (entry, target) => {
  const from = tempPlayList.indexOf(entry)
  if (from < 0 || from == target) return
  tempPlayList.splice(from, 1)
  tempPlayList.splice(target, 0, entry)
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
.queue {
  flex: none;
  display: flex;
  :where(button) { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; border: 0; color: var(--color-primary); background: var(--color-primary-alpha-900); padding: 8px 10px; border-radius: @radius-border; cursor: pointer; }
  button:hover { background: var(--color-primary-alpha-800); }
  > button { background: transparent; padding: 5px; }
  sup { color: var(--moss-action); font-size: 10px; }
  aside {
    position: absolute;
    z-index: 2;
    right: 0;
    bottom: calc(100% + 10px);
    width: 310px;
    max-height: 58vh;
    padding: 18px;
    border-radius: @radius-border;
    background: var(--panel-glass);
    box-shadow: var(--glass-shadow);
    backdrop-filter: var(--glass-blur);
    overflow-y: auto;
  }
  header, .track { display: flex; align-items: center; gap: 6px; padding: 6px 0; }
  header { justify-content: space-between; font-size: 18px; font-weight: bold; }
  p { padding: 24px 0; }
}
.shade { z-index: 1; position: fixed; inset: 0; background: #0003; }
.track {
  cursor: grab;
  > span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
</style>
