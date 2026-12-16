import { shell, clipboard, ipcRenderer } from 'electron'
import { CMMON_EVENT_NAME } from '@common/ipcNames'


/**
 * 在资源管理器中打开目录
 * @param {string} dir
 */
export const openDirInExplorer = (dir: string) => {
  shell.showItemInFolder(dir)
}


/**
 * 在浏览器打开URL
 * @param {*} url
 */
export const openUrl = async(url: string) => {
  if (!/^https?:\/\//.test(url)) return
  await shell.openExternal(url)
}


/**
 * 复制文本到剪贴板
 * @param str
 */
export const clipboardWriteText = (str: string) => {
  if (process.type === 'renderer') {
    void ipcRenderer.invoke(CMMON_EVENT_NAME.clipboard_write_text, str).catch(() => {})
  } else {
    void Promise.resolve(clipboard.writeText(str)).catch(() => {})
  }
}

/**
 * 从剪贴板读取文本
 * @returns
 */
export const clipboardReadText = async(): Promise<string> => {
  if (process.type === 'renderer') {
    return await ipcRenderer.invoke(CMMON_EVENT_NAME.clipboard_read_text) as string
  }
  return clipboard.readText()
}


export const encodePath = (path: string) => {
  // https://github.com/lyswhut/lx-music-desktop/issues/963
  // https://github.com/lyswhut/lx-music-desktop/issues/1461
  return path.replaceAll('%', '%25').replaceAll('#', '%23')
}
