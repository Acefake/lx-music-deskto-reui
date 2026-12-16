<template>
  <Modal :show="visible" :close-btn="false" :teleport="teleport" max-width="440px" min-width="320px" @close="handleCancel" @after-leave="afterLeave">
    <div :class="$style.dialog">
      <div v-if="title || type" :class="$style.header">
        <span v-if="type" :class="[$style.iconInline, $style[`type_${type}`]]">
          <CircleX v-if="type === 'error'" :size="17" />
          <TriangleExclamationPoint v-else-if="type === 'warning'" :size="17" />
          <CircleCheck v-else-if="type === 'success'" :size="17" />
          <Info v-else :size="17" />
        </span>
        <h3 v-if="title" :class="$style.title">{{ title }}</h3>
      </div>
      <main class="scroll" :class="[$style.main, { 'select': selection, [$style.hasHeader]: !!(title || type) }]">{{ message }}</main>
      <footer :class="$style.footer">
        <button v-if="showCancel" type="button" :class="[$style.btn, $style.btnSecondary]" @click="handleCancel">{{ cancelBtnText }}</button>
        <button type="button" :class="[$style.btn, $style.btnPrimary]" @click="handleComfirm">{{ confirmBtnText }}</button>
      </footer>
    </div>
  </Modal>
</template>

<script>
import Modal from '@renderer/components/material/Modal.vue'
import { CircleCheck, CircleX, Info, TriangleExclamationPoint } from '@lucide/vue'
import { useI18n } from '@renderer/plugins/i18n'
import { computed } from '@common/utils/vueTools'
export default {
  components: {
    Modal,
    CircleCheck,
    CircleX,
    Info,
    TriangleExclamationPoint,
  },
  props: {
    afterLeave: {
      type: Function,
      default: () => {},
    },
  },
  setup() {
    const t = useI18n()

    const defaultBtnTexts = computed(() => {
      return {
        confirm: t('confirm_button_text'),
        cancel: t('cancel_button_text'),
      }
    })

    return {
      defaultBtnTexts,
    }
  },
  data() {
    return {
      visible: false,
      title: '',
      type: '',
      message: '',
      showCancel: false,
      cancelButtonText: '',
      confirmButtonText: '',
      teleport: '#root',
      selection: false,
    }
  },
  computed: {
    cancelBtnText() {
      return this.cancelButtonText || this.defaultBtnTexts.cancel
    },
    confirmBtnText() {
      return this.confirmButtonText || this.defaultBtnTexts.confirm
    },
  },
  beforeUnmount() {
    const el = this.$el
    el.parentNode.removeChild(el)
  },
  methods: {
    handleCancel() {
    },
    handleComfirm() {
    },
  },
}
</script>

<style lang="less" module>
.dialog {
  display: flex;
  flex-flow: column nowrap;
  min-width: 320px;
  max-width: 440px;
  overflow: hidden;
}

.header {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 22px 0;
}

.iconInline {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-font);
}

.type_error {
  color: #ef4444;
}

.type_warning {
  color: #f59e0b;
}

.type_success {
  color: #22c55e;
}

.type_info {
  color: var(--moss-action, var(--color-primary));
}

.title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-font);
  line-height: 1.35;
}

.main {
  flex: auto;
  min-height: 44px;
  padding: 22px 22px 8px;
  font-size: 13.5px;
  color: color-mix(in srgb, var(--color-font) 86%, transparent);
  line-height: 1.65;
  white-space: pre-line;
  word-break: break-word;
  overflow-y: auto;

  &.hasHeader {
    padding-top: 12px;
  }
}

.footer {
  flex: none;
  padding: 16px 22px 20px;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 78px;
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: background-color .16s ease, opacity .16s ease, transform .14s ease;

  &:active {
    transform: scale(.97);
  }
}

.btnSecondary {
  background: color-mix(in srgb, var(--color-font) 7%, transparent);
  color: var(--color-font);

  &:hover {
    background: color-mix(in srgb, var(--color-font) 13%, transparent);
  }
}

.btnPrimary {
  background: var(--moss-action, var(--color-primary));
  color: var(--feature-action, #111);
  font-weight: 600;

  &:hover {
    opacity: .9;
  }
}
</style>
