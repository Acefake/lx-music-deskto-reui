import { httpFetch } from '../request'
import { requestMsg } from '../message'

import { inspectAudioQuality } from '../audioQuality'

const matchesQuality = async(url, quality) => {
  const info = await inspectAudioQuality(url)
  return quality == 'flac' ? info?.bits >= 16 : info?.bitrate == 320
}

const tryProviders = providers => {
  const deadline = Date.now() + 9000
  let active
  let cancelled = false
  const promise = (async() => {
    for (const start of providers) {
      if (cancelled) throw new Error(requestMsg.cancelRequest)
      if (Date.now() >= deadline) break
      try {
        active = start()
        const result = await active.promise
        if (cancelled) throw new Error(requestMsg.cancelRequest)
        return result
      } catch (err) {
        if (cancelled || err.message == requestMsg.cancelRequest) throw new Error(requestMsg.cancelRequest)
      }
    }
    throw new Error(requestMsg.fail)
  })()
  return {
    promise,
    cancelHttp() {
      cancelled = true
      active?.cancelHttp?.()
    },
  }
}

// Some providers return a short notice with HTTP 200 instead of the requested track.
export const checkPublicAudio = async(url, interval, quality) => {
  const seconds = String(interval).split(':').reduce((total, part) => total * 60 + Number(part), 0)
  if (!Number.isFinite(seconds) || seconds <= 0) return !['flac', '320k'].includes(quality)
  if (['flac', '320k'].includes(quality) && !await matchesQuality(url, quality).catch(() => false)) return false
  return new Promise(resolve => {
    const audio = document.createElement('audio')
    const finish = valid => {
      clearTimeout(timer)
      audio.onloadedmetadata = audio.onerror = null
      audio.removeAttribute('src')
      audio.load()
      resolve(valid)
    }
    const timer = setTimeout(() => { finish(false) }, 6000)
    audio.preload = 'metadata'
    audio.onerror = () => { finish(false) }
    audio.onloadedmetadata = () => { finish(Math.abs(audio.duration - seconds) <= Math.max(5, seconds * 0.04)) }
    audio.src = url
  })
}

const resolveAudio = (interval, endpoint, domain, selectUrl, headers = {}, redirect = false, quality = '128k', form) => {
  const request = httpFetch(endpoint, { method: form ? 'post' : 'get', form, timeout: 6000, headers, follow_max: 0 })
  request.promise = request.promise.then(async({ statusCode, body, headers }) => {
    const value = redirect ? statusCode == 302 && headers.location : statusCode == 200 && selectUrl(body)
    if (!value) throw new Error(requestMsg.fail)
    const url = new URL(value)
    if (!/^https?:$/.test(url.protocol) || !url.hostname.endsWith(domain)) throw new Error(requestMsg.fail)
    url.protocol = 'https:'
    if (!await checkPublicAudio(url.href, interval, quality)) throw new Error(requestMsg.fail)
    return { type: quality, url: url.href }
  })
  return request
}

export const publicWy = {
  getMusicUrl({ songmid, interval }, type) {
    const id = String(songmid)
    const br = { '128k': 128, '320k': 320, flac: 740 }[type]
    if (!/^\d+$/.test(id) || !br) throw new Error(requestMsg.fail)
    const domain = '.music.126.net'
    const providers = []
    if (type != 'flac') {
      providers.push(() => resolveAudio(interval, `https://music.163.com/api/song/enhance/player/url?ids=%5B${id}%5D&br=${br * 1000}`, domain, body => {
        const track = body?.data?.[0]
        return track?.code == 200 && String(track.id) == id && !track.freeTrialInfo && track.url
      }, { Referer: 'https://music.163.com/' }, false, type))
    }
    providers.push(() => resolveAudio(interval, `https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${id}&br=${br}`, domain, body => body?.url, {}, false, type))
    if (type != '128k') {
      const form = { url: id, level: type == 'flac' ? 'lossless' : 'exhigh', type: 'json' }
      providers.push(() => resolveAudio(interval, 'https://metings.qjqq.cn/Song_V1', domain, body => {
        const song = body?.data
        return String(song?.id) == id && song.url
      }, {}, false, type, form))
    }
    if (type == '128k') {
      providers.push(() => resolveAudio(interval, `https://api.injahow.cn/meting/?server=netease&type=url&id=${id}`, domain, null, {}, true))
    }
    return tryProviders(providers)
  },
}

