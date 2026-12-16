const path = require('node:path')
const {
  rootDir,
  srcDir,
  distDir,
  builtinModulesSet,
  createAliases,
  copyDirSync,
  copyFileSync,
} = require('./common')

const EXTERNAL_PKGS = [
  'font-list',
  'better-sqlite3',
  'electron-font-manager',
  'bufferutil',
  'utf-8-validate',
]

const DEV_EXTERNAL_PKGS = [
  'unzip-crx-3',
]

const copyMainAssetsPlugin = () => ({
  name: 'copy-main-assets',
  closeBundle() {
    copyFileSync(
      path.join(srcDir, 'main/modules/userApi/renderer/user-api.html'),
      path.join(distDir, 'userApi/renderer/user-api.html'),
    )
    copyDirSync(
      path.join(srcDir, 'common/theme/images'),
      path.join(distDir, 'theme_images'),
    )
  },
})

const createMainConfig = (mode = 'production') => {
  const isDev = mode === 'development'
  const extraExternals = isDev
    ? [...EXTERNAL_PKGS, ...DEV_EXTERNAL_PKGS]
    : EXTERNAL_PKGS

  const isExternal = (id) => {
    if (id === 'electron' || builtinModulesSet.has(id)) return true
    return extraExternals.some((pkg) => id === pkg || id.startsWith(`${pkg}/`))
  }

  return {
    configFile: false,
    root: rootDir,
    mode,
    resolve: {
      alias: createAliases(),
      conditions: ['node', 'require', 'default'],
      mainFields: ['main', 'module'],
    },
    ssr: {
      noExternal: true,
      external: ['electron', ...builtinModulesSet, ...extraExternals],
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
      'process.env.BUILD_WIN7': JSON.stringify(process.env.BUILD_WIN7 ?? ''),
      ...(isDev
        ? {
            webpackStaticPath: JSON.stringify(path.join(rootDir, 'src/static')),
            webpackUserApiPath: JSON.stringify(path.join(rootDir, 'src/main/modules/userApi')),
          }
        : {}),
    },
    plugins: isDev ? [] : [copyMainAssetsPlugin()],
    build: {
      outDir: distDir,
      emptyOutDir: false,
      ssr: true,
      target: 'node24',
      minify: false,
      sourcemap: isDev ? 'inline' : false,
      rolldownOptions: {
        input: {
          main: isDev
            ? path.join(srcDir, 'main/index-dev.ts')
            : path.join(srcDir, 'main/index.ts'),
          'dbService.worker': path.join(srcDir, 'main/worker/dbService/index.ts'),
        },
        external: isExternal,
        output: {
          format: 'cjs',
          entryFileNames: '[name].js',
          chunkFileNames: 'main-chunks/[name]-[hash].js',
        },
      },
    },
  }
}

module.exports = createMainConfig
