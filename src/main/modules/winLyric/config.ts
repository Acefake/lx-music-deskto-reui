import { isLinux, isWin } from '@common/utils'
import { closeWindow, createWindow, getBounds, isExistWindow, alwaysOnTopTools, setAlwaysOnTop, setBounds, setIgnoreMouseEvents, setResizeable, setSkipTaskbar, syncTaskbarTheme } from './main'
import { sendConfigChange, sendMouseLeave } from './rendererEvent'
import { buildLyricConfig, getLyricWindowBounds, getTaskbarBounds, initWindowSize, watchConfigKeys } from './utils'
import { refreshTaskbarMetrics } from './taskbarBounds'
import { mouseCheckTools } from './mouseCheckTools'

let isLock: boolean
let isEnable: boolean
let isTaskbarMode: boolean
let isAlwaysOnTop: boolean
let isAlwaysOnTopLoop: boolean
let isShowTaskbar: boolean
let isLockScreen: boolean
let isHoverHide: boolean


export const setLrcConfig = (keys: Array<keyof LX.AppSetting>, setting: Partial<LX.AppSetting>) => {
  if (!watchConfigKeys.some(key => keys.includes(key))) return

  if (isExistWindow()) {
    sendConfigChange(buildLyricConfig(setting))
    const inTaskbarMode = global.lx.appSetting['desktopLyric.taskbarMode']
    if (keys.includes('desktopLyric.taskbarMode') && isTaskbarMode != inTaskbarMode) {
      isTaskbarMode = inTaskbarMode
      if (isTaskbarMode) {
        setIgnoreMouseEvents(false)
        mouseCheckTools.cacnelCheck()
        setSkipTaskbar(true)
        setResizeable(false)
        setBounds(getTaskbarBounds(global.lx.appSetting['desktopLyric.taskbarX']))
        syncTaskbarTheme()
        refreshTaskbarMetrics(() => {
          if (isExistWindow() && global.lx.appSetting['desktopLyric.taskbarMode']) {
            setBounds(getTaskbarBounds(global.lx.appSetting['desktopLyric.taskbarX']))
            syncTaskbarTheme()
          }
        })
        setAlwaysOnTop(true, 'screen-saver')
        alwaysOnTopTools.startLoop()
      } else {
        setResizeable(isWin)
        isShowTaskbar = global.lx.appSetting['desktopLyric.isShowTaskbar']
        setSkipTaskbar(!isShowTaskbar)
        setBounds(initWindowSize(
          global.lx.appSetting['desktopLyric.x'],
          global.lx.appSetting['desktopLyric.y'],
          global.lx.appSetting['desktopLyric.width'],
          global.lx.appSetting['desktopLyric.height'],
        ))
        isAlwaysOnTop = global.lx.appSetting['desktopLyric.isAlwaysOnTop']
        isAlwaysOnTopLoop = global.lx.appSetting['desktopLyric.isAlwaysOnTopLoop']
        alwaysOnTopTools.setAlwaysOnTop(isAlwaysOnTopLoop)
        if (isAlwaysOnTop && isAlwaysOnTopLoop) {
          alwaysOnTopTools.startLoop()
        } else {
          alwaysOnTopTools.clearLoop()
        }
        isLock = global.lx.appSetting['desktopLyric.isLock']
        isHoverHide = global.lx.appSetting['desktopLyric.isHoverHide']
        if (isLock) {
          setIgnoreMouseEvents(true, { forward: !isLinux && isHoverHide })
          mouseCheckTools.runCheck(sendMouseLeave)
        } else {
          setIgnoreMouseEvents(false, { forward: !isLinux && isHoverHide })
          if (!isLinux && isHoverHide) mouseCheckTools.runCheck(sendMouseLeave)
          else mouseCheckTools.cacnelCheck()
        }
      }
    }
    if (keys.includes('desktopLyric.isLock') && isLock != global.lx.appSetting['desktopLyric.isLock']) {
      isLock = global.lx.appSetting['desktopLyric.isLock']
      if (!inTaskbarMode) {
        if (isLock) {
          setIgnoreMouseEvents(true, { forward: !isLinux && global.lx.appSetting['desktopLyric.isHoverHide'] })
          mouseCheckTools.runCheck(sendMouseLeave)
        } else {
          setIgnoreMouseEvents(false, { forward: !isLinux && global.lx.appSetting['desktopLyric.isHoverHide'] })
          mouseCheckTools.cacnelCheck()
        }
      }
    }
    if (keys.includes('desktopLyric.isHoverHide') && isHoverHide != global.lx.appSetting['desktopLyric.isHoverHide']) {
      isHoverHide = global.lx.appSetting['desktopLyric.isHoverHide']
      if (!inTaskbarMode && !isLinux) {
        setIgnoreMouseEvents(global.lx.appSetting['desktopLyric.isLock'], { forward: isHoverHide })
        if (isHoverHide) {
          mouseCheckTools.runCheck(sendMouseLeave)
        } else {
          mouseCheckTools.cacnelCheck()
        }
      }
    }
    if (keys.includes('desktopLyric.isAlwaysOnTop') && isAlwaysOnTop != global.lx.appSetting['desktopLyric.isAlwaysOnTop']) {
      isAlwaysOnTop = global.lx.appSetting['desktopLyric.isAlwaysOnTop']
      if (!inTaskbarMode) {
        alwaysOnTopTools.setAlwaysOnTop(global.lx.appSetting['desktopLyric.isAlwaysOnTopLoop'])
        if (isAlwaysOnTop && global.lx.appSetting['desktopLyric.isAlwaysOnTopLoop']) {
          alwaysOnTopTools.startLoop()
        } else alwaysOnTopTools.clearLoop()
      }
    }
    if (keys.includes('desktopLyric.isShowTaskbar') && isShowTaskbar != global.lx.appSetting['desktopLyric.isShowTaskbar']) {
      isShowTaskbar = global.lx.appSetting['desktopLyric.isShowTaskbar']
      if (!inTaskbarMode) {
        setSkipTaskbar(!isShowTaskbar)
      }
    }
    if (keys.includes('desktopLyric.isAlwaysOnTopLoop') && isAlwaysOnTopLoop != global.lx.appSetting['desktopLyric.isAlwaysOnTopLoop']) {
      isAlwaysOnTopLoop = global.lx.appSetting['desktopLyric.isAlwaysOnTopLoop']
      if (!inTaskbarMode && global.lx.appSetting['desktopLyric.isAlwaysOnTop']) {
        if (isAlwaysOnTopLoop) {
          alwaysOnTopTools.startLoop()
        } else {
          alwaysOnTopTools.clearLoop()
        }
      }
    }
    if (keys.includes('desktopLyric.isLockScreen') && isLockScreen != global.lx.appSetting['desktopLyric.isLockScreen']) {
      isLockScreen = global.lx.appSetting['desktopLyric.isLockScreen']
      if (!inTaskbarMode && isLockScreen) {
        setBounds(getLyricWindowBounds(getBounds()!, {
          x: 0,
          y: 0,
          w: global.lx.appSetting['desktopLyric.width'],
          h: global.lx.appSetting['desktopLyric.height'],
        }))
      }
    }
    if (keys.includes('desktopLyric.x') && setting['desktopLyric.x'] == null) {
      if (inTaskbarMode) {
        global.lx.event_app.update_config({ 'desktopLyric.taskbarX': null })
        setBounds(getTaskbarBounds(null))
      } else {
        setBounds(initWindowSize(
          global.lx.appSetting['desktopLyric.x'],
          global.lx.appSetting['desktopLyric.y'],
          global.lx.appSetting['desktopLyric.width'],
          global.lx.appSetting['desktopLyric.height'],
        ))
      }
    }
  }
  if (keys.includes('desktopLyric.enable') && isEnable != global.lx.appSetting['desktopLyric.enable']) {
    isEnable = global.lx.appSetting['desktopLyric.enable']
    if (global.lx.appSetting['desktopLyric.enable']) {
      createWindow()
    } else {
      alwaysOnTopTools.clearLoop()
      mouseCheckTools.cacnelCheck()
      closeWindow()
    }
  }
}
