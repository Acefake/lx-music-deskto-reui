import { onBeforeUnmount, watch } from '@common/utils/vueTools'
import {
  checkUpdate,
  downloadUpdate,
  onUpdateAvailable,
  onUpdateDownloaded,
  onUpdateError,
  onUpdateNotAvailable,
  onUpdateProgress,
  getIgnoreVersion,
  getLastStartInfo,
  saveLastStartInfo,
} from '@renderer/utils/ipc'
import { compareVer } from '@common/utils'
import { isShowChangeLog, versionInfo } from '@renderer/store'
import { getVersionInfo } from '@renderer/utils/update'
import { appSetting } from '@renderer/store/setting'

export const checkOnStartup = () => {
  if (versionInfo.status != 'idle') return
  versionInfo.status = 'checking'
  checkUpdate()
}

/** Refresh release information without starting an installer download. */
export const checkVersion = async() => {
  if (versionInfo.status != 'idle' && versionInfo.status != 'error') return
  versionInfo.status = 'checking'
  versionInfo.downloadProgress = null
  try {
    const info = await getVersionInfo()
    if (versionInfo.status != 'checking') return
    versionInfo.newVersion = info
    versionInfo.isLatest = compareVer(versionInfo.version, info.version) >= 0
    versionInfo.isUnknown = false
    versionInfo.status = 'idle'
  } catch {
    if (versionInfo.status != 'checking') return
    versionInfo.isLatest = false
    versionInfo.isUnknown = true
    versionInfo.status = 'error'
  }
}

export default () => {
  let isShowedChangeLog = false

  const handleShowChangeLog = () => {
    const latest = versionInfo.newVersion
    if (!latest || versionInfo.isUnknown) return
    isShowedChangeLog = true
    void getLastStartInfo().then((version) => {
      if (version == process.versions.app) return
      saveLastStartInfo(process.versions.app)
      if (!appSetting['common.showChangeLog']) return
      if (version) {
        if (compareVer(process.versions.app, version) < 0) return
        if (compareVer(version, latest.version) >= 0) return
      } else if (
        // 如果当前版本不在已发布的版本中，则不需要显示更新日志
        ![{ version: latest.version, desc: '' }, ...(latest.history ?? [])]
          .some(i => i.version == process.versions.app)
      ) return
      isShowChangeLog.value = true
    })
  }

  const showUpdateModal = () => {
    const current = versionInfo.newVersion
    void getVersionInfo().catch(() => current).then(async result => {
      if (current !== versionInfo.newVersion || versionInfo.status == 'downloaded' || versionInfo.status == 'error') return
      if (!result || result.version == '0.0.0') {
        versionInfo.isUnknown = true
        versionInfo.status = 'error'
        let ignoreFailTipTime = parseInt(localStorage.getItem('update__check_failed_tip') ?? '0')
        if (Date.now() - ignoreFailTipTime > 7 * 86400000) {
          versionInfo.showModal = true
        }
        return
      }
      if (current && current.version != result.version) result = current
      versionInfo.newVersion = result
      versionInfo.isUnknown = false
      if (compareVer(versionInfo.version, result.version) != -1) {
        versionInfo.status = 'idle'
        versionInfo.isLatest = true
        handleShowChangeLog()
        return
      }

      versionInfo.isLatest = false
      if (versionInfo.status == 'checking') versionInfo.status = 'idle'
      if (result.version == await getIgnoreVersion()) return
      versionInfo.showModal = true
    })
  }

  const rUpdateAvailable = onUpdateAvailable(({ params: info }) => {
    const startup = versionInfo.status == 'checking'
    versionInfo.canAutoUpdate = true
    versionInfo.newVersion = { version: info.version, desc: info.releaseNotes as string }
    versionInfo.isLatest = false
    versionInfo.isUnknown = false
    versionInfo.status = 'checking'
    void getIgnoreVersion().then(ignored => {
      if (info.version == ignored) {
        versionInfo.status = 'idle'
        return
      }
      if (startup && appSetting['common.tryAutoUpdate']) {
        versionInfo.status = 'downloading'
        downloadUpdate(info.version)
      }
      showUpdateModal()
    })
  })
  const rUpdateNotAvailable = onUpdateNotAvailable(({ params: info }) => {
    versionInfo.canAutoUpdate = true
    versionInfo.status = 'checking'
    versionInfo.newVersion = { version: info.version, desc: info.releaseNotes as string }
    showUpdateModal()
  })
  const showDownloadResult = async() => {
    const version = versionInfo.newVersion?.version
    if (version && version != await getIgnoreVersion()) versionInfo.showModal = true
  }
  const rUpdateError = onUpdateError(({ params }) => {
    versionInfo.canAutoUpdate = params != 'manual'
    if (versionInfo.status == 'downloading') {
      versionInfo.status = 'error'
      void showDownloadResult()
      return
    }
    versionInfo.newVersion = null
    versionInfo.status = 'checking'
    showUpdateModal()
  })
  const rUpdateProgress = onUpdateProgress(({ params: progress }) => {
    versionInfo.downloadProgress = progress
  })
  const rUpdateDownloaded = onUpdateDownloaded(({ params: info }) => {
    if (info.version != versionInfo.newVersion?.version) {
      versionInfo.newVersion = { version: info.version, desc: info.releaseNotes as string }
    }
    versionInfo.isLatest = false
    versionInfo.isUnknown = false
    versionInfo.status = 'downloaded'
    void showDownloadResult()
  })

  watch(() => versionInfo.showModal, (visible) => {
    if (visible || isShowedChangeLog || versionInfo.status == 'downloaded') return
    setTimeout(() => {
      handleShowChangeLog()
    }, 1000)
  })

  onBeforeUnmount(() => {
    rUpdateAvailable()
    rUpdateNotAvailable()
    rUpdateError()
    rUpdateProgress()
    rUpdateDownloaded()
  })
}
