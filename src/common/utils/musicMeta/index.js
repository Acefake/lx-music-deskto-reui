import path from 'node:path'
import mp3Meta from './mp3Meta'
import flacMeta from './flacMeta'

export const setMeta = (filePath, meta, proxy) => {
  switch (path.extname(filePath)) {
    case '.mp3':
      mp3Meta(filePath, meta, proxy).catch(err => console.error(err))
      break
    case '.flac':
      flacMeta(filePath, meta, proxy).catch(err => console.error(err))
      break
  }
}
