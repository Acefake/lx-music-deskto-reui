import { httpGet } from './request'

const versionUrl = 'https://raw.githubusercontent.com/Acefake/lx-music-deskto-reui/master/publish/version.json'

const request = async(url, retryNum = 0) => {
  return new Promise((resolve, reject) => {
    httpGet(url, {
      timeout: 10000,
    }, (err, resp, body) => {
      if (err || resp.statusCode != 200) {
        ++retryNum >= 3
          ? reject(err || new Error(resp.statusMessage || resp.statusCode))
          : request(url, retryNum).then(resolve).catch(reject)
      } else resolve(body)
    })
  })
}

export const getVersionInfo = async() => {
  const body = await request(versionUrl)
  const info = typeof body == 'string' ? JSON.parse(body) : body
  if (info?.channel != 'reui' || !info.version) throw new Error('Invalid ReUI version metadata')
  return info
}
