<template lang="pug">
material-modal(:show="versionInfo.showModal" max-width="520px" min-width="400px" @close="handleClose")
  main(v-if="versionInfo.isLatest" :class="$style.main")
    header(:class="$style.hero")
      h2 已是最新版本
      div(:class="$style.verPills")
        span(:class="$style.verPill") 当前 v{{ versionInfo.version }}
        span(:class="[$style.verPill, $style.verPillAccent]") 最新 v{{ versionInfo.newVersion?.version }}
    div.scroll.select(:class="$style.info")
      div(:class="$style.noteCard")
        div(:class="$style.sectionLabel") 版本变化
        pre(:class="$style.desc" v-text="versionInfo.newVersion?.desc || '暂无更新说明'")
    div(:class="$style.footer")
      div(:class="$style.btns")
        button(v-if="versionInfo.status == 'checking'" type="button" :class="[$style.btn, $style.btnPrimary, $style.btnFull]" disabled)
          RefreshCw(:size="15" :class="$style.spin")
          span 检查更新中...
        button(v-else type="button" :class="[$style.btn, $style.btnPrimary, $style.btnFull]" @click="handleCheckUpdate")
          RefreshCw(:size="15")
          span 重新检查更新

  main(v-else-if="versionInfo.isUnknown" :class="$style.main")
    header(:class="$style.hero")
      h2 获取最新版本信息失败
      div(:class="$style.verPills")
        span(:class="$style.verPill") 当前 v{{ versionInfo.version }}
    div.scroll.select(:class="$style.info")
      div(:class="$style.noteCard")
        div(:class="$style.unknownDesc")
          p 更新信息获取失败，可能是无法访问 GitHub 导致的，请手动检查更新。
          p
            | 检查方法：打开
            button(type="button" :class="$style.inlineLink" aria-label="点击打开" @click="handleOpenUrl(releasesUrl)")
              span 软件发布页
              ExternalLink(:size="12")
            | ，查看「Latest」发布的
            strong 版本号
            | 与当前版本（v{{ versionInfo.version }}）对比是否一致。
          p 若一致则不必理会该弹窗，直接关闭即可；否则请手动下载新版本更新。
    div(:class="$style.footer")
      div(:class="$style.btns")
        button(type="button" :disabled="disabledIgnoreFailBtn" :class="[$style.btn, $style.btnSecondary]" @click="handleIgnoreFailTipClick") 一个星期内不再提醒
        button(v-if="versionInfo.status == 'error'" type="button" :class="[$style.btn, $style.btnPrimary]" @click="handleCheckUpdate")
          RefreshCw(:size="15")
          span 重新检查更新
        button(v-else type="button" :class="[$style.btn, $style.btnPrimary]" disabled)
          RefreshCw(:size="15" :class="$style.spin")
          span 检查更新中...

  main(v-else-if="versionInfo.status == 'downloaded'" :class="$style.main")
    header(:class="$style.hero")
      h2 新版本已准备就绪
      div(:class="$style.verPills")
        span(:class="$style.verPill") v{{ versionInfo.version }}
        ArrowRight(:size="13" :class="$style.verArrow")
        span(:class="[$style.verPill, $style.verPillAccent]") v{{ versionInfo.newVersion?.version }}
    div.scroll.select(:class="$style.info")
      div(:class="$style.noteCard")
        div(:class="$style.sectionLabel") 版本变化
        pre(:class="$style.desc" v-text="versionInfo.newVersion?.desc || '暂无更新说明'")
      div(v-if="history.length" :class="$style.history")
        div(:class="$style.sectionLabel") 历史版本
        div(v-for="(ver, index) in history" :key="index" :class="$style.historyItem")
          h4 v{{ ver.version }}
          pre(:class="$style.desc" v-text="ver.desc")
    div(:class="$style.footer")
      div(:class="$style.tipBox")
        p 新版本已下载完毕，你可以选择 <strong>立即重启更新</strong> 或稍后 <strong>关闭程序时</strong> 自动更新。
      div(:class="$style.btns")
        button(type="button" :class="[$style.btn, $style.btnPrimary, $style.btnFull]" @click="handleRestartClick")
          Rocket(:size="15")
          span 立即重启更新

  main(v-else :class="$style.main")
    header(:class="$style.hero")
      h2 发现新版本
      div(:class="$style.verPills")
        span(:class="$style.verPill") v{{ versionInfo.version }}
        ArrowRight(:size="13" :class="$style.verArrow")
        span(:class="[$style.verPill, $style.verPillAccent]") v{{ versionInfo.newVersion?.version }}
    div.scroll.select(:class="$style.info")
      div(:class="$style.noteCard")
        div(:class="$style.sectionLabel") 版本变化
        pre(:class="$style.desc" v-text="versionInfo.newVersion?.desc || '暂无更新说明'")
      div(v-if="history.length" :class="$style.history")
        div(:class="$style.sectionLabel") 历史版本
        div(v-for="(ver, index) in history" :key="index" :class="$style.historyItem")
          h4 v{{ ver.version }}
          pre(:class="$style.desc" v-text="ver.desc")
    div(:class="$style.footer")
      div(v-if="versionInfo.status == 'error'" :class="$style.errorBanner")
        CircleX(:size="15")
        span 自动下载失败，可点击重试或前往发布页手动下载安装。
      div(v-else-if="versionInfo.status == 'downloading'" :class="$style.progressWrap")
        div(:class="$style.progressMeta")
          span 正在下载更新...
          span(:class="$style.progressText") {{ progress }}
        div(:class="$style.progressTrack")
          div(:class="[$style.progressFill, { [$style.progressIndeterminate]: !versionInfo.downloadProgress }]" :style="progressBarStyle")
      div(:class="$style.linksRow")
        button(type="button" :class="$style.inlineLink" aria-label="点击打开" @click="handleOpenUrl(releasesUrl)")
          span 前往发布页手动下载
          ExternalLink(:size="12")
        span(:class="$style.dot") ·
        button(type="button" :class="$style.inlineLink" aria-label="点击打开" @click="handleOpenUrl(feedbackUrl)")
          span {{ $t('ym_feedback') }}
          ExternalLink(:size="12")
      div(:class="$style.btns")
        button(type="button" :class="[$style.btn, $style.btnSecondary]" @click="handleIgnoreClick") {{ isIgnored ? '取消忽略' : '忽略该版本' }}
        button(v-if="!versionInfo.canAutoUpdate" type="button" :class="[$style.btn, $style.btnPrimary]" @click="handleOpenUrl(releasesUrl)")
          ExternalLink(:size="15")
          span {{ $t('ym_download') }}
        button(v-else-if="versionInfo.status == 'downloading'" type="button" :class="[$style.btn, $style.btnPrimary]" disabled)
          RefreshCw(:size="15" :class="$style.spin")
          span 下载更新中...
        button(v-else type="button" :class="[$style.btn, $style.btnPrimary]" @click="handleDownloadClick")
          Download(:size="15")
          span {{ versionInfo.status == 'error' ? '重新下载更新' : '立即下载更新' }}
