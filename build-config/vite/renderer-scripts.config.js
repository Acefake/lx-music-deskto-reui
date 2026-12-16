const path = require('node:path')
const {
  rootDir,
  srcDir,
  distDir,
  builtinModulesSet,
  createAliases,
} = require('./common')

const createRendererScriptsConfig = (mode = 'production') => {
  const isDev = mode === 'development'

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
      external: ['electron', ...builtinModulesSet],
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
      ...(isDev ? { 'process.env.ELECTRON_DISABLE_SECURITY_WARNINGS': '"true"' } : {}),
    },
    build: {
      outDir: distDir,
      emptyOutDir: false,
      ssr: true,
      target: 'node24',
      minify: !isDev,
      sourcemap: isDev ? 'inline' : true,
      rolldownOptions: {
        input: {
          'user-api-preload': path.join(srcDir, 'main/modules/userApi/renderer/preload.js'),
        },
        external: (id) => id === 'electron' || builtinModulesSet.has(id),
        output: {
          format: 'cjs',
          entryFileNames: '[name].js',
          codeSplitting: false,
        },
      },
    },
  }
}

module.exports = createRendererScriptsConfig
