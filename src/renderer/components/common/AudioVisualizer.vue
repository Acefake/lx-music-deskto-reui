<template>
  <div :class="$style.content">
    <canvas ref="dom_canvas" :class="$style.canvas" />
  </div>
</template>

<script>
import { ref, onBeforeUnmount, onMounted } from '@common/utils/vueTools'
import { getAnalyser } from '@renderer/plugins/player'
import { isPlay } from '@renderer/store/player/state'

const BAR_COUNT = 64
const HALF_BARS = BAR_COUNT / 2
const FALL_EPSILON = 0.35

const parseColorToRgb = (raw) => {
  if (!raw) return null
  const val = raw.trim()
  const rgbMatch = val.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i)
  if (rgbMatch) {
    return `${Math.round(Number(rgbMatch[1]))}, ${Math.round(Number(rgbMatch[2]))}, ${Math.round(Number(rgbMatch[3]))}`
  }
  const hexMatch = val.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i)
  if (hexMatch) {
    let hex = hexMatch[1]
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('')
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    return `${r}, ${g}, ${b}`
  }
  return null
}

export default {
  setup() {
    const dom_canvas = ref(null)
    const analyser = getAnalyser()

    let ctx = null
    let bufferLength = 0
    let dataArray = null
    let width = 0
    let height = 0
    let dpr = 1
    let isPlaying = false
    let animationFrameId = null
    let colorRgb = '128, 128, 128'
    let colorCheckCounter = 0

    const smoothHeights = new Float32Array(BAR_COUNT)

    const refreshThemeColor = () => {
      const styles = getComputedStyle(document.documentElement)
      const candidates = [
        styles.getPropertyValue('--moss-action'),
        styles.getPropertyValue('--color-primary'),
        styles.getPropertyValue('--color-font'),
      ]
      for (const c of candidates) {
        const parsed = parseColorToRgb(c)
        if (parsed) {
          colorRgb = parsed
          return
        }
      }
    }

    const drawRoundedBar = (x, y, w, h, r) => {
      const radius = Math.min(r, w / 2, h / 2)
      ctx.beginPath()
      ctx.moveTo(x + radius, y)
      ctx.lineTo(x + w - radius, y)
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
      ctx.lineTo(x + w, y + h)
      ctx.lineTo(x, y + h)
      ctx.lineTo(x, y + radius)
      ctx.quadraticCurveTo(x, y, x + radius, y)
      ctx.closePath()
      ctx.fill()
    }

    const renderFrame = () => {
      if (!ctx || !width || !height) {
        animationFrameId = null
        return
      }

      if (colorCheckCounter++ % 60 === 0) refreshThemeColor()

      ctx.clearRect(0, 0, width, height)

      const maxBarHeight = height * 0.24
      let maxRemaining = 0

      if (isPlaying && dataArray && bufferLength) {
        analyser.getByteFrequencyData(dataArray)
      }

      // 将低中高频映射到对称的 64 根柔和胶囊柱（中心能量饱满，两侧自然舒展）
      const usableBins = Math.max(16, Math.floor(bufferLength * 0.62))
      const gap = Math.max(3, Math.min(7, width / 180))
      const totalGap = gap * (BAR_COUNT - 1)
      const barWidth = Math.max(2, (width - totalGap) / BAR_COUNT)
      const radius = barWidth * 0.5

      const grad = ctx.createLinearGradient(0, height - maxBarHeight, 0, height)
      grad.addColorStop(0, `rgba(${colorRgb}, 0.34)`)
      grad.addColorStop(0.55, `rgba(${colorRgb}, 0.16)`)
      grad.addColorStop(1, `rgba(${colorRgb}, 0.02)`)
      ctx.fillStyle = grad

      for (let i = 0; i < BAR_COUNT; i++) {
        // 距离中心的归一化距离 [0, 1]
        const distFromCenter = Math.abs(i - (HALF_BARS - 0.5)) / HALF_BARS
        let targetHeight = 0

        if (isPlaying && dataArray && bufferLength) {
          // 非线性频段采样：中心偏低中频，外侧偏中高频
          const binRatio = Math.pow(distFromCenter, 1.35)
          const binIndex = Math.min(usableBins - 1, Math.floor(2 + binRatio * (usableBins - 3)))
          const prev = dataArray[Math.max(0, binIndex - 1)] || 0
          const curr = dataArray[binIndex] || 0
          const next = dataArray[Math.min(bufferLength - 1, binIndex + 1)] || 0
          const energy = (prev * 0.25 + curr * 0.5 + next * 0.25) / 255

          // 柔和包络曲线，边缘自然收敛
          const envelope = 0.32 + 0.68 * Math.cos(distFromCenter * Math.PI * 0.5)
          targetHeight = Math.pow(energy, 1.25) * maxBarHeight * envelope
        }

        // 上升灵敏、下落带阻尼缓动
        const prevHeight = smoothHeights[i]
        const lerp = targetHeight > prevHeight ? 0.36 : 0.14
        const nextHeight = prevHeight + (targetHeight - prevHeight) * lerp
        smoothHeights[i] = nextHeight < FALL_EPSILON && !isPlaying ? 0 : nextHeight

        if (smoothHeights[i] > maxRemaining) maxRemaining = smoothHeights[i]

        if (smoothHeights[i] > 0.5) {
          const x = i * (barWidth + gap)
          const h = smoothHeights[i]
          drawRoundedBar(x, height - h, barWidth, h, radius)
        }
      }

      if (isPlaying || maxRemaining > FALL_EPSILON) {
        animationFrameId = window.requestAnimationFrame(renderFrame)
      } else {
        ctx.clearRect(0, 0, width, height)
        animationFrameId = null
      }
    }

    const startLoop = () => {
      if (animationFrameId) return
      animationFrameId = window.requestAnimationFrame(renderFrame)
    }

    const handlePlay = () => {
      isPlaying = true
      bufferLength = analyser.frequencyBinCount
      if (!dataArray || dataArray.length !== bufferLength) {
        dataArray = new Uint8Array(bufferLength)
      }
      refreshThemeColor()
      startLoop()
    }

    const handlePause = () => {
      isPlaying = false
      // 保留动画循环让柱子自然回落至底部后自动停止
    }

    const handleResize = () => {
      const canvas = dom_canvas.value
      if (!canvas) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    window.app_event.on('play', handlePlay)
    window.app_event.on('pause', handlePause)
    window.app_event.on('error', handlePause)
    window.addEventListener('resize', handleResize)

    onBeforeUnmount(() => {
      isPlaying = false
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId)
        animationFrameId = null
      }
      window.app_event.off('play', handlePlay)
      window.app_event.off('pause', handlePause)
      window.app_event.off('error', handlePause)
      window.removeEventListener('resize', handleResize)
    })

    onMounted(() => {
      const canvas = dom_canvas.value
      ctx = canvas.getContext('2d')
      refreshThemeColor()
      handleResize()
      if (isPlay.value) handlePlay()
    })

    return {
      dom_canvas,
    }
  },
}
</script>

<style lang="less" module>
.content {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
}
.canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
