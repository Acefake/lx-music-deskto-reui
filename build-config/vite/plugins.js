const fs = require('node:fs')
const path = require('node:path')
const { optimize } = require('svgo')
const { rootDir, srcDir, builtinModulesSet } = require('./common')

const VIRTUAL_NODE_PREFIX = '\0electron-node:'
const VIRTUAL_SVG_ID = 'virtual:svg-icons-register'
const RESOLVED_SVG_ID = `\0${VIRTUAL_SVG_ID}`

const DEV_NODE_PACKAGES = new Set([
  'needle',
  'tunnel',
  'electron-log/node',
  'iconv-lite',
  'image-size',
  'jschardet',
  'crypto-js',
])

const VALID_IDENTIFIER_RXP = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/
const RESERVED_WORDS = new Set([
  'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
  'default', 'delete', 'do', 'else', 'enum', 'export', 'extends', 'false',
  'finally', 'for', 'function', 'if', 'implements', 'import', 'in', 'instanceof',
  'interface', 'let', 'new', 'null', 'package', 'private', 'protected', 'public',
  'return', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try',
  'typeof', 'var', 'void', 'while', 'with', 'yield',
])

const buildNamedExports = (mod) => {
  if (!mod || (typeof mod !== 'object' && typeof mod !== 'function')) return ''
  return Object.keys(mod)
    .filter((key) => VALID_IDENTIFIER_RXP.test(key) && !RESERVED_WORDS.has(key) && key !== '__esModule')
    .map((key) => `export const ${key} = _m[${JSON.stringify(key)}];`)
    .join('\n')
}

const electronRendererNodePlugin = ({ isDev }) => ({
  name: 'electron-renderer-node',
  enforce: 'pre',
  resolveId(source) {
    if (source === 'electron' || builtinModulesSet.has(source)) {
      return `${VIRTUAL_NODE_PREFIX}${source}`
    }
    if (isDev && DEV_NODE_PACKAGES.has(source)) {
      return `${VIRTUAL_NODE_PREFIX}${source}`
    }
    return null
  },
  load(id) {
    if (!id.startsWith(VIRTUAL_NODE_PREFIX)) return null
    const spec = id.slice(VIRTUAL_NODE_PREFIX.length)

    if (!isDev) {
      return {
        code: `module.exports = globalThis.require(${JSON.stringify(spec)});`,
        moduleType: 'js',
      }
    }

    if (spec === 'electron') {
      return [
        "const _m = globalThis.require('electron');",
        'export default _m;',
        'export const ipcRenderer = _m.ipcRenderer;',
        'export const shell = _m.shell;',
        'export const clipboard = _m.clipboard;',
        'export const webFrame = _m.webFrame;',
        'export const webUtils = _m.webUtils;',
        'export const contextBridge = _m.contextBridge;',
        'export const crashReporter = _m.crashReporter;',
        'export const nativeImage = _m.nativeImage;',
        'export const ipcMain = _m.ipcMain;',
      ].join('\n')
    }

    if (builtinModulesSet.has(spec)) {
      const mod = require(spec)
      return [
        `const _m = globalThis.require(${JSON.stringify(spec)});`,
        'export default _m;',
        buildNamedExports(mod),
      ].filter(Boolean).join('\n')
    }

    if (DEV_NODE_PACKAGES.has(spec)) {
      const resolvedPath = require.resolve(spec, { paths: [rootDir] })
      const mod = require(resolvedPath)
      return [
        `const _m = globalThis.require(${JSON.stringify(resolvedPath)});`,
        'export default _m;',
        buildNamedExports(mod),
      ].filter(Boolean).join('\n')
    }

    return null
  },
})

const buildSvgSpriteCode = (dir) => {
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).sort()
    : []

  const symbols = []
  for (const file of files) {
    const filePath = path.join(dir, file)
    const raw = fs.readFileSync(filePath, 'utf8')
    const result = optimize(raw, {
      path: filePath,
      plugins: [{ name: 'preset-default' }],
    })
    const svgMatch = /<svg([^>]*)>([\s\S]*?)<\/svg>/i.exec(result.data)
    if (!svgMatch) continue

    const attrs = svgMatch[1]
    const inner = svgMatch[2]
    let viewBox = /viewBox=["']([^"']+)["']/i.exec(attrs)?.[1]
    if (!viewBox) {
      const width = parseFloat(/width=["']([\d.]+)/i.exec(attrs)?.[1] || '24')
      const height = parseFloat(/height=["']([\d.]+)/i.exec(attrs)?.[1] || '24')
      viewBox = `0 0 ${width} ${height}`
    }
    const name = path.basename(file, '.svg')
    symbols.push(`<symbol id="icon-${name}" viewBox="${viewBox}">${inner}</symbol>`)
  }

  return [
    `const svgContent = ${JSON.stringify(symbols.join(''))};`,
    'function mountSvgSprite() {',
    "  if (typeof document === 'undefined' || !document.body) return false;",
    "  let el = document.getElementById('__svg_icons_dom__');",
    '  if (!el) {',
    "    el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');",
    "    el.id = '__svg_icons_dom__';",
    "    el.setAttribute('xmlns', 'http://www.w3.org/2000/svg');",
    "    el.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');",
    "    el.setAttribute('aria-hidden', 'true');",
    "    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';",
    '    document.body.insertBefore(el, document.body.firstChild);',
    '  }',
    '  el.innerHTML = svgContent;',
    '  return true;',
    '}',
    "if (!mountSvgSprite() && typeof document !== 'undefined') {",
    "  document.addEventListener('DOMContentLoaded', mountSvgSprite, { once: true });",
    '}',
    'if (import.meta.hot) {',
    '  import.meta.hot.accept();',
    '}',
  ].join('\n')
}

const svgSpritePlugin = ({ dir }) => ({
  name: 'svg-sprite',
  resolveId(source) {
    if (source === VIRTUAL_SVG_ID) return RESOLVED_SVG_ID
    return null
  },
  load(id) {
    if (id === RESOLVED_SVG_ID) {
      return {
        code: buildSvgSpriteCode(dir),
        moduleType: 'js',
      }
    }
    return null
  },
  configureServer(server) {
    server.watcher.add(dir)
    const onSvgChange = (file) => {
      if (!file.startsWith(dir) || !file.endsWith('.svg')) return
      const mod = server.moduleGraph.getModuleById(RESOLVED_SVG_ID)
      if (mod) {
        server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
    }
    server.watcher.on('add', onSvgChange)
    server.watcher.on('change', onSvgChange)
    server.watcher.on('unlink', onSvgChange)
  },
})

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

const themeImagesDevPlugin = () => ({
  name: 'theme-images-dev',
  configureServer(server) {
    const imagesDir = path.join(srcDir, 'common/theme/images')
    server.middlewares.use('/theme_images', (req, res, next) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0])
      const safeRelPath = path.normalize(reqPath).replace(/^([/\\])+/, '')
      const fullPath = path.resolve(imagesDir, safeRelPath)
      if (!fullPath.startsWith(path.resolve(imagesDir) + path.sep)) {
        next()
        return
      }
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        next()
        return
      }
      const ext = path.extname(fullPath).toLowerCase()
      if (MIME_TYPES[ext]) {
        res.setHeader('Content-Type', MIME_TYPES[ext])
      }
      fs.createReadStream(fullPath).pipe(res)
    })
  },
})

module.exports = {
  electronRendererNodePlugin,
  svgSpritePlugin,
  themeImagesDevPlugin,
}
