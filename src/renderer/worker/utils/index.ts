import * as Comlink from 'comlink'
import MainWorker from '../main?worker'
import DownloadWorker from '../download?worker'

export type MainTypes = Comlink.Remote<LX.WorkerMainTypes>

export const createMainWorker = () => {
  const worker: Worker = new MainWorker()
  return Comlink.wrap<LX.WorkerMainTypes>(worker)
}

export type DownloadTypes = Comlink.Remote<LX.WorkerDownloadTypes>
export const createDownloadWorker = () => {
  const worker: Worker = new DownloadWorker()
  return Comlink.wrap<LX.WorkerDownloadTypes>(worker)
}

export const proxyCallback = <Args extends any[]>(callback: (...T: Args) => void) => {
  return Comlink.proxy(callback)
}
