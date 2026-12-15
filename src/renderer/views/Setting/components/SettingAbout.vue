<template lang="pug">
dt#about {{ $t('setting__about') }}
dd
  .p.small
    strong YM Music 1.0
  .p.small
    | 本项目基于落雪无痕的&nbsp;
    span.hover.underline(:aria-label="$t('setting__click_open')" @click="openUrl('https://github.com/lyswhut/lx-music-desktop')") LX Music 桌面版
    | &nbsp;二次开发，属于非官方分支。
  .p.small
    base-btn(min @click="handleShowPact") 许可协议
</template>

<script>
import { isShowPact } from '@renderer/store'
import { openUrl } from '@common/utils/electron'

export default {
  name: 'SettingAbout',
  setup() {
    const handleShowPact = () => {
      isShowPact.value = true
    }
    return {
      openUrl,
      handleShowPact,
    }
  },
}
</script>