</template>

<script>
import { ArrowRight, CircleX, Download, ExternalLink, RefreshCw, Rocket } from '@lucide/vue'
import { compareVer, sizeFormate } from '@common/utils'
import { openUrl, clipboardWriteText } from '@common/utils/electron'
import { dialog } from '@renderer/plugins/Dialog'
import { checkVersion } from '@renderer/core/useApp/useUpdate'
import { feedbackUrl, releasesUrl } from '@renderer/utils/update'
import { versionInfo } from '@renderer/store'
import { getIgnoreVersion, saveIgnoreVersion, quitUpdate, downloadUpdate } from '@renderer/utils/ipc'

export default {
  components: {
    ArrowRight,
    CircleX,
    Download,
    ExternalLink,
    RefreshCw,
    Rocket,
  },
  setup() {
    return {
      versionInfo,
      releasesUrl,
      feedbackUrl,
    }
  },
  data() {
    return {
      ignoreVersion: null,
      disabledIgnoreFailBtn: true,
    }
  },
  computed: {
    history() {
      if (!this.versionInfo.newVersion?.history) return []
      let arr = []
      let currentVer = this.versionInfo.version
      this.versionInfo.newVersion?.history.forEach(ver => {
        if (compareVer(currentVer, ver.version) < 0) arr.push(ver)
      })

      return arr
    },
    progress() {
      return this.versionInfo.status == 'downloading'
        ? this.versionInfo.downloadProgress
          ? `${this.versionInfo.downloadProgress.percent.toFixed(1)}% · ${sizeFormate(this.versionInfo.downloadProgress.transferred)}/${sizeFormate(this.versionInfo.downloadProgress.total)} · ${sizeFormate(this.versionInfo.downloadProgress.bytesPerSecond)}/s`
          : '准备中...'
        : ''
    },
    progressBarStyle() {
      const percent = this.versionInfo.downloadProgress?.percent ?? 0
      return {
        width: `${Math.min(100, Math.max(0, percent))}%`,
      }
    },
    isIgnored() {
      return this.ignoreVersion == this.versionInfo.newVersion?.version
    },
  },
  created() {
    void getIgnoreVersion().then(version => {
      this.ignoreVersion = version
    })
    this.disabledIgnoreFailBtn = Date.now() - parseInt(localStorage.getItem('update__check_failed_tip') ?? '0') < 7 * 86400000
  },
  methods: {
    handleClose() {
      versionInfo.showModal = false
    },
    handleOpenUrl(url) {
      void openUrl(url)
    },
    handleRestartClick(event) {
      this.handleClose()
      event.currentTarget.disabled = true
      quitUpdate()
    },
    handleCopy(text) {
      clipboardWriteText(text)
    },
    async handleIgnoreClick() {
      if (this.isIgnored) {
        saveIgnoreVersion(this.ignoreVersion = null)
        return
      }

      if (this.history.length >= 2) {
        if (await dialog.confirm({
          type: 'info',
          title: '建议更新版本',
          message: window.i18n.t('update__ignore_tip', { num: this.history.length + 1 }),
          cancelButtonText: window.i18n.t('update__ignore_cancel'),
          confirmButtonText: window.i18n.t('update__ignore_confirm'),
        })) {
          setTimeout(() => {
            void dialog({
              type: 'info',
              title: '更新说明',
              message: window.i18n.t('update__ignore_confirm_tip'),
              confirmButtonText: window.i18n.t('update__ignore_confirm_tip_confirm'),
            })
          }, 500)
          return
        }
      }
      saveIgnoreVersion(this.ignoreVersion = this.versionInfo.newVersion?.version)
    },
    handleDownloadClick() {
      if (this.isIgnored) saveIgnoreVersion(this.ignoreVersion = null)
      versionInfo.downloadProgress = null
      versionInfo.status = 'downloading'
      downloadUpdate(versionInfo.newVersion.version)
    },
    handleCheckUpdate: checkVersion,
    handleIgnoreFailTipClick() {
      localStorage.setItem('update__check_failed_tip', Date.now().toString())
      this.disabledIgnoreFailBtn = true
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.main {
  position: relative;
  padding: 0 0 20px;
  min-width: 400px;
  max-width: 520px;
  display: flex;
  flex-flow: column nowrap;
  overflow: hidden;

  * {
    box-sizing: border-box;
  }
}

.hero {
  flex: none;
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;
  padding: 20px 56px 16px 22px;

  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--color-font);
    line-height: 1.25;
  }
}

.verPills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.verPill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: @radius-pill;
  font-size: 11.5px;
  font-weight: 500;
  background: color-mix(in srgb, var(--color-font) 7%, transparent);
  color: color-mix(in srgb, var(--color-font) 74%, transparent);
  line-height: 1.4;
}

