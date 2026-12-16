<template lang="pug">
material-modal(:show="modelValue" teleport="#view" height="78%" width="72%" max-width="760px" min-width="460px" @close="$emit('update:modelValue', false)")
  main(:class="$style.main")
    header(:class="$style.hero")
      h2 {{ $t('setting__dislike_list_title') }}
    div(:class="$style.content")
      textarea.scroll(v-model="rules" :class="$style.textarea" :placeholder="$t('setting__dislike_list_input_tip')")
    footer(:class="$style.footer")
      div(:class="$style.tips") {{ $t('setting__dislike_list_tips') }}
      button(type="button" :class="$style.btnPrimary" @click="handleSave") {{ $t('setting__dislike_list_save_btn') }}
</template>

<script>
import { watch, ref } from '@common/utils/vueTools'
import { overwirteDislikeInfo } from '@renderer/core/dislikeList'
import { dislikeInfo } from '@renderer/store/dislikeList'

export default {
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const rules = ref('')

    const handleSave = async() => {
      if (rules.value.trim() != dislikeInfo.rules.trim()) {
        await overwirteDislikeInfo(rules.value)
      }
      emit('update:modelValue', false)
    }

    watch(() => props.modelValue, (visible) => {
      if (!visible) return
      rules.value = dislikeInfo.rules.length ? dislikeInfo.rules + '\n' : dislikeInfo.rules
    })

    return {
      rules,
      handleSave,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(460px, 760px);
  flex: auto;
  height: 100%;
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
  }
}

.content {
  flex: auto;
  min-height: 0;
  display: flex;
  padding: 0 22px;
}

.textarea {
  width: 100%;
  height: 100%;
  border: 1Px solid var(--divider-color, rgba(128, 128, 128, .14));
  outline: none;
  border-radius: 12px;
  padding: 12px 14px;
  background: color-mix(in srgb, var(--color-font) 4%, transparent);
  color: var(--color-font);
  font-size: 13px;
  line-height: 1.6;
  font-family: inherit;
  resize: none;
  transition: border-color .16s ease;

  &:focus {
    border-color: color-mix(in srgb, var(--moss-action, var(--color-primary)) 55%, transparent);
  }
}

.footer {
  flex: none;
  padding: 14px 22px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.tips {
  font-size: 12px;
  line-height: 1.45;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
  white-space: pre-wrap;
}

.btnPrimary {
  .modal-btn-primary();
  flex: none;
  min-width: 88px;
}
</style>
