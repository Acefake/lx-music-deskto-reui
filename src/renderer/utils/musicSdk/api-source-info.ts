// Support qualitys: 128k 320k flac wav

const sources: Array<{
  id: string
  name: string
  disabled: boolean
  supportQualitys: Partial<Record<LX.OnlineSource, LX.Quality[]>>
}> = [
  {
    id: 'temp',
    name: '自动切换',
    disabled: false,
    supportQualitys: { wy: ['128k', '320k', 'flac'], kw: ['128k', '320k', 'flac'], kg: ['128k'], tx: ['128k'], mg: ['128k'] },
  },
]

export default sources
