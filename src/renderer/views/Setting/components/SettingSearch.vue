<template lang="pug">
dt#search {{ $t('setting__search') }}
dd
  .gap-top
    base-checkbox(id="setting_search_showHot_enable" :model-value="appSetting['search.isShowHotSearch']" :label="$t('setting__search_hot')" @update:model-value="updateSetting({'search.isShowHotSearch': $event})")
  .gap-top
    base-checkbox(id="setting_search_showHistory_enable" :model-value="appSetting['search.isShowHistorySearch']" :label="$t('setting__search_history')" @update:model-value="updateSetting({'search.isShowHistorySearch': $event})")
  .gap-top
    base-checkbox(id="setting_clear_search" :model-value="appSetting['odc.isAutoClearSearchInput'] || appSetting['odc.isAutoClearSearchList']" :label="$t(clearLabel)" @update:model-value="updateSetting({'odc.isAutoClearSearchInput': $event, 'odc.isAutoClearSearchList': $event})")
</template>

<script>
import { computed } from '@common/utils/vueTools'
import { appSetting, updateSetting } from '@renderer/store/setting'

export default {
  name: 'SettingSearch',
  setup() {
    return {
      clearLabel: computed(() => {
        const input = appSetting['odc.isAutoClearSearchInput']
        const list = appSetting['odc.isAutoClearSearchList']
        if (input == list) return 'clear_search_exit'
        return input ? 'setting__odc_clear_search_input' : 'setting__odc_clear_search_list'
      }),
      appSetting,
      updateSetting,
    }
  },
}
</script>
