const path = require('node:path')
const vue = require('@vitejs/plugin-vue')
const {
  rootDir,
  srcDir,
  distDir,
  createAliases,
} = require('./common')
const { electronRendererNodePlugin } = require('./plugins')

const createRendererLyricConfig = (mode = 'production') => {
  const isDev = mode === 'development'

  const aliases = createAliases([
    {
      find: /^strtok3$/,
      replacement: path.join(rootDir, 'node_modules/strtok3/lib/index.js'),
    },
  ])

  return {
    configFile: false,
    root: path.join(srcDir, 'renderer-lyric'),
    cacheDir: path.join(rootDir, 'node_modules/.vite-renderer-lyric'),
    base: './',
    publicDir: false,
    mode,
    server: {
      port: 9081,
      strictPort: true,
    },
    resolve: {
      alias: aliases,
    },
    css: {
      postcss: path.join(rootDir, 'postcss.config.js'),
      modules: {
        localsConvention: 'camelCase',
        generateScopedName: isDev ? '[name]__[local]--[hash:base64:5]' : '[hash:base64:5]',
      },
    },
    dev: {
      sourcemap: {
        js: isDev,
        css: isDev,
      },
    },
    plugins: [
      electronRendererNodePlugin({ isDev }),
      vue({
        template: {
          compilerOptions: {
            whitespace: 'preserve',
          },
        },
      }),
    ],
    optimizeDeps: {
      exclude: [
        'electron',
        'needle',
        'tunnel',
        'electron-log',
        'electron-log/node',
        'iconv-lite',
        'image-size',
        'jschardet',
        'crypto-js',
        'music-metadata',
        'music-metadata/node',
        'strtok3',
      ],
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
      ...(isDev ? { 'process.env.ELECTRON_DISABLE_SECURITY_WARNINGS': '"true"' } : {}),
      __VUE_OPTIONS_API__: true,
      __VUE_PROD_DEVTOOLS__: false,
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
    },
    build: {
      outDir: distDir,
      emptyOutDir: false,
      target: 'esnext',
      sourcemap: true,
      assetsInlineLimit: 10000,
      rolldownOptions: {
        input: path.join(srcDir, 'renderer-lyric/lyric.html'),
      },
    },
  }
}

module.exports = createRendererLyricConfig
