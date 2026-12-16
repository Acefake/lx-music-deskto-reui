import fs from 'node:fs'
import path from 'node:path'
import { app, net } from 'electron'
// @ts-expect-error unzip-crx-3 has no type declarations
import unzip from 'unzip-crx-3'

const VUEJS_DEVTOOLS_ID = 'nhdogjmejiglipccpnnnanhbledajbpd'

let downloadPromise: Promise<string> | null = null

const getExtensionDir = () => {
  return path.join(app.getPath('userData'), 'extensions', VUEJS_DEVTOOLS_ID)
}

const ensureVueDevtoolsDownloaded = async(): Promise<string> => {
  const extDir = getExtensionDir()
  const manifestPath = path.join(extDir, 'manifest.json')
  if (fs.existsSync(manifestPath)) return extDir

  if (downloadPromise) return downloadPromise

  downloadPromise = (async() => {
    const crxPath = `${extDir}.crx`
    await fs.promises.rm(extDir, { recursive: true, force: true })
    await fs.promises.rm(crxPath, { force: true })
    await fs.promises.mkdir(path.dirname(extDir), { recursive: true })

    const url = `https://clients2.google.com/service/update2/crx?response=redirect&acceptformat=crx2,crx3&x=id%3D${VUEJS_DEVTOOLS_ID}%26uc&prodversion=${process.versions.chrome}`
    const res = await net.fetch(url, { redirect: 'follow' })
    if (!res.ok) {
      throw new Error(`Failed to download Vue DevTools: HTTP ${res.status} ${res.statusText}`)
    }

    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length <= 16 || buf.subarray(0, 4).toString('ascii') !== 'Cr24') {
      throw new Error(`Invalid CRX response (${buf.length} bytes): Does not start with Cr24`)
    }

    await fs.promises.writeFile(crxPath, buf)
    try {
      await unzip(crxPath, extDir)
    } finally {
      await fs.promises.rm(crxPath, { force: true })
    }

    if (!fs.existsSync(manifestPath)) {
      throw new Error('Vue DevTools unpacked without manifest.json')
    }
    return extDir
  })().catch((err) => {
    downloadPromise = null
    throw err
  })

  return downloadPromise
}

export const installVueDevtools = async(ses: Electron.Session): Promise<string> => {
  const extDir = getExtensionDir()
  const findLoaded = () => ses.extensions.getAllExtensions().find((ext) => {
    return ext.path === extDir || ext.name.toLowerCase().includes('vue')
  })

  const existingBefore = findLoaded()
  if (existingBefore) return existingBefore.name

  const readyDir = await ensureVueDevtoolsDownloaded()
  const existingAfter = findLoaded()
  if (existingAfter) return existingAfter.name

  const ext = await ses.extensions.loadExtension(readyDir, { allowFileAccess: true })
  return ext.name
}