.verPillAccent {
  background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 18%, transparent);
  color: var(--moss-action, var(--color-primary));
  font-weight: 600;
}

.verArrow {
  color: color-mix(in srgb, var(--color-font) 42%, transparent);
}

.info {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 0 22px;
  display: flex;
  flex-flow: column nowrap;
  gap: 12px;
}

.noteCard {
  padding: 14px 16px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-font) 4%, transparent);
  border: 1Px solid var(--divider-color, rgba(128, 128, 128, .12));
}

.sectionLabel {
  font-size: 12px;
  font-weight: 600;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
  margin-bottom: 8px;
  letter-spacing: .02em;
}

.desc {
  margin: 0;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.65;
  color: color-mix(in srgb, var(--color-font) 88%, transparent);
  white-space: pre-wrap;
  word-break: break-word;
}

.unknownDesc {
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;

  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.65;
    color: color-mix(in srgb, var(--color-font) 86%, transparent);
  }
}

.history {
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;
}

.historyItem {
  padding: 12px 14px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-font) 3%, transparent);
  border: 1Px solid var(--divider-color, rgba(128, 128, 128, .1));

  h4 {
    margin: 0 0 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-font);
  }
}

.footer {
  flex: none;
  padding: 16px 22px 0;
  display: flex;
  flex-flow: column nowrap;
  gap: 12px;
}

