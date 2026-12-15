import { screen } from 'electron'
import { isWin } from '@common/utils'
import { getCachedTaskbarMetrics } from './taskbarBounds'

// 设置窗口位置、大小
export let minWidth = 38
export let minHeight = 38
export const taskbarDefaultWidth = 360

export const getTaskbarBounds = (savedX?: number | null, width = taskbarDefaultWidth): Electron.Rectangle => {
  const display = screen.getPrimaryDisplay()
  const { bounds, workArea } = display
  const metrics = getCachedTaskbarMetrics()

  const bottomGap = (bounds.y + bounds.height) - (workArea.y + workArea.height)
  const topGap = workArea.y - bounds.y
  const hasBottomBar = bottomGap >= 30 && bottomGap <= 120
  const hasTopBar = !hasBottomBar && topGap >= 30 && topGap <= 120
  const rawHeight = metrics && metrics.trayBottom > metrics.trayTop
    ? metrics.trayBottom - metrics.trayTop
    : (hasBottomBar ? bottomGap : (hasTopBar ? topGap : 44))
  const height = Math.max(minHeight, Math.min(60, rawHeight - 4))
  const vOffset = Math.max(0, Math.floor((rawHeight - height) / 2))
  const baseY = metrics && metrics.trayBottom > metrics.trayTop
    ? metrics.trayTop
    : hasBottomBar
      ? workArea.y + workArea.height
      : hasTopBar
        ? bounds.y
        : workArea.y + workArea.height - rawHeight
  const y = Math.min(bounds.y + bounds.height - height, Math.max(bounds.y, baseY + vOffset))

  const safeLeft = metrics ? metrics.safeLeft : workArea.x + 8
  const safeRight = metrics
    ? metrics.safeRight
    : isWin
      ? bounds.x + bounds.width - 260
      : workArea.x + workArea.width - 16
  const availWidth = Math.max(220, safeRight - safeLeft)
  const w = Math.max(220, Math.min(availWidth, width))
  const maxX = Math.max(safeLeft, safeRight - w)
  const x = savedX == null
    ? maxX
    : Math.max(safeLeft, Math.min(maxX, savedX))
  return { x, y, width: w, height }
}


// const updateBounds = (bounds: Bounds) => {
//   bounds.x = bounds.x
//   return bounds
// }

/**
 *
 * @param bounds 当前设置
 * @param param 新设置（相对于当前设置）
 * @returns
 */
export const getLyricWindowBounds = (bounds: Electron.Rectangle, { x, y, w, h }: LX.DesktopLyric.NewBounds): Electron.Rectangle => {
  if (global.lx.appSetting['desktopLyric.taskbarMode']) {
    return getTaskbarBounds(bounds.x + x, bounds.width || taskbarDefaultWidth)
  }
  if (w < minWidth) w = minWidth
  if (h < minHeight) h = minHeight

  if (global.lx.appSetting['desktopLyric.isLockScreen']) {
    if (!global.envParams.workAreaSize) return bounds
    const maxWinW = global.envParams.workAreaSize.width
    const maxWinH = global.envParams.workAreaSize.height

    if (w > maxWinW) w = maxWinW
    if (h > maxWinH) h = maxWinH

    const maxX = global.envParams.workAreaSize.width - w
    const maxY = global.envParams.workAreaSize.height - h

    x += bounds.x
    y += bounds.y

    if (x > maxX) x = maxX
    else if (x < 0) x = 0

    if (y > maxY) y = maxY
    else if (y < 0) y = 0
  } else {
    y += bounds.y
    x += bounds.x
  }

  // console.log('util bounds', bounds)
  return { width: w, height: h, x, y }
}


export const watchConfigKeys = [
  'desktopLyric.enable',
  'desktopLyric.taskbarMode',
  'desktopLyric.isLock',
  'desktopLyric.isAlwaysOnTop',
  'desktopLyric.isAlwaysOnTopLoop',
  'desktopLyric.isShowTaskbar',
  'desktopLyric.pauseHide',
  'desktopLyric.audioVisualization',
  'desktopLyric.width',
  'desktopLyric.height',
  'desktopLyric.x',
  'desktopLyric.y',
  'desktopLyric.isLockScreen',
  'desktopLyric.isDelayScroll',
  'desktopLyric.scrollAlign',
  'desktopLyric.isHoverHide',
  'desktopLyric.direction',
  'desktopLyric.style.align',
  'desktopLyric.style.lyricUnplayColor',
  'desktopLyric.style.lyricPlayedColor',
  'desktopLyric.style.lyricShadowColor',
  'desktopLyric.style.font',
  'desktopLyric.style.fontSize',
  'desktopLyric.style.lineGap',
  // 'desktopLyric.style.fontWeight',
  'desktopLyric.style.opacity',
  'desktopLyric.style.ellipsis',
  'desktopLyric.style.isFontWeightFont',
  'desktopLyric.style.isFontWeightLine',
  'desktopLyric.style.isFontWeightExtended',
  'desktopLyric.style.isZoomActiveLrc',
  'common.langId',
  'player.isShowLyricTranslation',
  'player.isShowLyricRoma',
  'player.isSwapLyricTranslationAndRoma',
  'player.isPlayLxlrc',
  'player.playbackRate',
] satisfies Array<keyof LX.AppSetting>

export const buildLyricConfig = (appSetting: Partial<LX.AppSetting>): Partial<LX.DesktopLyric.Config> => {
  const setting: Partial<LX.DesktopLyric.Config> = {}
  for (const key of watchConfigKeys) {
    // @ts-expect-error
    if (key in appSetting) setting[key] = appSetting[key]
  }
  return setting
}

export const initWindowSize = (x: LX.AppSetting['desktopLyric.x'], y: LX.AppSetting['desktopLyric.y'], width: LX.AppSetting['desktopLyric.width'], height: LX.AppSetting['desktopLyric.height']) => {
  if (x == null || y == null) {
    if (width < minWidth) width = minWidth
    if (height < minHeight) height = minHeight
    if (global.envParams.workAreaSize) {
      x = global.envParams.workAreaSize.width - width
      y = global.envParams.workAreaSize.height - height
    } else {
      x = y = 0
    }
  } else {
    let bounds = getLyricWindowBounds({ x, y, width, height }, { x: 0, y: 0, w: width, h: height })
    x = bounds.x
    y = bounds.y
    width = bounds.width
    height = bounds.height
  }
  return {
    x,
    y,
    width,
    height,
  }
}
