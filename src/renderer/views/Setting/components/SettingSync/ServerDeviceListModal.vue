<template lang="pug">
material-modal(:show="modelValue" bg-close teleport="#view" max-width="520px" min-width="440px" @close="$emit('update:modelValue', false)")
  main(:class="$style.main")
    header(:class="$style.hero")
      h2 {{ $t('setting__sync_server_device_list_title') }}
    ul.scroll(v-if="historyDeviceList.length" :class="$style.content")
      li(v-for="(device, index) in historyDeviceList" :key="device.id" :class="$style.listItem")
        div(:class="$style.listLeft")
          span(:class="$style.name")
            svg-icon(v-if="device.isMobile" name="phone" style="margin-right: 0.3rem; vertical-align: -0.15em;")
            | {{ device.name }}
          span(:class="$style.desc") {{ $t('setting__sync_server_device_list_time', { time: device.lastConnectDate }) }}
        button(type="button" :class="$style.deleteBtn" :aria-label="$t('setting__sync_server_device_list_btn_remove')" @click.stop="handleRemove(index)")
          svg(v-once version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 212.982 212.982" space="preserve")
            use(xlink:href="#icon-delete")
    div(v-else :class="$style.content")
      div(:class="$style.noitem")
        Monitor(:size="28" :stroke-width="1.5")
        span {{ $t('setting__sync_server_device_list_noitem') }}
    footer(:class="$style.footer")
      div(:class="$style.tips") {{ $t('setting__sync_server_device_list_tips') }}
</template>

<script>
import { Monitor } from '@lucide/vue'
import { watch, ref } from '@common/utils/vueTools'
import { sync } from '@renderer/store'
import { getSyncServerDevices, removeSyncServerDevice } from '@renderer/utils/ipc'
import { dateFormat } from '@common/utils/common'

export default {
  components: { Monitor },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props) {
    const historyDeviceList = ref([])

    const getList = () => {
      void getSyncServerDevices().then((list) => {
        historyDeviceList.value = list.map(d => {
          return {
            id: d.clientId,
            name: d.deviceName,
            lastConnectDate: d.lastConnectDate ? dateFormat(d.lastConnectDate) : '-',
            isMobile: d.isMobile,
          }
        })
      })
    }

    watch(() => sync.server.status.devices.length, () => {
      if (!props.modelValue) return
      getList()
    })
    watch(() => props.modelValue, (val) => {
      if (!val) return
      getList()
    })

    const handleRemove = (index) => {
      void removeSyncServerDevice(historyDeviceList.value[index].id).then(getList)
    }

    return {
      historyDeviceList,
      handleRemove,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(440px, 520px);
  min-height: 220px;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
  }
}

.content {
  .modal-body();
  min-height: 110px;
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
  transition: background-color .16s ease;

  &:hover {
    background: color-mix(in srgb, var(--color-font) 7%, transparent);
  }
}

.listLeft {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-flow: column nowrap;
  gap: 4px;
}

.name {
  color: var(--color-font);
  font-size: 13.5px;
  font-weight: 600;
  word-break: break-all;
  line-height: 1.3;
}

.desc {
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
  font-size: 12px;
  word-break: break-all;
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

.tips {
  font-size: 12px;
  line-height: 1.5;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
}
</style>
