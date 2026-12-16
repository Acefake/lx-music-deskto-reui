<template>
  <dt id="about">{{ $t('setting__about') }}</dt>
  <dd>
    <div :class="$style.links">
      <button v-for="link in links" :id="link.label" :key="link.url" type="button" @click="openUrl(link.url)">
        <component :is="link.icon" :size="16" />
        {{ $t(link.label) }}
        <ExternalLink :size="13" />
      </button>
      <button id="ym_license" type="button" @click="showPact">
        <FileText :size="16" />{{ $t('ym_license') }}
      </button>
    </div>
    <p :class="$style.credit">
      {{ $t('ym_credit') }}
      <button type="button" @click="openUrl('https://github.com/lyswhut/lx-music-desktop')">LX Music Desktop ↗</button>
    </p>
  </dd>
</template>

<script setup>
import { ExternalLink, Download, FileText, Globe, MessageSquare } from '@lucide/vue'
import { isShowPact } from '@renderer/store'
import { openUrl } from '@common/utils/electron'
import { projectUrl, releasesUrl, feedbackUrl } from '@renderer/utils/update'

const showPact = () => { isShowPact.value = true }

const links = [
  { label: 'ym_home', icon: Globe, url: projectUrl },
  { label: 'ym_download', icon: Download, url: releasesUrl },
  { label: 'ym_feedback', icon: MessageSquare, url: feedbackUrl },
]
</script>

<style lang="less" module>
.links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  gap: 4px 16px;
  margin-inline: -8px;
  button {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 8px;
    border-radius: var(--settings-control-radius);
    font-size: 13px;
    svg:nth-child(2) { margin-left: auto; opacity: .6; }
    &:hover { background: var(--setting-hover); }
  }
}
.credit {
  margin-top: 10px;
  border-top: var(--divider);
  padding: 14px 0 2px;
  color: var(--color-font-label);
  font-size: 12px;
  line-height: 1.6;
  button:hover { text-decoration: underline; }
}
.links button, .credit button { border: 0; background: none; color: inherit; cursor: pointer; }
</style>
