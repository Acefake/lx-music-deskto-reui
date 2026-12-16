process.env.NODE_ENV = 'production'

const chalk = require('chalk')
const del = require('del')
const Spinnies = require('spinnies')

const createMainConfig = require('./vite/main.config')
const createRendererConfig = require('./vite/renderer.config')
const createRendererLyricConfig = require('./vite/renderer-lyric.config')
const createRendererScriptsConfig = require('./vite/renderer-scripts.config')

const errorLog = chalk.bgRed.white(' ERROR ') + ' '
const okayLog = chalk.bgGreen.white(' OKAY ') + ' '

const TARGETS = {
  main: createMainConfig,
  renderer: createRendererConfig,
  'renderer-lyric': createRendererLyricConfig,
  'renderer-scripts': createRendererScriptsConfig,
}

const parseTargetArg = () => {
  const arg = process.argv.slice(2).find((item) => item.startsWith('--target='))
  if (!arg) return null
  const target = arg.slice('--target='.length)
  if (!TARGETS[target]) {
    throw new Error(`Unknown build target: ${target}`)
  }
  return target
}

async function build() {
  const target = parseTargetArg()
  const targetNames = target ? [target] : Object.keys(TARGETS)

  console.time('build')
  if (!target) {
    del.sync(['dist/**', 'build/**'])
  }

  const { build: viteBuild } = await import('vite')
  const spinners = new Spinnies({ color: 'blue' })
  for (const name of targetNames) {
    spinners.add(name, { text: `${name} building` })
  }

  await Promise.all(
    targetNames.map(async(name) => {
      try {
        await viteBuild(TARGETS[name]('production'))
        spinners.succeed(name, { text: `${name} build success!` })
      } catch (err) {
        spinners.fail(name, { text: `${name} build fail :(` })
        console.log(`\n  ${errorLog}failed to build ${name}`)
        console.error(err)
        process.exit(1)
      }
    }),
  )

  console.log(`\n${okayLog}take it away ${chalk.yellow('`electron-builder`')}\n`)
  console.timeEnd('build')
  process.exit(0)
}

build().catch((err) => {
  console.error(err)
  process.exit(1)
})
