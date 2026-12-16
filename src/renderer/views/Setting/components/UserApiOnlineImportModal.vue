<template>
  <material-modal :show="show" teleport="#view" max-width="480px" min-width="380px" @close="handleClose" @after-enter="$refs.input.focus()">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('user_api_import_online__title') }}</h2>
      </header>
      <div :class="$style.body">
        <base-input
          ref="input"
          v-model="url"
          :class="$style.input"
          type="url"
          :placeholder="$t('user_api_import_online__input_tip')"
          @submit="handleSubmit" @blur="verify"
        />
      </div>
      <footer :class="$style.footer">
        <div :class="$style.btns">
          <button type="button" :class="$style.btnSecondary" @click="handleClose">{{ $t('btn_close') }}</button>
          <button type="button" :class="$style.btnPrimary" :disabled="disabled" @click="handleSubmit">{{ btnText }}</button>
        </div>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { dialog } from '@renderer/plugins/Dialog'
import { httpFetch } from '@renderer/utils/request'

export default {
  props: {
    show: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:show', 'import'],
  data() {
    return {
      url: '',
      disabled: false,
      btnText: '',
    }
  },
  watch: {
    show(n) {
      if (n) {
        this.url = ''
        this.disabled = false
        this.btnText = this.$t('user_api_import_online__input_confirm')
      }
    },
  },
  methods: {
    handleClose() {
      this.$emit('update:show', false)
    },
    verify() {
      if (!/^https?:\/\//.test(this.url)) this.url = ''
      return this.url
    },
    async handleSubmit() {
      let url = this.verify()
      if (!url) return
      this.disabled = true
      this.btnText = this.$t('user_api_import_online__input_loading')
      let script
      try {
        script = await httpFetch(url, { follow_max: 3 }).promise.then(resp => resp.body)
      } catch (err) {
        void dialog({
          type: 'error',
          title: '导入失败',
          message: this.$t('user_api_import__failed', { message: err.message }),
        })
        return
      } finally {
        this.disabled = false
        this.btnText = this.$t('user_api_import_online__input_confirm')
      }
      if (script.length > 9_000_000) {
        void dialog({
          type: 'error',
          title: '导入失败',
          message: this.$t('user_api_import__failed', {
            message: 'Too large script',
            confirm: this.$t('ok'),
          }),
        })
        return
      }
      this.$emit('import', script)
      this.handleClose()
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(380px, 480px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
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
