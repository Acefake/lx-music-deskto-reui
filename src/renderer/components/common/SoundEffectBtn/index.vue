<template>
  <button :class="$style.btn" :aria-label="$t('player__sound_effect')" @click="visible = true">
    <SlidersHorizontal :size="20" />
  </button>
  <material-modal :show="visible" :bg-close="true" :teleport="teleport" max-width="760px" min-width="580px" @close="visible = false">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('player__sound_effect') }}</h2>
      </header>
      <div :class="$style.content">
        <div :class="['scroll', $style.column]">
          <AudioConvolution />
          <PitchShifter />
          <AudioPanner />
        </div>
        <div :class="['scroll', $style.column]">
          <BiquadFilter />
        </div>
      </div>
      <div v-if="showTip" :class="$style.tipWrap">
        <p :class="$style.tip">{{ $t('player__sound_effect_features_tip') }}</p>
      </div>
    </main>
  </material-modal>
</template>

<script setup>
import { SlidersHorizontal } from '@lucide/vue'
import { ref, watch } from '@common/utils/vueTools'
import BiquadFilter from './BiquadFilter.vue'
import AudioPanner from './AudioPanner.vue'
import AudioConvolution from './AudioConvolution.vue'
import PitchShifter from './PitchShifter.vue'
import { appSetting } from '@renderer/store/setting'

defineProps({
  teleport: {
    type: String,
    default: '#root',
  },
})

const visible = ref(false)

const showTip = ref(false)

watch(visible, (visible) => {
  if (visible) showTip.value = appSetting['player.mediaDeviceId'] != 'default'
})
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.btn {
  position: relative;
  justify-content: center;
  align-items: center;
  transition: color @transition-normal;
  cursor: pointer;
  background-color: transparent;
  border: none;
  width: 24px;
  display: flex;
  flex-flow: column nowrap;
  padding: 0;

  svg {
    transition: opacity @transition-fast;
    opacity: .6;
    stroke-width: 1.8;
  }
  &:hover {
    svg {
      opacity: .9;
    }
  }
  &:active {
    svg {
      opacity: 1;
    }
  }
}

.main {
  .modal-main(580px, 760px);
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
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  min-height: 0;
  overflow: hidden;

  :global {
    .player__sound_effect_title {
      font-size: 13.5px;
      font-weight: 600;
      padding-bottom: 10px;
      color: var(--color-font);
    }
  }
}

.column {
  .modal-card();
  display: flex;
  gap: 16px;
  flex-flow: column nowrap;
  overflow-y: auto;
  min-height: 0;
}

.tipWrap {
  .modal-footer();
  padding-top: 12px;
}

.tip {
  margin: 0;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(245, 158, 11, .13);
  color: #f59e0b;
  font-size: 12px;
  line-height: 1.45;
}
</style>
