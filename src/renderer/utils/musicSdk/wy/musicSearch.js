import { httpFetch } from '../../request'
// import { weapi } from './utils/crypto'
import { sizeFormate, formatPlayTime } from '../../index'
// import musicDetailApi from './musicDetail'
import { eapiRequest } from './utils/index'

export default {
  limit: 30,
  total: 0,
  page: 0,
  allPage: 1,
  musicSearch(str, page, limit) {
    // const searchRequest = eapiRequest('/api/cloudsearch/pc', {
    //   s: str,
    //   type: 1, // 1: 单曲, 10: 专辑, 100: 歌手, 1000: 歌单, 1002: 用户, 1004: MV, 1006: 歌词, 1009: 电台, 1014: 视频
    //   limit,
    //   total: page == 1,
    //   offset: limit * (page - 1),
    // })
    const searchRequest = eapiRequest('/api/search/song/list/page', {
      keyword: str,
      needCorrect: '1',
      channel: 'typing',
      offset: limit * (page - 1),
      scene: 'normal',
      total: page == 1,
      limit,
    })
    return searchRequest.promise.then(({ body }) => {
      if (body?.code != 200 || !Array.isArray(body.data?.resources)) throw new Error('Search unavailable')
      return body
    }).catch(async() => {
      const offset = (page - 1) * limit
      const url = `https://music.163.com/api/search/get/web?s=${encodeURIComponent(str)}&type=1&limit=${limit}&offset=${offset}`
      const { body } = await httpFetch(url, { method: 'get', timeout: 5000 }).promise
      if (body?.code != 200 || !body.result) throw new Error('Search unavailable')
      return { webResult: body.result, code: 200 }
    })
  },
  getSinger(singers) {
    let arr = []
    singers.forEach(singer => {
      arr.push(singer.name)
    })
    return arr.join('、')
  },
  handleResult(rawList) {
    // console.log(rawList)
    if (!rawList) return []
    return rawList.map(item => {
      item = item.baseInfo.simpleSongData
      const types = []
      const _types = {}
      let size

      if (item.privilege.maxBrLevel == 'hires') {
        size = item.hr ? sizeFormate(item.hr.size) : null
        types.push({ type: 'flac24bit', size })
        _types.flac24bit = {
          size,
        }
      }
      switch (item.privilege.maxbr) {
        case 999000:
          size = item.sq ? sizeFormate(item.sq.size) : null
          types.push({ type: 'flac', size })
          _types.flac = {
            size,
          }
        case 320000:
          size = item.h ? sizeFormate(item.h.size) : null
          types.push({ type: '320k', size })
          _types['320k'] = {
            size,
          }
        case 192000:
        case 128000:
          size = item.l ? sizeFormate(item.l.size) : null
          types.push({ type: '128k', size })
          _types['128k'] = {
            size,
          }
      }

      types.reverse()

      return {
        singer: this.getSinger(item.ar),
        name: item.name,
        albumName: item.al.name,
        albumId: item.al.id,
        source: 'wy',
        interval: formatPlayTime(item.dt / 1000),
        songmid: item.id,
        img: item.al.picUrl,
        lrc: null,
        types,
        _types,
        typeUrl: {},
      }
    })
  },
  search(str, page = 1, limit, retryNum = 0) {
    if (++retryNum > 3) return Promise.reject(new Error('try max num'))
    if (limit == null) limit = this.limit
    return this.musicSearch(str, page, limit).catch(() => null).then(result => {
      // console.log(result)
      if (!result || result.code !== 200) return this.search(str, page, limit, retryNum)
      const list = result.webResult
        ? (result.webResult.songs ?? []).map(song => ({
            source: 'wy',
            songmid: song.id,
            name: song.name,
            singer: this.getSinger(song.artists),
            albumName: song.album?.name ?? '',
            albumId: song.album?.id,
            img: song.album?.picUrl,
            interval: formatPlayTime(song.duration / 1000),
            types: [{ type: '128k', size: null }],
            _types: { '128k': { size: null } },
            typeUrl: {},
            lrc: null,
          }))
        : this.handleResult(result.data.resources)
      // console.log(list)

      if (list == null) return this.search(str, page, limit, retryNum)

      this.total = (result.webResult ? result.webResult.songCount : result.data.totalCount) || 0
      this.page = page
      this.allPage = Math.ceil(this.total / limit)

      return {
        list,
        allPage: this.allPage,
        limit,
        total: this.total,
        source: 'wy',
      }
      // return result.data
    })
  },
}
