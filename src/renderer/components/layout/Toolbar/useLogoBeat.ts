import { onBeforeUnmount, onMounted, ref, watch } from '@common/utils/vueTools'
import { capturePlaybackStream, getAnalyser, hasInitedAdvancedAudioFeatures, onLoadstart, onPlaying } from '@renderer/plugins/player'
import { isPlay } from '@renderer/store/player/state'

// Read only the bass bins. The player's shared analyser has a smaller FFT than our private one.
const detectBeats = (analyser: AnalyserNode, hit: (strong: boolean) => void) => {
  const binHz = analyser.context.sampleRate / analyser.fftSize
  const bins = new Float32Array(Math.max(2, Math.floor(190 / binHz) + 1))
  const smoothing = analyser.smoothingTimeConstant
  let lastMagnitude = 0
  let average = 0
  let previous = 0
  let pendingThreshold = 0
  let lastHit = -Infinity
  let lastRead = -Infinity
  const sample = (now: number) => {
    frame = requestAnimationFrame(sample)
    if (now - lastRead < 25) return
    lastRead = now
    analyser.getFloatFrequencyData(bins)
    let peak = -Infinity
    for (let i = 1; i < bins.length; i++) peak = Math.max(peak, bins[i])
    // Discount the previous peak's decay without changing the shared visualizer's smoothing.
    const magnitude = 10 ** (peak / 20)
    const level = Math.max(0, magnitude - lastMagnitude * smoothing) / (1 - smoothing)
    lastMagnitude = magnitude
    // Include the next sample so the leading edge of a loud kick isn't classified as a weak beat.
    if (pendingThreshold) {
      hit(Math.max(previous, level) > pendingThreshold)
      pendingThreshold = 0
    } else if (now - lastHit >= 200 && level > 0.002 && level > average * 1.45 && level > previous * 1.15) {
      pendingThreshold = Math.max(0.045, average * 2.3)
      lastHit = now
    }
    average += (level - average) * 0.12
    previous = level
  }
  let frame = requestAnimationFrame(sample)
  return () => { cancelAnimationFrame(frame) }
}

export default () => {
  const note = ref<HTMLElement | null>(null)
  const fallback = ref(false)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let dispose: (() => void) | undefined

  const stop = () => {
    dispose?.()
    dispose = undefined
    fallback.value = false
    note.value?.removeAttribute('data-beat')
  }
  const start = () => {
    const el = note.value
    if (!el || !isPlay.value || document.hidden || motion.matches || dispose) return
    let stream: MediaStream | null = null
    let context: AudioContext | undefined
    let cancel: (() => void) | undefined
    let pulseTimer: number | undefined
    let sheenTimer: number | undefined
    const release = () => {
      cancel?.()
      window.clearTimeout(pulseTimer)
      window.clearTimeout(sheenTimer)
      el.removeAttribute('data-sheen')
      stream?.getTracks().forEach(track => { track.stop() })
      if (context) void context.close()
    }
    dispose = release
    const unavailable = () => {
      if (dispose !== release) return
      stop()
      fallback.value = true
    }
    try {
      // Calling getAnalyser on a fresh player would lock its output device.
      let analyser = hasInitedAdvancedAudioFeatures() ? getAnalyser() : null
      if (!analyser) {
        stream = capturePlaybackStream()
        const track = stream?.getAudioTracks()[0]
        if (!stream || !track || track.readyState == 'ended') {
          unavailable()
          return
        }
        track.onended = unavailable
        context = new AudioContext()
        analyser = context.createAnalyser()
        analyser.fftSize = 1024
        analyser.smoothingTimeConstant = 0.2
        context.createMediaStreamSource(stream).connect(analyser)
        if (context.state == 'suspended') void context.resume().catch(unavailable)
      }
      cancel = detectBeats(analyser, strong => {
        el.dataset.beat = strong ? 'strong' : 'normal'
        window.clearTimeout(pulseTimer)
        pulseTimer = window.setTimeout(() => { el.removeAttribute('data-beat') }, 105)
        // Let the current highlight finish even when another beat arrives.
        if (strong && !el.hasAttribute('data-sheen')) {
          el.setAttribute('data-sheen', '')
          sheenTimer = window.setTimeout(() => { el.removeAttribute('data-sheen') }, 600)
        }
      })
    } catch (error) {
      console.warn('Logo audio sampling unavailable', error)
      unavailable()
    }
  }
  const sync = () => {
    if (!isPlay.value || document.hidden || motion.matches) stop()
    else start()
  }
  watch(isPlay, sync)
  const offLoad = onLoadstart(stop)
  const offPlaying = onPlaying(sync)
  onMounted(() => {
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    sync()
  })
  onBeforeUnmount(() => {
    offLoad()
    offPlaying()
    document.removeEventListener('visibilitychange', sync)
    motion.removeEventListener('change', sync)
    stop()
  })
  return { note, fallback }
}
