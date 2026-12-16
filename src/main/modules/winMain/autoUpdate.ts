import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { autoUpdater } from 'electron-updater'
import { log, isWin } from '@common/utils'
import { mainOn } from '@common/mainIpc'
import { isExistWindow, sendEvent } from './index'
import { WIN_MAIN_RENDERER_EVENT_NAME } from '@common/ipcNames'

autoUpdater.logger = log
autoUpdater.autoDownload = false

interface WaitEvent {
  type: string
  info: any
}

const handleSendEvent = (action: WaitEvent) => {
  if (isExistWindow()) {
    setTimeout(() => { // 延迟发送事件，过早发送可能渲染进程还没启动完成
      sendEvent(action.type, action.info)
    }, 1000)
  }
}

export default () => {
  autoUpdater.on('update-not-available', info => {
    log.info('Update not available.')
    handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_not_available, info })
  })
  autoUpdater.on('error', err => {
    log.info('Error in auto-updater.')
    handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_error, info: err.message })
  })
  autoUpdater.on('download-progress', progressObj => {
    handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_progress, info: progressObj })
  })
  autoUpdater.on('update-downloaded', info => {
    log.info('Update downloaded.')
    handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_downloaded, info })
  })

  mainOn(WIN_MAIN_RENDERER_EVENT_NAME.update_check, () => {
    void checkUpdate()
  })

  mainOn<string>(WIN_MAIN_RENDERER_EVENT_NAME.update_download_update, ({ params: version }) => {
    void checkUpdate(version)
  })

  mainOn(WIN_MAIN_RENDERER_EVENT_NAME.quit_update, () => {
    global.lx.isSkipTrayQuit = true

    setTimeout(() => {
      autoUpdater.quitAndInstall(true, true)
    }, 1000)
  })
}

const supportsAutoUpdate = () => isWin && process.arch == 'x64' && autoUpdater.isUpdaterActive() &&
  !process.env.PORTABLE_EXECUTABLE_DIR && existsSync(join(process.resourcesPath, 'app-update.yml'))

// Revalidate the requested version against the installer feed before downloading.
const checkUpdate = async(requestedVersion?: string) => {
  if (!supportsAutoUpdate()) {
    handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_error, info: 'manual' })
    return
  }
  try {
    const result = await autoUpdater.checkForUpdates()
    if (!result?.isUpdateAvailable) return
    if (result.updateInfo.version != requestedVersion) {
      handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_available, info: result.updateInfo })
      return
    }
    const timer = setTimeout(() => {
      result.cancellationToken?.cancel()
      handleSendEvent({ type: WIN_MAIN_RENDERER_EVENT_NAME.update_error, info: 'timeout' })
    }, 60 * 60 * 1000)
    try {
      await autoUpdater.downloadUpdate(result.cancellationToken)
    } finally {
      clearTimeout(timer)
    }
  } catch (error) {
    // electron-updater also forwards failures through its error event.
    log.error(error)
  }
}
