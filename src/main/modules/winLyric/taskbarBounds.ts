import { execFile } from 'node:child_process'
import { screen } from 'electron'
import { isWin } from '@common/utils'

export interface TaskbarMetrics {
  trayTop: number
  trayBottom: number
  safeLeft: number
  safeRight: number
  isLightTaskbar: boolean
}

let cachedMetrics: TaskbarMetrics | null = null
let probing = false
let reprobeQueued = false
let pendingCallbacks: Array<() => void> = []

const PROBE_SCRIPT = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class LxTaskbarProbe {
  [StructLayout(LayoutKind.Sequential)]
  public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] public static extern IntPtr SetProcessDpiAwarenessContext(IntPtr value);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern IntPtr FindWindow(string cls, string title);
  [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr parent, IntPtr after, string cls, string title);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT r);
  public static string Run() {
    try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { try { SetProcessDPIAware(); } catch {} }
    IntPtr tray = FindWindow("Shell_TrayWnd", null);
    if (tray == IntPtr.Zero) return "";
    RECT tr; GetWindowRect(tray, out tr);
    IntPtr notify = FindWindowEx(tray, IntPtr.Zero, "TrayNotifyWnd", null);
    RECT nr = new RECT();
    if (notify != IntPtr.Zero) GetWindowRect(notify, out nr);
    IntPtr rebar = FindWindowEx(tray, IntPtr.Zero, "ReBarWindow32", null);
    RECT rr = new RECT();
    if (rebar != IntPtr.Zero) GetWindowRect(rebar, out rr);
    return string.Format("{0},{1},{2},{3}|{4},{5},{6},{7}|{8},{9},{10},{11}",
      tr.Left, tr.Top, tr.Right, tr.Bottom,
      nr.Left, nr.Top, nr.Right, nr.Bottom,
      rr.Left, rr.Top, rr.Right, rr.Bottom);
  }
}
"@
$rects = [LxTaskbarProbe]::Run()
if ($rects) {
  $p = Get-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize" -ErrorAction SilentlyContinue
  $a = Get-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" -ErrorAction SilentlyContinue
  $light = if ($null -ne $p.SystemUsesLightTheme) { [int]$p.SystemUsesLightTheme } else { 0 }
  $al = if ($null -ne $a.TaskbarAl) { [int]$a.TaskbarAl } else { 1 }
  $da = if ($null -ne $a.TaskbarDa) { [int]$a.TaskbarDa } else { 1 }
  "$rects|$light,$al,$da"
}
`

export const getCachedTaskbarMetrics = (): TaskbarMetrics | null => cachedMetrics

export const refreshTaskbarMetrics = (onUpdated?: () => void) => {
  if (!isWin) return
  if (onUpdated) pendingCallbacks.push(onUpdated)
  if (probing) {
    reprobeQueued = true
    return
  }
  probing = true
  reprobeQueued = false
  execFile(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', PROBE_SCRIPT],
    { timeout: 5000, windowsHide: true },
    (err, stdout) => {
      probing = false
      const callbacks = pendingCallbacks
      pendingCallbacks = []

      if (err == null && stdout) {
        const line = stdout.trim().split(/\r?\n/).pop()?.trim()
        const segments = line ? line.split('|') : []
        const rectParts = segments.slice(0, 3).map(p => p.split(',').map(Number))
        const metaParts = segments[3] ? segments[3].split(',').map(Number) : [0, 1, 1]
        if (rectParts.length === 3 && !rectParts.some(p => p.length !== 4 || p.some(Number.isNaN))) {
          const display = screen.getPrimaryDisplay()
          const scale = display.scaleFactor ?? 1
          const { bounds } = display
          const [tr, nr, rr] = rectParts
          const isLightTaskbar = metaParts[0] === 1
          const taskbarAl = Number.isNaN(metaParts[1]) ? 1 : metaParts[1]
          const taskbarDa = Number.isNaN(metaParts[2]) ? 1 : metaParts[2]

          const trayLeft = Math.round(tr[0] / scale)
          const trayTop = Math.round(tr[1] / scale)
          const trayRight = Math.round(tr[2] / scale)
          const trayBottom = Math.round(tr[3] / scale)
          const trayWidth = trayRight - trayLeft
          const trayHeight = trayBottom - trayTop
          const isHorizontal = trayWidth > trayHeight && trayHeight >= 20 && trayHeight <= 120
          const isVisibleOnScreen = trayTop < bounds.y + bounds.height - 8 && trayBottom > bounds.y + 8

          if (isHorizontal && isVisibleOnScreen) {
            const notifyLeft = nr[2] > nr[0] ? Math.round(nr[0] / scale) : bounds.x + bounds.width
            const rebarRight = rr[2] > rr[0] ? Math.round(rr[2] / scale) : bounds.x
            // On left-aligned Windows 11 taskbar with Widgets enabled, the XAML weather widget sits immediately left of TrayNotifyWnd.
            const rightWidgetReserve = taskbarAl === 0 && taskbarDa !== 0 ? 176 : 8

            // Leave a clean gap so the widget never overlaps system tray icons, weather widget, or taskbar app icons
            const safeRight = notifyLeft > bounds.x + 220 + rightWidgetReserve
              ? notifyLeft - rightWidgetReserve
              : bounds.x + bounds.width - 8
            const safeLeft = rebarRight > bounds.x && rebarRight < safeRight - 220 ? rebarRight + 8 : bounds.x + 8

            cachedMetrics = {
              trayTop,
              trayBottom,
              safeLeft,
              safeRight,
              isLightTaskbar,
            }
          } else {
            cachedMetrics = null
          }
          for (const cb of callbacks) cb()
        }
      }

      if (reprobeQueued) {
        reprobeQueued = false
        refreshTaskbarMetrics()
      }
    },
  )
}
