<template>
  <teleport to="#root">
    <ul ref="dom_menu" :class="$style.list" :style="menuStyles" role="menu" :aria-hidden="!modelValue">
      <template v-for="(item, index) in visibleMenus" :key="item.action">
        <li v-if="item.divider && index > 0" :class="$style.divider" role="separator" />
        <li
          :class="[$style.listItem, { [$style.danger]: isDanger(item) }]"
          role="menuitem"
          tabindex="0"
          :aria-label="item[itemName]"
          ignore-tip
          :disabled="item.disabled ? true : null"
          @click="menuClick(item)"
        >
          <component
            :is="getIcon(item)"
            v-if="getIcon(item)"
            :size="15"
            :stroke-width="1.85"
            :class="$style.icon"
            aria-hidden="true"
          />
          <span :class="$style.label">{{ item[itemName] }}</span>
        </li>
      </template>
    </ul>
  </teleport>
</template>

<script>
import {
  Play,
  Pause,
  Download,
  ListEnd,
  FolderPlus,
  FolderInput,
  FolderOpen,
  ArrowUpDown,
  ArrowLeftRight,
  Copy,
  CopyPlus,
  ExternalLink,
  Search,
  ThumbsDown,
  Trash2,
  Heart,
  Pencil,
  FileMusic,
  RefreshCw,
  Import,
  Share,
} from '@lucide/vue'
import { computed } from '@common/utils/vueTools'
import useMenuLocation from '@renderer/utils/compositions/useMenuLocation'

import { appSetting } from '@renderer/store/setting'

const ACTION_ICONS = {
  play: Play,
  start: Play,
  pause: Pause,
  download: Download,
  playLater: ListEnd,
  addTo: FolderPlus,
  moveTo: FolderInput,
  sort: ArrowUpDown,
  toggleSource: ArrowLeftRight,
  copyName: Copy,
  sourceDetail: ExternalLink,
  search: Search,
  dislike: ThumbsDown,
  remove: Trash2,
  file: FolderOpen,
  collect: Heart,
  rename: Pencil,
  duplicate: CopyPlus,
  local_file: FileMusic,
  sync: RefreshCw,
  import: Import,
  export: Share,
}

export default {
  name: 'MenuToolBar',
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    xy: {
      type: Object,
      required: true,
    },
    menus: {
      type: Array,
      default() {
        return []
      },
    },
    itemName: {
      type: String,
      default: 'name',
    },
  },
  emits: ['update:modelValue', 'menu-click'],
  setup(props, { emit }) {
    const visible = computed(() => props.modelValue)
    const location = computed(() => props.xy)
    const visibleMenus = computed(() => props.menus.filter(item =>
      !item.hide && (item.action == 'download' ? appSetting['download.enable'] : true),
    ))

    const onHide = () => {
      emit('update:modelValue', false)
      menuClick(null)
    }

    const { dom_menu, menuStyles } = useMenuLocation({
      visible,
      location,
      onHide,
    })

    const menuClick = (item) => {
      if (item?.disabled) return
      emit('menu-click', item)
    }

    const getIcon = (item) => item.icon ?? ACTION_ICONS[item.action] ?? null
    const isDanger = (item) => item.danger ?? item.action == 'remove'

    return {
      dom_menu,
      menuStyles,
      menuClick,
      visibleMenus,
      getIcon,
      isDanger,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.list {
  font-size: 13px;
  position: absolute;
  min-width: 156px;
  padding: 5px;
  opacity: 0;
  transform: scale(0);
  transform-origin: 0 0 0;
  transition: .16s cubic-bezier(.2, .9, .3, 1);
  transition-property: transform, opacity;
  border-radius: 14px;
  color: var(--color-font);
  background: var(--panel-glass, var(--color-content-background));
  background: color-mix(in srgb, var(--panel-glass, var(--color-content-background)) 84%, transparent);
  backdrop-filter: blur(28px) saturate(165%);
  box-shadow:
    inset 0 0 0 1Px var(--divider-color, rgba(128, 128, 128, .14)),
    inset 0 1Px 0 rgba(255, 255, 255, .14),
    0 12px 32px rgba(0, 0, 0, .16),
    0 2px 8px rgba(0, 0, 0, .06);
  z-index: 10;
  overflow: hidden;
  user-select: none;
  box-sizing: border-box;
}

.divider {
  height: 1Px;
  margin: 4px 8px;
  background-color: var(--divider-color, rgba(128, 128, 128, .15));
  pointer-events: none;
}

.listItem {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  text-align: left;
  outline: none;
  transition: background-color .14s ease, color .14s ease, opacity .14s ease;
  box-sizing: border-box;

  &:hover {
    background-color: color-mix(in srgb, var(--color-font) 7%, transparent);

    .icon {
      opacity: 1;
    }
  }
  &:active {
    background-color: color-mix(in srgb, var(--color-font) 12%, transparent);
  }

  &.danger {
    color: #e5484d;

    .icon {
      opacity: .9;
    }

    &:hover {
      background-color: rgba(229, 72, 77, .11);
    }
    &:active {
      background-color: rgba(229, 72, 77, .17);
    }
  }

  &[disabled] {
    cursor: default;
    opacity: .38;
    &:hover {
      background: none !important;
      .icon {
        opacity: .75;
      }
    }
  }
}

.icon {
  flex: none;
  opacity: .75;
  transition: opacity .14s ease;
}

.label {
  flex: 1;
  min-width: 0;
  line-height: 1.2;
  .mixin-ellipsis-1();
}

</style>
