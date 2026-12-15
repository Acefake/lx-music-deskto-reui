<template>
  <div :class="$style.queue" @keydown.esc="open = false">
    <button :aria-label="$t('moss_queue')" :aria-expanded="open" @click="open = !open"><ListMusic :size="20" /><sup v-if="tempPlayList.length">{{ tempPlayList.length }}</sup></button>
    <div v-if="open" :class="$style.shade" @click="open = false" />
    <aside v-if="open" class="scroll">
      <header>
        <span>{{ $t('moss_queue') }}<small v-if="tempPlayList.length">({{ tempPlayList.length }})</small></span>
        <button :class="$style.close" aria-label="Close" @click="open = false"><X :size="15" /></button>
      </header>
      <div v-if="!tempPlayList.length" :class="$style.empty">
        <ListMusic :size="26" :stroke-width="1.6" />
        <p>{{ $t('moss_empty') }}</p>
      </div>
      <div v-for="(entry, index) in tempPlayList" :key="index" class="track-row" :class="$style.track" draggable="true" @dragstart="dragged = entry" @dragend="dragged = null" @dragover.prevent @drop.prevent="move(dragged, index)">
        <GripVertical :size="14" :class="$style.grip" />
        <common-track-cover :song="song(entry)" @play="playEntry(entry)" />
        <span>{{ song(entry).name }} · {{ song(entry).singer }}</span>
        <common-love-btn :song="song(entry)" :size="15" hover-only />
        <button v-if="index" :class="$style.action" :aria-label="$t('moss_first')" @click="move(entry, 0)"><ArrowUpToLine :size="15" /></button>
        <button :class="$style.action" :aria-label="$t('list__remove')" @click="removeTempPlayList(index)"><X :size="15" /></button>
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
  :where(button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    border: 0;
    color: inherit;
    background: transparent;
    padding: 5px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease, opacity .15s ease;
  }
  > button:hover { color: var(--moss-action); }
  sup { color: var(--moss-action); font-size: 10px; }
  aside {
    .glass-panel();
    position: absolute;
    z-index: 4;
    right: 0;
    bottom: calc(100% + 12px);
    width: 320px;
    max-height: 58vh;
    padding: 14px 14px 12px;
    border-radius: 16px;
    overflow-y: auto;
    animation: queue-rise .16s cubic-bezier(.2, .9, .3, 1);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2px 10px;
    margin-bottom: 6px;
    border-bottom: var(--divider);
    font-size: 14px;
    font-weight: 600;
    small {
      margin-left: 5px;
      font-size: 12px;
      font-weight: 500;
      opacity: .55;
    }
  }
}
@keyframes queue-rise {
  from { opacity: 0; transform: translateY(6px) scale(.97); }
}
.close {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  opacity: .65;
  &:hover {
    opacity: 1;
    background: color-mix(in srgb, var(--color-font) 8%, transparent);
  }
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 28px 12px;
  opacity: .52;
  text-align: center;
  p { font-size: 12.5px; line-height: 1.5; margin: 0; }
}
.shade { z-index: 3; position: fixed; inset: 0; background: transparent; }
.track {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px;
  border-radius: 9px;
  cursor: grab;
  font-size: 13px;
  transition: background-color .14s ease;
  &:hover {
    background: color-mix(in srgb, var(--color-font) 6%, transparent);
  }
  > span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
.grip { flex: none; opacity: .4; }
.action {
  flex: none;
  width: 26px;
  height: 26px;
  opacity: .6;
  &:hover {
    opacity: 1;
    background: color-mix(in srgb, var(--color-font) 8%, transparent);
  }
}
</style>