export const publicKw = {
  getMusicUrl({ songmid, interval, name, singer }, type) {
    const format = { '128k': '128kmp3', '320k': '320kmp3', flac: '2000kflac' }[type]
    if (!/^\d+$/.test(songmid) || !format) throw new Error(requestMsg.fail)
    const providers = [
      () => resolveAudio(interval, `https://nmobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid=${songmid}&br=${format}`, '.kuwo.cn', body => {
        const song = body?.data
        return String(song?.rid) == String(songmid) && song.url
      }, {}, false, type),
    ]
    if (type == '128k') {
      providers.push(() => resolveAudio(interval, `https://antiserver.kuwo.cn/anti.s?type=convert_url3&rid=MUSIC_${songmid}&format=mp3&response=url`, '.kuwo.cn', body => body?.code == 200 && body.url))
    }
    if (name && singer && interval) {
      const query = encodeURIComponent(singer + ' ' + name)
      const br = { '128k': 7, '320k': 5, flac: 1 }[type]
      providers.push(() => resolveAudio(interval, `https://oiapi.net/api/Kuwo?msg=${query}&n=1&br=${br}`, '.kuwo.cn', body => {
        const song = body?.data
        return String(song?.id) == String(songmid) && song.url
      }, {}, false, type))
    }
    return tryProviders(providers)
  },
}

export const publicKg = {
  getMusicUrl({ hash, interval }, type) {
    if (!/^[a-f0-9]{32}$/i.test(hash) || type != '128k') throw new Error(requestMsg.fail)
    const endpoint = `https://m.kugou.com/app/i/getSongInfo.php?cmd=playInfo&hash=${hash}`
    return resolveAudio(interval, endpoint, '.kugou.com', body =>
      body?.status == 1 && body.hash?.toLowerCase() == hash.toLowerCase() && body.url,
    )
  },
}

export const publicTx = {
  getMusicUrl({ songmid, interval }, type) {
    if (!/^[a-zA-Z0-9]{14}$/.test(songmid) || type != '128k') throw new Error(requestMsg.fail)
    const data = {
      comm: { uin: 0, format: 'json', ct: 24, cv: 0 },
      req_0: {
        module: 'vkey.GetVkeyServer',
        method: 'CgiGetVkey',
        param: { guid: '10000000', songmid: [songmid], songtype: [0], uin: '0', loginflag: 1, platform: '20' },
      },
    }
    const endpoint = `https://u.y.qq.com/cgi-bin/musicu.fcg?data=${encodeURIComponent(JSON.stringify(data))}`
    return resolveAudio(interval, endpoint, '.qqmusic.qq.com', body => {
      const track = body?.req_0?.data?.midurlinfo?.[0]
      if (track?.result != 0 || track.songmid != songmid || !track.purl) return null
      return `https://dl.stream.qqmusic.qq.com/${track.purl}`
    })
  },
}

export const publicMg = {
  getMusicUrl({ copyrightId, songmid, interval }, type) {
    const hasCopyrightId = copyrightId && /^[a-zA-Z0-9]+$/.test(copyrightId)
    if (type != '128k' || (!hasCopyrightId && !/^\d+$/.test(songmid))) throw new Error(requestMsg.fail)
    const query = hasCopyrightId ? `copyrightId=${copyrightId}` : `resourceId=${songmid}`
    const lookup = `https://c.musicapp.migu.cn/MIGUM2.0/v1.0/content/resourceinfo.do?resourceType=2&${query}`
    const request = httpFetch(lookup, { method: 'get', timeout: 5000 })
    const promise = request.promise.then(({ body }) => {
      const track = body?.resource?.find(item => hasCopyrightId ? item.copyrightId == copyrightId : item.songId == songmid)
      if (!track?.copyrightId || !/^[a-zA-Z0-9]+$/.test(track.copyrightId) || !/^\d+$/.test(track.contentId)) throw new Error(requestMsg.fail)
      const endpoint = `https://app.c.nf.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0?scene=&netType=01&resourceType=2&copyrightId=${track.copyrightId}&contentId=${track.contentId}&toneFlag=PQ`
      const playback = resolveAudio(interval, endpoint, '.migu.cn', result => {
        if (result?.code != '000000' || result.data?.song?.copyrightId != track.copyrightId) return null
        return result.data.url
      }, { channel: '0146921' })
      request.cancelHttp = playback.cancelHttp
      return playback.promise
    })
    request.promise = promise
    return request
  },
}
