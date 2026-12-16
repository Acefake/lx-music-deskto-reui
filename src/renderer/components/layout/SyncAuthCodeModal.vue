<template>
  <material-modal :show="sync.isShowAuthCodeModal" :bg-close="false" max-width="440px" min-width="360px" @close="handleClose" @after-enter="$refs.input.focus()">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('sync__auth_code_title') }}</h2>
      </header>
      <div :class="$style.body">
        <base-input
          ref="input"
          v-model="authCode"
          :class="$style.input"
          :placeholder="$t('sync__auth_code_input_tip')"
          @submit="handleSubmit" @blur="verify"
        />
      </div>
      <footer :class="$style.footer">
        <div :class="$style.btns">
          <button type="button" :class="$style.btnSecondary" @click="handleClose">{{ $t('cancel_button_text') }}</button>
          <button type="button" :class="$style.btnPrimary" @click="handleSubmit">{{ $t('btn_confirm') }}</button>
        </div>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { ref } from '@common/utils/vueTools'
import { sync } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'
import { sendSyncAction } from '@renderer/utils/ipc'

export default {
  setup() {
    const authCode = ref('')
    const handleClose = () => {
      sync.isShowAuthCodeModal = false
    }
    const verify = () => {
      if (authCode.value.length > 100) authCode.value = authCode.value.substring(0, 100)
      return authCode.value
    }
    const handleSubmit = () => {
      let code = verify()
      if (code == '') return
      authCode.value = ''
      handleClose()
      sendSyncAction({
        action: 'enable_client',
        data: {
          enable: appSetting['sync.enable'],
          host: appSetting['sync.client.host'],
          authCode: code,
        },
      }).catch(err => {
        console.log(err)
      })
    }
    return {
      sync,
      authCode,
      handleClose,
      verify,
      handleSubmit,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(360px, 440px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    font-size: 15px;
    word-break: break-all;
  }
}

.body {
  .modal-body();
}

.input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
}

.footer {
  .modal-footer();
}

.btns {
  .modal-btn-row();
}

.btnSecondary {
  .modal-btn-secondary();
  min-width: 82px;
}

.btnPrimary {
  .modal-btn-primary();
  min-width: 82px;
}
</style>
