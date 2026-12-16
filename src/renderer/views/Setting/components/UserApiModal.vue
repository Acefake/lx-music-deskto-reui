<template lang="pug">
material-modal(:show="modelValue" bg-close teleport="#view" max-width="580px" min-width="460px" @close="handleClose")
  main(:class="$style.main")
    header(:class="$style.hero")
      h2 {{ $t('user_api__title') }}
    ul.scroll(v-if="apiList.length" :class="$style.content")
      li(v-for="(api, index) in apiList" :key="api.id" :class="[$style.listItem, { [$style.active]: appSetting['common.apiSource'] == api.id }]")
        div(:class="$style.listLeft")
          div(:class="$style.titleRow")
            h3 {{ api.name }}
            span(v-if="api.version" :class="$style.pill") {{ /^\d/.test(api.version) ? `v${api.version}` : api.version }}
            span(v-if="api.author" :class="$style.author") {{ api.author }}
          p(v-if="api.description" :class="$style.desc") {{ api.description }}
          div(:class="$style.checkRow")
            base-checkbox(:id="`user_api_${api.id}`" v-model="api.allowShowUpdateAlert" :class="$style.checkbox" :label="$t('user_api__allow_show_update_alert')" @change="handleChangeAllowUpdateAlert(api, $event)")
        button(type="button" :class="$style.deleteBtn" :aria-label="$t('user_api__btn_remove')" @click.stop="handleRemove(index)")
          svg(v-once version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 212.982 212.982" space="preserve")
            use(xlink:href="#icon-delete")
    div(v-else :class="$style.content")
      div(:class="$style.noitem")
        Inbox(:size="28" :stroke-width="1.5")
        span {{ $t('user_api__noitem') }}
    footer(:class="$style.footer")
      div(:class="$style.note")
        p(:class="$style.ruleLink")
          | {{ $t('user_api__readme') }}
          button(type="button" :class="$style.link" aria-label="https://lxmusic.toside.cn/desktop/custom-source" @click="handleOpenUrl('https://lxmusic.toside.cn/desktop/custom-source')")
            span {{ $t('ym_upstream') }}
            ExternalLink(:size="11")
        p {{ $t('user_api__note') }}
      div(:class="$style.btns")
        button(type="button" :class="$style.btnSecondary" @click="isShowOnlineImportModal = true") {{ $t('user_api__btn_import_online') }}
        button(type="button" :class="$style.btnPrimary" @click="handleImport") {{ $t('user_api__btn_import') }}
    UserApiOnlineImportModal(v-model:show="isShowOnlineImportModal" @import="importUserApi")
</template>

<script>
import { ExternalLink, Inbox } from '@lucide/vue'
import { importUserApi, removeUserApi, showSelectDialog, setAllowShowUserApiUpdateAlert } from '@renderer/utils/ipc'
import { readFile } from '@common/utils/nodejs'
import { openUrl } from '@common/utils/electron'
import apiSourceInfo from '@renderer/utils/musicSdk/api-source-info'
import { userApi } from '@renderer/store'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { computed, ref } from '@common/utils/vueTools'
import { dialog } from '@renderer/plugins/Dialog'

import UserApiOnlineImportModal from './UserApiOnlineImportModal.vue'

export default {
  components: {
    ExternalLink,
    Inbox,
    UserApiOnlineImportModal,
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup() {
    const isShowOnlineImportModal = ref(false)
    const apiList = computed(() => userApi.list)

    return {
      userApi,
      apiList,
      appSetting,
      isShowOnlineImportModal,
    }
  },
  methods: {
    async importUserApi(script) {
      return importUserApi(script).then(({ apiList }) => {
        userApi.list = apiList
      }).catch((err) => {
        void dialog({
          type: 'error',
          title: '导入失败',
          message: this.$t('user_api_import__failed', { message: err.message }),
        })
      })
    },
    handleImport() {
      if (this.userApi.list.length > 20) {
        this.$dialog({
          type: 'warning',
          message: this.$t('user_api__max_tip'),
          confirmButtonText: this.$t('ok'),
        })
        return
      }
      void showSelectDialog({
        title: this.$t('user_api__import_file'),
        properties: ['openFile'],
        filters: [
          { name: 'YM API File', extensions: ['js'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      }).then(async result => {
        if (result.canceled) return
        return readFile(result.filePaths[0]).then(async data => {
          return this.importUserApi(data.toString())
        })
      })
    },
    handleExport() {

    },
    async handleRemove(index) {
      const api = this.apiList[index]
      if (!api) return
      if (appSetting['common.apiSource'] == api.id) {
        let backApi = apiSourceInfo.find(api => !api.disabled)
        if (!backApi) backApi = userApi.list[0]
        updateSetting({ 'common.apiSource': backApi?.id ?? '' })
      }
      userApi.list = await removeUserApi([api.id])
    },
    handleClose() {
      this.$emit('update:modelValue', false)
    },
    handleOpenUrl(url) {
      void openUrl(url)
    },
    handleChangeAllowUpdateAlert(api, enable) {
      void setAllowShowUserApiUpdateAlert(api.id, enable)
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(460px, 580px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
  }
}

.content {
  .modal-body();
  min-height: 100px;
  display: flex;
  flex-flow: column nowrap;
  gap: 8px;
}

.listItem {
  .modal-card();
  padding: 12px 14px;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  gap: 12px;
  transition: background-color .16s ease, border-color .16s ease;

  &:hover {
    background: color-mix(in srgb, var(--color-font) 7%, transparent);
  }

  &.active {
    background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 12%, transparent);
    border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 34%, transparent);
  }
}

.listLeft {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-flow: column nowrap;
  gap: 5px;
}

.titleRow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-font);
    word-break: break-all;
  }
}

.pill {
  .modal-pill();
}

.author {
  font-size: 12px;
  color: color-mix(in srgb, var(--color-font) 56%, transparent);
}

.desc {
  margin: 0;
  font-size: 12.5px;
  color: color-mix(in srgb, var(--color-font) 66%, transparent);
  line-height: 1.45;
  word-break: break-all;
}

.checkRow {
  padding-top: 2px;
}

.checkbox {
  font-size: 12.5px;
  opacity: .88;
}

.deleteBtn {
  flex: none;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 9px;
  padding: 0;
  background: transparent;
  color: color-mix(in srgb, var(--color-font) 65%, transparent);
  display: inline-flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  outline: none;
  transition: background-color .16s ease, color .16s ease;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    background: rgba(239, 68, 68, .14);
    color: #ef4444;
  }
}

.noitem {
  .modal-empty();
  height: 140px;
}

.footer {
  .modal-footer();
}

.note {
  font-size: 12px;
  line-height: 1.5;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);

  p {
    margin: 0;
    + p {
      margin-top: 4px;
    }
  }
}

.ruleLink {
  .mixin-ellipsis-1();
}

.link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 4px;
  border: none;
  background: transparent;
  color: var(--moss-action, var(--color-primary));
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.btns {
  display: flex;
  flex-flow: row nowrap;
  gap: 10px;
}

.btnSecondary {
  .modal-btn-secondary();
  flex: 1;
}

.btnPrimary {
  .modal-btn-primary();
  flex: 1;
}
</style>
