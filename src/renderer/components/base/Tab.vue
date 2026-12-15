<template>
  <ul :class="[$style.list, $style[align]]" role="tablist">
    <li
      v-for="item in list"
      :key="item[itemKey]" :class="[$style.listItem, {[$style.active]: modelValue == item[itemKey]}]" tabindex="-1" role="tab"
      :aria-label="item[itemLabel]" ignore-tip :aria-selected="modelValue == item[itemKey]" @click="handleToggle(item[itemKey])"
    >
      <span :class="$style.label">{{ item[itemLabel] }}</span>
    </li>
  </ul>
</template>

<script>

export default {
  props: {
    list: {
      type: Array,
      default() {
        return []
      },
    },
    align: {
      type: String,
      default: 'left',
    },
    itemKey: {
      type: String,
      default: 'id',
    },
    itemLabel: {
      type: String,
      default: 'label',
    },
    modelValue: {
      type: [String, Number],
      default: '',
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const handleToggle = id => {
      if (id == props.modelValue) return
      emit('update:modelValue', id)
      emit('change', id)
    }

    return {
      handleToggle,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.list {
  display: inline-flex;
  flex-flow: row nowrap;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
  font-size: 12.5px;
  gap: 3px;
  padding: 3px;
  border-radius: @radius-pill;
  background: var(--glass-surface, var(--color-primary-alpha-900));
  background: color-mix(in srgb, var(--panel-glass, var(--color-content-background)) 58%, transparent);
  backdrop-filter: blur(22px) saturate(165%);
  box-shadow:
    inset 0 0 0 1Px var(--divider-color, rgba(128, 128, 128, .15)),
    inset 0 1Px 0 rgba(255, 255, 255, .14),
    0 4px 16px rgba(0, 0, 0, .06);

  &::-webkit-scrollbar {
    display: none;
  }

  &.left {
    justify-content: flex-start;
  }
  &.center {
    margin-left: auto;
    margin-right: auto;
    justify-content: center;
  }
  &.right {
    margin-left: auto;
    justify-content: flex-end;
  }
}

.listItem {
  display: block;
  flex: none;
  border-radius: @radius-pill;
  color: var(--color-font);
  opacity: .72;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color .18s ease, color .18s ease, opacity .18s ease, box-shadow .18s ease;

  &:hover:not(.active) {
    opacity: 1;
    background: color-mix(in srgb, var(--color-font) 7%, transparent);
  }

  &.active {
    opacity: 1;
    color: var(--moss-action, var(--color-primary));
    font-weight: 600;
    cursor: default;
    background: var(--rail-selected, var(--color-primary-alpha-800));
    background: color-mix(in srgb, var(--panel-glass, var(--color-content-background)) 88%, var(--color-font) 8%);
    box-shadow:
      inset 0 1Px 0 rgba(255, 255, 255, .24),
      inset 0 0 0 1Px var(--divider-color, rgba(128, 128, 128, .14)),
      0 2px 8px rgba(0, 0, 0, .1);
  }
}

.label {
  display: block;
  position: relative;
  padding: 5px 13px;
  line-height: 1.3;
}
</style>
