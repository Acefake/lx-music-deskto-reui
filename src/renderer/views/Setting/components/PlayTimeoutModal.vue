<template lang="pug">
material-modal(:show="modelValue" teleport="#view" max-width="440px" min-width="360px" @close="handleCloseModal" @after-enter="$refs.dom_input.focus()")
  main(:class="$style.main")
    header(:class="$style.hero")
      h2 {{ $t('play_timeout') }}
    div(:class="$style.content")
      div(:class="$style.card")
        div(:class="$style.inputGroup")
          base-input(ref="dom_input" v-model="time" :class="$style.input" type="number")
          span(:class="$style.inputLabel") {{ $t('play_timeout_unit') }}
        div(:class="$style.checkRow")
          base-checkbox(id="play_timeout_end" :model-value="appSetting['player.waitPlayEndStop']" :label="$t('play_timeout_end')" @update:model-value="updateSetting({'player.waitPlayEndStop': $event})")
      div(v-if="timeLabel" :class="$style.activeTip")
        Clock(:size="14")
        span {{ $t('play_timeout_tip', { time: timeLabel }) }}
    footer(:class="$style.footer")
      div(:class="$style.btns")
        button(type="button" :class="$style.btnSecondary" @click="handleCancel") {{ $t(timeLabel ? 'play_timeout_stop' : 'play_timeout_close') }}
        button(type="button" :class="$style.btnPrimary" @click="handleConfirm") {{ $t(timeLabel ? 'play_timeout_update' : 'play_timeout_confirm') }}
</template>

<script>
import { Clock } from '@lucide/vue'
import { useTimeout, startTimeoutStop, stopTimeoutStop } from '@renderer/core/player/timeoutStop'
import { ref } from '@common/utils/vueTools'
import { appSetting, updateSetting } from '@renderer/store/setting'

const MAX_MIN = 1440

const rxp = /([1-9]\d*)/

export default {
  components: { Clock },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const { timeLabel } = useTimeout()
    const time = ref(appSetting['player.waitPlayEndStopTime'])

    const handleCloseModal = () => {
      emit('update:modelValue', false)
    }
    const handleCancel = () => {
      if (timeLabel.value) {
        stopTimeoutStop()
      }
      handleCloseModal()
    }
    const verify = () => {
      const orgText = time.value
      let text = time.value

      if (rxp.test(text)) {
        text = RegExp.$1
        if (parseInt(text) > MAX_MIN) {
          text = MAX_MIN
        }
      } else {
        text = ''
      }
      time.value = text
      return text && orgText == text ? parseInt(text) : ''
    }
    const handleConfirm = () => {
      let time = verify()
      if (time == '') return
      if (appSetting['player.waitPlayEndStopTime'] != time) updateSetting({ 'player.waitPlayEndStopTime': time })
      startTimeoutStop(time * 60)
      handleCloseModal()
    }
    return {
      appSetting,
      updateSetting,
      timeLabel,
      time,
      handleCloseModal,
      handleCancel,
      handleConfirm,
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
  }
}

.content {
  .modal-body();
  display: flex;
  flex-flow: column nowrap;
  gap: 10px;
}

.card {
  .modal-card();
  display: flex;
  flex-flow: column nowrap;
  gap: 12px;
}

.inputGroup {
  display: flex;
  align-items: center;
  gap: 10px;
}

.input {
  flex: auto;
  padding: 9px 12px;
  border-radius: 10px;
}

.inputLabel {
  flex: none;
  font-size: 13px;
  color: color-mix(in srgb, var(--color-font) 70%, transparent);
}

.checkRow {
  font-size: 13px;
}

.activeTip {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--moss-action, var(--color-primary)) 14%, transparent);
  color: var(--moss-action, var(--color-primary));
  font-size: 12.5px;
  font-weight: 500;
}

.footer {
  .modal-footer();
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
