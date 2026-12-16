import { httpGet } from './request'

const repository = 'Acefake/lx-music-deskto-reui'
export const projectUrl = 'https://github.com/' + repository
export const releasesUrl = projectUrl + '/releases'
export const feedbackUrl = projectUrl + '/issues'

const versionUrls = [
  'https://raw.githubusercontent.com/' + repository + '/master/publish/version.json',
  'https://cdn.jsdelivr.net/gh/' + repository + '@master/publish/version.json',
]
const latestReleaseUrl = 'https://api.github.com/repos/' + repository + '/releases/latest'

const request = async(url, retryNum = 0) => {
  return new Promise((resolve, reject) => {
    httpGet(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'YM-Music-Desktop',
      },
    }, (err, resp, body) => {
      if (err || resp.statusCode != 200) {
        ++retryNum >= 2
          ? reject(err || new Error(resp.statusMessage || resp.statusCode))
          : request(url, retryNum).then(resolve).catch(reject)
      } else resolve(body)
    })
  })
}

export const getVersionInfo = async() => {
  for (const url of versionUrls) {
    try {
      const body = await request(url)
      const info = typeof body == 'string' ? JSON.parse(body) : body
      if (info?.channel == 'reui' && info.version) return info
    } catch {}
  }
  const releaseBody = await request(latestReleaseUrl)
  const release = typeof releaseBody == 'string' ? JSON.parse(releaseBody) : releaseBody
  const version = typeof release?.tag_name == 'string' ? release.tag_name.replace(/^v/, '') : ''
  if (!version) throw new Error('Invalid YM Music version metadata')
  return {
    channel: 'reui',
    version,
    desc: release.body ?? '',
    history: [],
  }
}
