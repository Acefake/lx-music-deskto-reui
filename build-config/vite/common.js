const fs = require('node:fs')
const path = require('node:path')
const { execSync } = require('node:child_process')
const { builtinModules } = require('node:module')

const rootDir = path.resolve(__dirname, '../..')
const srcDir = path.join(rootDir, 'src')
const distDir = path.join(rootDir, 'dist')

const builtinModulesSet = new Set(
  builtinModules.flatMap((m) => {
    const clean = m.startsWith('node:') ? m.slice(5) : m
    return [clean, `node:${clean}`]
  }),
)

const createAliases = (extra = []) => [
  { find: '@root', replacement: srcDir },
  { find: '@main', replacement: path.join(srcDir, 'main') },
  { find: '@renderer', replacement: path.join(srcDir, 'renderer') },
  { find: '@lyric', replacement: path.join(srcDir, 'renderer-lyric') },
  { find: '@static', replacement: path.join(srcDir, 'static') },
  { find: '@common', replacement: path.join(srcDir, 'common') },
  ...extra,
]

const getGitInfo = () => {
  const gitInfo = {
    commit_id: '',
    commit_date: '',
  }

  try {
    let isClean = !execSync('git status --porcelain').toString().trim()
    if (process.env.BUILD_WIN7) {
      console.warn('BUILD_WIN7 is set, skipping git status check.')
      console.log('Workspace status:', execSync('git status --porcelain').toString().trim())
      isClean = true
    }
    if (isClean) {
      gitInfo.commit_id = execSync('git log -1 --pretty=format:"%H"').toString().trim()
      gitInfo.commit_date = execSync('git log -1 --pretty=format:"%ad" --date=iso-strict').toString().trim()
    } else if (process.env.IS_CI) {
      throw new Error('Working directory is not clean')
    }
  } catch {}

  return gitInfo
}

const copyDirSync = (src, dest) => {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.cpSync(src, dest, { recursive: true, force: true })
}

const copyFileSync = (src, dest) => {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
}

module.exports = {
  rootDir,
  srcDir,
  distDir,
  builtinModulesSet,
  createAliases,
  getGitInfo,
  copyDirSync,
  copyFileSync,
}
