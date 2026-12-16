<template>
  <material-modal :show="modelValue" :bg-close="true" teleport="#view" max-width="540px" min-width="400px" @close="$emit('update:modelValue', false)">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ $t('theme_selector_modal__title') }}</h2>
      </header>
      <div class="scroll" :class="$style.content">
        <section :class="$style.card">
          <h3 :class="$style.sectionTitle">{{ $t('theme_selector_modal__light_title') }}</h3>
          <ul :class="$style.theme">
            <li
              v-for="theme in themeInfo.themeLights" :key="theme.id"
              :style="theme.styles" :aria-label="theme.name"
              :class="[{ [$style.active]: appSetting['theme.lightId'] == theme.id }]" @click="setLightId(theme.id)"
            >
              <span :class="$style.bg" />
              <label>{{ theme.name }}</label>
            </li>
          </ul>
        </section>
        <section :class="$style.card">
          <h3 :class="$style.sectionTitle">{{ $t('theme_selector_modal__dark_title') }}</h3>
          <ul :class="$style.theme">
            <li
              v-for="theme in themeInfo.themeDarks" :key="theme.id"
              :style="theme.styles" :aria-label="theme.name"
              :class="[{ [$style.active]: appSetting['theme.darkId'] == theme.id }]" @click="setDarkId(theme.id)"
            >
              <span :class="$style.bg" />
              <label>{{ theme.name }}</label>
            </li>
          </ul>
        </section>
      </div>
      <footer :class="$style.footer">
        <p :class="$style.note">{{ $t('theme_selector_modal__title_tip') }}</p>
      </footer>
    </main>
  </material-modal>
</template>

<script>
import { markRaw, reactive, watch } from '@common/utils/vueTools'
import { appSetting, updateSetting } from '@renderer/store/setting'
import { applyTheme, getThemes, buildBgUrl } from '@renderer/store/utils'

export default {
  name: 'ThemeSelectorModal',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props) {
    const themeInfo = reactive({
      themeLights: [],
      themeDarks: [],
    })
    let dataPath = ''

    watch(() => props.modelValue, (val) => {
      if (!val) return
      getThemes((info) => {
        const themes = [...info.themes, ...info.userThemes]
        const lights = []
        const darks = themes.filter(t => {
          if (t.isDark) return true
          lights.push(t)
          return false
        })
        dataPath = info.dataPath
        themeInfo.themeLights = lights.map(t => {
          return {
            id: t.id,
            // @ts-expect-error
            name: t.isCustom ? t.name : window.i18n.t('theme_' + t.id),
            styles: {
              '--color-primary-theme': t.config.themeColors['--color-theme'],
              '--background-image-theme': t.isCustom
                ? t.config.extInfo['--background-image'] == 'none'
                  ? 'none'
                  : buildBgUrl(t.config.extInfo['--background-image'], info.dataPath)
                : t.config.extInfo['--background-image'],
            },
          }
        })
        themeInfo.themeDarks = markRaw(darks.map(t => {
          return {
            id: t.id,
            // @ts-expect-error
            name: t.isCustom ? t.name : window.i18n.t('theme_' + t.id),
            styles: {
              '--color-primary-theme': t.config.themeColors['--color-theme'],
              '--background-image-theme': t.isCustom
                ? t.config.extInfo['--background-image'] == 'none'
                  ? 'none'
                  : buildBgUrl(t.config.extInfo['--background-image'], info.dataPath)
                : t.config.extInfo['--background-image'],
            },
          }
        }))
      })
    })

    const setLightId = (id) => {
      if (appSetting['theme.lightId'] == id) return
      updateSetting({ 'theme.lightId': id })
      if (appSetting['theme.id'] == 'auto') applyTheme('auto', id, appSetting['theme.darkId'], dataPath)
    }
    const setDarkId = (id) => {
      if (appSetting['theme.darkId'] == id) return
      updateSetting({ 'theme.darkId': id })
      if (appSetting['theme.id'] == 'auto') applyTheme('auto', appSetting['theme.lightId'], id, dataPath)
    }
    return {
      appSetting,
      themeInfo,
      setLightId,
      setDarkId,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(400px, 540px);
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
  gap: 12px;
}

.card {
  .modal-card();
}

.sectionTitle {
  .modal-section-label();
  margin-bottom: 12px;
}

.theme {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
  gap: 12px 8px;

  li {
    display: flex;
    flex-flow: column nowrap;
    align-items: center;
    cursor: pointer;
    padding: 6px 4px;
    border-radius: 10px;
    transition: background-color .16s ease, color .16s ease;

    &:hover {
      background: color-mix(in srgb, var(--color-font) 6%, transparent);
    }

    &.active {
      color: var(--moss-action, var(--color-primary));

      .bg {
        border-color: var(--moss-action, var(--color-primary));
        transform: scale(1.04);
      }

      label {
        font-weight: 600;
      }
    }

    .bg {
      display: block;
      width: 38px;
      height: 38px;
      margin-bottom: 6px;
      border: 2px solid transparent;
      padding: 2px;
      transition: border-color .2s ease, transform .16s ease;
      border-radius: 12px;

      &:after {
        display: block;
        content: ' ';
        width: 100%;
        height: 100%;
        border-radius: 8px;
        background-position: center;
        background-size: cover;
        background-repeat: no-repeat;
        background-color: var(--color-primary-theme);
        background-image: var(--background-image-theme);
        box-shadow: inset 0 0 0 1Px rgba(128, 128, 128, .22);
      }
    }

    label {
      width: 100%;
      text-align: center;
      font-size: 12.5px;
      cursor: pointer;
      .mixin-ellipsis-1();
    }
  }
}

.footer {
  .modal-footer();
}

.note {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: color-mix(in srgb, var(--color-font) 58%, transparent);
}
</style>
