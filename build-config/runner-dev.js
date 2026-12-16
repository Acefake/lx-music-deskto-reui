process.env.NODE_ENV = 'development'

const chalk = require('chalk')
const electron = require('electron')
const path = require('path')
const { spawn } = require('child_process')
const { Arch } = require('electron-builder')
const replaceLib = require('./build-before-pack')
const treeKill = require('tree-kill')
const { debounce } = require('./utils')

const createMainConfig = require('./vite/main.config')
const createRendererConfig = require('./vite/renderer.config')
const createRendererLyricConfig = require('./vite/renderer-lyric.config')
const createRendererScriptsConfig = require('./vite/renderer-scripts.config')

let electronProcess = null
const devServers = []
const watchers = []

async function startRenderer(vite) {
  const server = await vite.createServer(createRendererConfig('development'))
  await server.listen()
  devServers.push(server)
}

async function startRendererLyric(vite) {
  const server = await vite.createServer(createRendererLyricConfig('development'))
  await server.listen()
  devServers.push(server)
}

async function startRendererScripts(vite) {
  const baseConfig = createRendererScriptsConfig('development')
  const watcher = await vite.build({
    ...baseConfig,
    logLevel: 'warn',
    build: {
      ...baseConfig.build,
      watch: {},
    },
  })
  watchers.push(watcher)

  return new Promise((resolve, reject) => {
    let firstRun = true
    watcher.on('event', (event) => {
      if (event.code === 'BUNDLE_END') {
        if (firstRun) {
          firstRun = false
          resolve()
        }
      } else if (event.code === 'ERROR') {
        console.error(event.error)
        if (firstRun) {
          firstRun = false
          reject(event.error)
        }
      }
    })
  })
}

async function startMain(vite) {
  const runElectronDelay = debounce(startElectron, 200)
  const baseConfig = createMainConfig('development')
  const watcher = await vite.build({
    ...baseConfig,
    logLevel: 'warn',
    build: {
      ...baseConfig.build,
      watch: {},
    },
  })
  watchers.push(watcher)

  return new Promise((resolve, reject) => {
    let firstRun = true
    watcher.on('event', (event) => {
      if (event.code === 'BUNDLE_END') {
        if (electronProcess) {
          electronProcess.removeAllListeners()
          treeKill(electronProcess.pid)
        }
        if (firstRun) {
          firstRun = false
          resolve()
        } else {
          runElectronDelay()
        }
      } else if (event.code === 'ERROR') {
        console.error(event.error)
        if (firstRun) {
          firstRun = false
          reject(event.error)
        }
      }
    })
  })
}

function startElectron() {
  let args = [
    '--inspect=5858',
    path.join(__dirname, '../dist/main.js'),
  ]

  if (process.env.npm_execpath?.endsWith('yarn.js')) {
    args = args.concat(process.argv.slice(3))
  } else if (process.env.npm_execpath?.endsWith('npm-cli.js')) {
    args = args.concat(process.argv.slice(2))
  }

  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE

  electronProcess = spawn(electron, args, { env })

  electronProcess.stdout.on('data', data => {
    electronLog(data, 'blue')
  })
  electronProcess.stderr.on('data', data => {
    electronLog(data, 'red')
  })

  electronProcess.on('close', () => {
    Promise.all([
      ...devServers.map((s) => s.close().catch(() => {})),
      ...watchers.map((w) => w.close().catch(() => {})),
    ]).finally(() => {
      process.exit()
    })
  })
}

const logs = [
  'Manifest version 2 is deprecated, and support will be removed in 2023',
  '"Extension server error: Operation failed: Permission denied", source: devtools://devtools/bundled',

  // https://github.com/electron/electron/issues/32133
  '"Electron sandbox_bundle.js script failed to run"',
  '"TypeError: object null is not iterable (cannot read property Symbol(Symbol.iterator))",',
]
function electronLog(data, color) {
  let log = data.toString()
  if (/[0-9A-z]+/.test(log)) {
    // 抑制某些无关的报错日志
    if (color == 'red' && typeof log === 'string' && logs.some(l => log.includes(l))) return

    console.log(chalk[color](log))
  }
}

async function init() {
  const Spinnies = require('spinnies')
  const spinners = new Spinnies({ color: 'blue' })
  spinners.add('main', { text: 'main compiling' })
  spinners.add('renderer', { text: 'renderer compiling' })
  spinners.add('renderer-lyric', { text: 'renderer-lyric compiling' })
  spinners.add('renderer-scripts', { text: 'renderer-scripts compiling' })
  function handleSuccess(name) {
    spinners.succeed(name, { text: name + ' compile success!' })
  }
  function handleFail(name) {
    spinners.fail(name, { text: name + ' compile fail!' })
  }
  await replaceLib({ electronPlatformName: process.platform, arch: Arch[process.arch] })
  const vite = await import('vite')

  Promise.all([
    startRenderer(vite).then(() => handleSuccess('renderer')).catch((err) => {
      console.error(err.message)
      return handleFail('renderer')
    }),
    startRendererLyric(vite).then(() => handleSuccess('renderer-lyric')).catch((err) => {
      console.error(err.message)
      return handleFail('renderer-lyric')
    }),
    startRendererScripts(vite).then(() => handleSuccess('renderer-scripts')).catch((err) => {
      console.error(err.message)
      return handleFail('renderer-scripts')
    }),
    startMain(vite).then(() => handleSuccess('main')).catch((err) => {
      console.error(err.message)
      return handleFail('main')
    }),
  ]).then(startElectron).catch(err => {
    console.error(err)
  })
}

init()
