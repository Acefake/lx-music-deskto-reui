//! 更新默认主题配置后，需要执行 npm run build:theme 重新构建index.json

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createThemeColors } from './utils.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const defaultThemes = [
  {
    id: 'moss',
    name: '黑曜玻璃',
    isDark: true,
    isDarkFont: false,
    config: {
      primary: 'rgb(245, 245, 247)',
      font: 'rgb(245, 245, 247)',
      '--color-app-background': '#000000',
      '--color-main-background': '#000000',
      '--moss-action': '#c4d489',
      '--panel-glass': 'rgba(30, 30, 33, .86)',
      '--glass-surface': 'rgba(36, 36, 40, .38)',
      '--color-nav-font': 'var(--color-primary)',
      '--background-image': 'none',
      '--background-image-position': 'center',
      '--background-image-size': 'cover',

      '--color-btn-hide': '#3bc2b2',
      '--color-btn-min': '#85c43b',
      '--color-btn-close': '#fab4a0',

      '--color-badge-primary': 'var(--color-primary)',
      '--color-badge-secondary': '#4baed5',
      '--color-badge-tertiary': '#e7aa36',
    },
  },
  {
    id: 'paper',
    name: '白色',
    isDark: false,
    isDarkFont: false,
    config: {
      primary: 'rgb(0, 0, 0)',
      font: 'rgb(0, 0, 0)',
      '--color-app-background': '#ffffff',
      '--color-main-background': '#ffffff',
      '--color-font': 'rgba(0, 0, 0, .88)',
      '--color-font-label': 'rgba(0, 0, 0, .56)',
      '--color-button-font': 'rgba(0, 0, 0, .88)',
      '--color-primary-background-hover': 'rgba(31, 31, 31, .04)',
      '--color-primary-background-active': 'rgba(60, 60, 67, .1)',
      '--color-button-background': 'rgba(60, 60, 67, .06)',
      '--color-button-background-hover': 'rgba(60, 60, 67, .1)',
      '--color-button-background-active': 'rgba(60, 60, 67, .15)',
      '--rail-background': 'rgba(245, 245, 247, .55)',
      '--rail-selected': 'rgba(60, 60, 67, .1)',
      '--rail-hover': 'rgba(31, 31, 31, .04)',
      '--divider-color': 'rgba(0, 0, 0, .05)',
      '--moss-action': '#000',
      '--feature-action': '#fff',
      '--panel-glass': 'rgba(255, 255, 255, .9)',
      '--glass-surface': 'rgba(245, 245, 247, .7)',
      '--transport-surface': 'rgba(245, 245, 247, .76)',
      '--glass-shadow': 'var(--glass-rim), 0 6px 24px rgba(0, 0, 0, .13)',
      '--color-nav-font': 'var(--color-primary)',
      '--background-image': 'none',
      '--background-image-position': 'center',
      '--background-image-size': 'cover',

      '--color-btn-hide': '#3bc2b2',
      '--color-btn-min': '#85c43b',
      '--color-btn-close': '#fab4a0',

      '--color-badge-primary': 'var(--color-primary)',
      '--color-badge-secondary': '#636366',
      '--color-badge-tertiary': '#e7aa36',
    },
  },
]

const themes = defaultThemes.map(({ config: { primary, font, ...extInfo }, ...themeInfo }) => {
  return {
    ...themeInfo,
    isCustom: false,
    config: {
      themeColors: createThemeColors(primary, font, themeInfo.isDark),
      extInfo,
    },
  }
})

fs.writeFileSync(path.join(__dirname, 'index.json'), JSON.stringify(themes, null, 2))

