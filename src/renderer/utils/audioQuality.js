// Read only the stream header. Provider labels can disagree with the returned file.
const readHeader = async(url, start, signal) => {
  const response = await fetch(url, {
    headers: { Range: 'bytes=' + start + '-' + (start + 4095) },
    credentials: 'omit',
    redirect: 'error',
    signal,
  })
  const reader = response.body?.getReader()
  if (!reader) return null
  try {
    if (!response.ok || (start && response.status != 206)) return null
    const bytes = new Uint8Array(4096)
    let size = 0
    while (size < bytes.length) {
      const { done, value } = await reader.read()
      if (done) return size >= 42 ? bytes.subarray(0, size) : null
      const part = value.subarray(0, bytes.length - size)
      bytes.set(part, size)
      size += part.length
    }
    return bytes
  } finally {
    reader.cancel().catch(() => {})
  }
}

const probe = async url => {
  const signal = AbortSignal.timeout(4000)
  let bytes = await readHeader(url, 0, signal)
  if (!bytes) return null
  const view = new DataView(bytes.buffer)
  if (view.getUint32(0) == 0x664C6143 && (view.getUint32(4) & 0x7FFFFFFF) == 34) {
    const bits = ((view.getUint16(20) >> 4) & 31) + 1
    const rate = view.getUint32(18) >>> 12
    if (!rate || bits < 4) return null
    return { bits, label: 'FLAC ' + bits + 'bit', title: 'FLAC · ' + bits + ' bit · ' + rate / 1000 + ' kHz' }
  }
  // Skip ID3 artwork using the synchsafe tag size, then inspect the MPEG frame.
  if (bytes[0] == 0x49 && bytes[1] == 0x44 && bytes[2] == 0x33) {
    const tagSize = bytes.slice(6, 10).reduce((n, byte) => n * 128 + (byte & 127), 0)
    const footer = bytes[3] == 4 && (bytes[5] & 16) ? 10 : 0
    bytes = await readHeader(url, 10 + tagSize + footer, signal)
    if (!bytes) return null
  }
  if (bytes[0] != 0xFF || (bytes[1] & 0xFE) != 0xFA) return null
  const rate = [44100, 48000, 32000][(bytes[2] >> 2) & 3]
  const bitrate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][bytes[2] >> 4]
  if (!rate || !bitrate) return null
  const header = String.fromCharCode(...bytes.subarray(0, 42))
  if (header.includes('Xing') || header.includes('VBRI')) return { label: 'MP3 VBR', title: 'MP3 · VBR' }
  // Check consecutive frame headers too, since VBR tags are optional.
  let offset = 0
  while (true) {
    offset += Math.floor(144000 * bitrate / rate) + ((bytes[offset + 2] >> 1) & 1)
    if (offset + 4 > bytes.length) break
    if (bytes[offset] != 0xFF || (bytes[offset + 1] & 0xFE) != 0xFA) return null
    if (bytes[offset + 2] >> 4 != bytes[2] >> 4) return { label: 'MP3 VBR', title: 'MP3 · VBR' }
  }
  return { bitrate, label: bitrate + 'K', title: 'MP3 · ' + bitrate + ' kbps · ' + rate / 1000 + ' kHz' }
}

// Reuse recent validation results for the player without caching failed requests.
const recent = new Map()
export const inspectAudioQuality = async url => {
  const cached = recent.get(url)
  if (cached && cached.until > Date.now()) return cached.info
  const info = await probe(url).catch(() => null)
  if (info) {
    if (recent.size >= 12) recent.delete(recent.keys().next().value)
    recent.set(url, { info, until: Date.now() + 30000 })
  }
  return info
}
