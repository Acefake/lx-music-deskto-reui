import apiSourceInfo from './api-source-info'
import { apiSource, userApi } from '@renderer/store'
import { publicWy, publicKw, publicKg, publicTx, publicMg } from './public-api'

const allApi = {
  temp_wy: publicWy,
  temp_kw: publicKw,
  temp_kg: publicKg,
  temp_tx: publicTx,
  temp_mg: publicMg,
}

const apiList = {}
const supportQuality = {}

for (const api of apiSourceInfo) {
  supportQuality[api.id] = api.supportQualitys
  for (const source of Object.keys(api.supportQualitys)) {
    apiList[`${api.id}_api_${source}`] = allApi[`${api.id}_${source}`]
  }
}

const getAPI = source => apiList[`${apiSource.value}_api_${source}`]

const apis = source => {
  if (/^user_api/.test(apiSource.value)) return userApi.apis[source]
  let api = getAPI(source)
  if (api) return api
  throw new Error('Api is not found')
}

export { apis, supportQuality }
