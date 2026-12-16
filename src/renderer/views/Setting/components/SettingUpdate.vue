<template>
  <dt id="update">{{ $t('setting__update') }}</dt>
  <dd>
    <div id="check_version" :class="$style.hero">
      <img :src="brandNote" alt="">
      <div :class="$style.identity">
        <strong>YM Music</strong>
        <button type="button" @click="handleOpenDevTools">v{{ versionInfo.version }}</button>
        <p role="status">{{ statusText }}</p>
      </div>
      <button v-if="versionInfo.status == 'downloaded' || available" type="button" :class="$style.action" @click="showUpdateModal">
        {{ $t('ym_notes') }}
      </button>
      <button v-else type="button" :class="$style.action" :disabled="busy" @click="checkVersion">
        <RefreshCw :size="14" />{{ $t(versionInfo.isUnknown ? 'ym_retry' : 'ym_check') }}
      </button>
    </div>
    <progress v-if="versionInfo.status == 'downloading'" :value="versionInfo.downloadProgress?.percent" max="100" />
    <div id="release_notes" :class="$style.tools">
      <button v-if="versionInfo.isLatest && !busy" type="button" @click="showUpdateModal">{{ $t('ym_notes') }}</button>
      <button v-if="available && !busy && versionInfo.status != 'downloaded'" type="button" @click="checkVersion">{{ $t('ym_check') }}</button>
      <details v-if="commit_id">
        <summary>{{ $t('ym_build') }}</summary>
        <div class="select">{{ $t('setting__update_commit_id') }}{{ commit_id }}</div>
        <div>{{ $t('setting__update_commit_date') }}{{ commit_date }}</div>
      </details>
    </div>
  </dd>
  <dd>
    <div v-if="versionInfo.canAutoUpdate" class="gap-top">
      <base-checkbox id="setting__update_tryAutoUpdate" :model-value="appSetting['common.tryAutoUpdate']" :label="$t('setting__update_try_auto_update')" @update:model-value="updateSetting({'common.tryAutoUpdate': $event})" />
    </div>
    <p v-else-if="!busy" id="setting__update_tryAutoUpdate" :class="$style.manual">
      {{ $t('ym_manual') }}
      <button type="button" @click="openUrl(releasesUrl)">{{ $t('ym_download') }} ↗</button>
    </p>
    <div class="gap-top">
      <base-checkbox id="setting__update_showChangeLog" :model-value="appSetting['common.showChangeLog']" :label="$t('setting__update_show_change_log')" @update:model-value="updateSetting({'common.showChangeLog': $event})" />
    </div>
  </dd>
</template>

<script>
import { RefreshCw } from '@lucide/vue'
import brandNote from '@renderer/assets/images/ym-music/note.png'
import { checkVersion } from '@renderer/core/useApp/useUpdate'
import { releasesUrl } from '@renderer/utils/update'
import { openUrl } from '@common/utils/electron'
import { computed } from '@common/utils/vueTools'
import { versionInfo } from '@renderer/store'
import { dateFormat, sizeFormate } from '@common/utils/common'
import { openDevTools } from '@renderer/utils/ipc'
import { useI18n } from '@renderer/plugins/i18n'
import { appSetting, updateSetting } from '@renderer/store/setting'

export default {
  name: 'SettingUpdate',
  components: { RefreshCw },
  setup() {
    let lastClickTime = 0
    let clickNum = 0
    const commit_id = COMMIT_ID
    const commit_date = dateFormat(COMMIT_DATE)

    const t = useI18n()

    const handleOpenDevTools = () => {
      if (window.performance.now() - lastClickTime > 1000) {
        if (clickNum > 0) clickNum = 0
      } else {
        if (clickNum > 4) {
          openDevTools()
          clickNum = 0
          return
        }
      }
      clickNum++
      lastClickTime = window.performance.now()
    }

    const downloadProgress = computed(() => {
      return versionInfo.status == 'downloading'
        ? versionInfo.downloadProgress
          ? `${versionInfo.downloadProgress.percent.toFixed(2)}% - ${sizeFormate(versionInfo.downloadProgress.transferred)}/${sizeFormate(versionInfo.downloadProgress.total)} - ${sizeFormate(versionInfo.downloadProgress.bytesPerSecond)}/s`
          : t('setting__update_init')
        : ''
    })

    const busy = computed(() => ['checking', 'downloading'].includes(versionInfo.status))
    const available = computed(() => !!versionInfo.newVersion && !versionInfo.isLatest && !versionInfo.isUnknown)
    const statusText = computed(() => {
      if (versionInfo.status == 'checking') return t('setting__update_checking')
      if (versionInfo.status == 'downloading') return downloadProgress.value
      if (versionInfo.status == 'downloaded') return t('ym_ready')
      if (versionInfo.isUnknown) return t('ym_failed')
      if (versionInfo.status == 'error') return t('ym_download_failed')
      if (versionInfo.isLatest) return t('ym_latest')
      if (available.value) return t('ym_available') + ' v' + versionInfo.newVersion.version
      return ''
    })

    const showUpdateModal = () => {
      versionInfo.showModal = true
    }

    return {
      versionInfo,
      brandNote,
      busy,
      available,
      statusText,
      openUrl,
      releasesUrl,
      checkVersion,
      handleOpenDevTools,
      showUpdateModal,
      appSetting,
      updateSetting,
      commit_id,
      commit_date,
    }
  },
}
</script>

<style lang="less" module>
.hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
  flex-wrap: wrap;
  img { width: 48px; height: 48px; object-fit: contain; }
  + progress { width: 100%; accent-color: var(--moss-action); }
}
.identity {
  flex: 1 1 140px;
  strong { font-size: 20px; font-weight: 650; }
  p { font-size: 13px; margin-top: 5px; line-height: 1.5; }
  p:empty { display: none; }
  button { border: 0; margin-left: 7px; color: var(--color-font-label); background: none; }
}
.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 16px;
  background: var(--moss-action);
  border: 0;
  color: var(--feature-action, #111);
  font-size: 13px;
  font-weight: 600;
  border-radius: var(--settings-control-radius);
  cursor: pointer;
  &:hover { filter: brightness(1.08); }
  &:disabled { opacity: .6; cursor: default; }
}
.tools, .manual {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px 18px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--color-font-label);
  button, summary { border: 0; background: none; cursor: pointer; font-size: inherit; color: inherit; }
  button:hover, summary:hover { text-decoration: underline; }
  details { margin-left: auto; min-width: 0; }
}
.manual { padding: 5px 0 12px; border-bottom: var(--divider); }
</style>
