<template lang="pug">
material-modal(:show="isShowChangeLog" max-width="540px" min-width="400px" @close="isShowChangeLog = false")
  main(:class="$style.main")
    header(:class="$style.hero")
      h2 当前版本更新日志
      div(:class="$style.verPills")
        span(:class="$style.verPill") 当前 v{{ versionInfo.version }}
        span(v-if="!info.isLatest && versionInfo.newVersion?.version" :class="$style.verPillAccent") 新版本 v{{ versionInfo.newVersion.version }}
    div.scroll.select(:class="$style.info")
      div(v-if="info.desc" :class="$style.noteCard")
        div(:class="$style.sectionLabel") 版本变化
        pre(:class="$style.desc" v-text="info.desc")
      div(v-if="info.history.length" :class="$style.history")
        div(:class="$style.sectionLabel") 历史版本
        div(v-for="(ver, index) in info.history" :key="index" :class="$style.historyItem")
          h4 v{{ ver.version }}
          pre(:class="$style.desc" v-text="ver.desc")

    div(:class="$style.footer")
      div(v-if="!info.isLatest" :class="$style.updateBanner")
        Sparkles(:size="15")
        span 发现新版本 (v{{ versionInfo.newVersion.version }})，建议前往「设置 → 软件更新」升级。
      div(:class="$style.tipCard")
        p 为了减少疑问，建议阅读更新日志了解当前版本的变化。
        p
          | 若遇到问题可以阅读
          button(type="button" :class="$style.inlineLink" aria-label="点击打开" @click="openUrl('https://lyswhut.github.io/lx-music-doc/desktop/faq')")
            span 桌面版常见问题
            ExternalLink(:size="12")
          | 。
</template>

<script>
import { ExternalLink, Sparkles } from '@lucide/vue'
import { compareVer } from '@common/utils'
import { openUrl, clipboardWriteText } from '@common/utils/electron'
import { versionInfo, isShowChangeLog } from '@renderer/store'
import { getLastStartInfo } from '@renderer/utils/ipc'
import { computed, ref } from '@common/utils/vueTools'

export default {
  components: {
    ExternalLink,
    Sparkles,
  },
  setup() {
    const lastStartVersion = ref(null)
    void getLastStartInfo().then(version => {
      lastStartVersion.value = version
    })

    const info = computed(() => {
      let currentVer = process.versions.app
      let lastStartVer = lastStartVersion.value
      let info = {
        version: '',
        desc: '',
        history: [],
        isLatest: true,
      }
      if (!versionInfo.newVersion?.history) return info
      info.isLatest = compareVer(currentVer, versionInfo.newVersion.version) >= 0

      const history = [{ version: versionInfo.newVersion.version, desc: versionInfo.newVersion.desc }, ...versionInfo.newVersion.history]

      if (lastStartVer) {
        for (const ver of history) {
          switch (compareVer(ver.version, currentVer)) {
            case 0:
              info.version = ver.version
              info.desc = ver.desc
              break
            case -1:
              if (compareVer(lastStartVer, ver.version) < 0) info.history.push(ver)
          }
        }
      } else {
        const verInfo = history.find(v => v.version == currentVer)
        if (verInfo) {
          info.version = verInfo.version
          info.desc = verInfo.desc
        } else {
          info.desc = '未找到当前版本的更新日志'
          info.version = currentVer
        }
      }

      return info
    })
    return {
      openUrl,
      clipboardWriteText,
      versionInfo,
      info,
      isShowChangeLog,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(400px, 540px);
}

.hero {
  .modal-hero();
  gap: 8px;

  h2 {
    .modal-title();
  }
}

.verPills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.verPill {
  .modal-pill();
}

.verPillAccent {
  .modal-pill-accent();
}

.info {
  .modal-body();
  display: flex;
  flex-flow: column nowrap;
  gap: 12px;
}

.noteCard {
  .modal-card();
}

.sectionLabel {
  .modal-section-label();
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
  .modal-footer();
}

.updateBanner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 14%, transparent);
  color: var(--moss-action, var(--color-primary));
  font-size: 12.5px;
  line-height: 1.45;

  svg {
    flex: none;
  }
}

.tipCard {
  display: flex;
  flex-flow: column nowrap;
  gap: 4px;
  font-size: 12.5px;
  color: color-mix(in srgb, var(--color-font) 64%, transparent);
  line-height: 1.5;

  p {
    margin: 0;
  }
}

.inlineLink {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--moss-action, var(--color-primary));
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    opacity: .85;
  }
}
</style>
