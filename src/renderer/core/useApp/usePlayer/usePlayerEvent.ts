import { onBeforeUnmount } from '@common/utils/vueTools'
import {
  onPlaying,
  onPause,
  onEnded,
  onError,
  onLoadeddata,
  onLoadstart,
  onCanplay,
  onEmptied,
  onWaiting,
  getResourceUrl,
  getErrorCode,
} from '@renderer/plugins/player'
import { streamQuality } from '@renderer/store/player/state'
import { inspectAudioQuality } from '@renderer/utils/audioQuality'


export default () => {
  const rOnPlaying = onPlaying(() => {
    console.log('onPlaying')
    window.app_event.playerPlaying()
    window.app_event.play()
  })
  const rOnPause = onPause(() => {
    console.log('onPause')
    window.app_event.playerPause()
    window.app_event.pause()
  })
  const rOnEnded = onEnded(() => {
    console.log('onEnded')
    window.app_event.playerEnded()
    // window.app_event.pause()
  })
  const rOnError = onError(() => {
    console.log('onError')
    streamQuality.value = null
    const errorCode = getErrorCode()
    window.app_event.error(errorCode)
    window.app_event.playerError(errorCode)
  })
  const rOnLoadeddata = onLoadeddata(() => {
    console.log('onLoadeddata')
    const url = getResourceUrl()
    if (url) {
      void inspectAudioQuality(url).then(info => {
        if (url == getResourceUrl()) streamQuality.value = info
      })
    }
    window.app_event.playerLoadeddata()
  })
  const rOnLoadstart = onLoadstart(() => {
    console.log('onLoadstart')
    streamQuality.value = null
    window.app_event.playerLoadstart()
  })
  const rOnCanplay = onCanplay(() => {
    console.log('onCanplay')
    window.app_event.playerCanplay()
  })
  const rOnEmptied = onEmptied(() => {
    console.log('onEmptied')
    streamQuality.value = null
    window.app_event.playerEmptied()
    // window.app_event.stop()
  })
  const rOnWaiting = onWaiting(() => {
    console.log('onWaiting')
    window.app_event.pause()
    window.app_event.playerWaiting()
  })


  onBeforeUnmount(() => {
    rOnPlaying()
    rOnPause()
    rOnEnded()
    rOnError()
    rOnLoadeddata()
    rOnLoadstart()
    rOnCanplay()
    rOnEmptied()
    rOnWaiting()
  })
}
