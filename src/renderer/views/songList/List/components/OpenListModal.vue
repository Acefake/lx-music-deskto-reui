<template>
  <material-modal :show="props.modelValue" teleport="#view" max-width="560px" min-width="440px" @close="emit('update:model-value', $event)" @after-enter="$refs.input.focus()">
    <main class="scroll" :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('songlist__import_input_title') }}</h2>
      </header>
      <div :class="$style.body">
        <div :class="$style.inputContent">
          <base-selection v-model="source" :class="$style.select" :list="props.sourceList" item-key="id" item-name="name" />
          <base-input
            ref="input"
            v-model.trim="text"
            :class="$style.input"
            :placeholder="$t('songlist__import_input_tip')"
            @submit="handleSubmit"
          />
        </div>
        <div :class="$style.tipsCard">
          <ul>
            <li>{{ $t('songlist__import_input_tip_1') }}</li>
            <li>{{ $t('songlist__import_input_tip_2') }}</li>
            <li>{{ $t('songlist__import_input_tip_3') }}</li>
            <li>
              {{ $t('songlist__import_input_tip_4') }}
              <button
                type="button"
                :class="$style.link"
                aria-label="https://lyswhut.github.io/lx-music-doc/desktop/faq/cannot-open-songlist"
                @click="openUrl('https://lyswhut.github.io/lx-music-doc/desktop/faq/cannot-open-songlist')"
              >
                <span>FAQ</span>
                <ExternalLink :size="11" />
              </button>
            </li>
          </ul>
        </div>
      </div>
      <footer :class="$style.footer">
        <div :class="$style.btns">
          <button type="button" :class="$style.btnSecondary" @click="emit('update:model-value', false)">{{ $t('btn_cancel') }}</button>
          <button type="button" :class="$style.btnPrimary" @click="handleSubmit">{{ $t('songlist__import_input_btn_confirm') }}</button>
        </div>
      </footer>
    </main>
  </material-modal>
</template>

<script setup>
import { ExternalLink } from '@lucide/vue'
import { openSongListInputInfo } from '@renderer/store/songList/state'
import { setOpenSongListInputInfo } from '@renderer/store/songList/action'
import { ref, watch } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import { openUrl } from '@common/utils/electron'

const props = defineProps({
  modelValue: Boolean,
  sourceList: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update:model-value'])

const router = useRouter()
const text = ref('')
const source = ref('')

watch(() => props.modelValue, (visible) => {
  if (!visible) return
  source.value = props.sourceList.find(item => item.id == openSongListInputInfo.source)?.id ?? props.sourceList[0]?.id
})

const handleSubmit = () => {
  if (!text.value.length) return
  setOpenSongListInputInfo(text.value, source.value)
  void router.push({
    path: '/songList/detail',
    query: {
      source: source.value,
      id: text.value,
      refresh: 'true',
    },
  })
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(440px, 560px);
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
  display: flex;
  flex-flow: column nowrap;
  gap: 14px;
}

.inputContent {
  display: flex;
  flex-flow: row nowrap;
  gap: 0;
}

.select {
  width: auto;
  :global {
    .label-content {
      height: 100%;
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
    }

    .selection-list {
      li {
        text-align: center;
        line-height: 32px;
        font-size: 13px;
        &:hover {
          background-color: var(--color-button-background-hover);
        }
        &:active {
          background-color: var(--color-button-background-active);
        }
      }
    }
  }
}

.input {
  flex: auto;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  padding: 10px 12px;
  color: var(--color-font);
}

.tipsCard {
  .modal-card();
  font-size: 12.5px;
  color: color-mix(in srgb, var(--color-font) 70%, transparent);
  line-height: 1.65;

  ul {
    margin: 0;
    list-style: decimal;
    padding-left: 18px;
  }

  li + li {
    margin-top: 3px;
  }
}

.link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 3px;
  border: none;
  background: transparent;
  color: var(--moss-action, var(--color-primary));
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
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
  min-width: 88px;
}
</style>