.tipBox {
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(34, 197, 94, .1);
  color: color-mix(in srgb, var(--color-font) 88%, transparent);
  font-size: 12.5px;
  line-height: 1.5;

  p {
    margin: 0;
  }
}

.errorBanner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(239, 68, 68, .12);
  color: #ef4444;
  font-size: 12.5px;
  line-height: 1.45;

  svg {
    flex: none;
  }
}

.progressWrap {
  display: flex;
  flex-flow: column nowrap;
  gap: 6px;
}

.progressMeta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  color: color-mix(in srgb, var(--color-font) 72%, transparent);
}

.progressText {
  font-variant-numeric: tabular-nums;
}

.progressTrack {
  width: 100%;
  height: 6px;
  border-radius: @radius-pill;
  background: color-mix(in srgb, var(--color-font) 10%, transparent);
  overflow: hidden;
}

.progressFill {
  height: 100%;
  border-radius: @radius-pill;
  background: var(--moss-action, var(--color-primary));
  transition: width .25s ease;
}

.progressIndeterminate {
  width: 36% !important;
  animation: indeterminate 1.4s ease-in-out infinite;
}

.linksRow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12.5px;
  color: color-mix(in srgb, var(--color-font) 56%, transparent);
}

.inlineLink {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--moss-action, var(--color-primary));
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity .16s ease, background-color .16s ease;

  &:hover {
    opacity: .85;
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 10%, transparent);
  }
}

.dot {
  opacity: .5;
}

.btns {
  display: flex;
  flex-flow: row nowrap;
  gap: 10px;
}

.btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: background-color .16s ease, opacity .16s ease, transform .14s ease;

  &:active:not([disabled]) {
    transform: scale(.98);
  }

  &[disabled] {
    opacity: .5;
    cursor: default;
  }
}

.btnFull {
  width: 100%;
}

.btnSecondary {
  background: color-mix(in srgb, var(--color-font) 7%, transparent);
  color: var(--color-font);

  &:hover:not([disabled]) {
    background: color-mix(in srgb, var(--color-font) 13%, transparent);
  }
}

.btnPrimary {
  background: var(--moss-action, var(--color-primary));
  color: var(--feature-action, #111);
  font-weight: 600;

  &:hover:not([disabled]) {
    opacity: .9;
  }
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes indeterminate {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
}
</style>
