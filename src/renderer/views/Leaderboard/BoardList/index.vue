<template>
  <ul ref="dom_lists_list" class="scroll player-scroll" :class="$style.listsContent">
    <li
      v-for="(item, index) in list"
      :key="item.id" :class="[$style.listsItem, { [$style.active]: item.id == boardId }, { [$style.clicked]: rightClickItemIndex == index }]"
      :aria-label="item.name" :aria-selected="item.id == boardId" @click="handleToggleList(item.id)" @contextmenu="handleRigthClick($event, index)"
    >
      <span :class="$style.listsLabel">
        <component :is="getBoardIcon(item.name)" :class="$style.icon" :size="15" :stroke-width="1.9" aria-hidden="true" />
        <span :class="$style.name">{{ item.name }}</span>
      </span>
    </li>
  </ul>
  <base-menu
    v-model="isShowMenu"
    :menus="menus"
    :xy="menuLocation"
    item-name="name"
    @menu-click="handleMenuClick"
  />
</template>

<script setup>
import {
  TrendingUp,
  Flame,
  Sparkles,
  Bell,
  MessageCircle,
  Gamepad2,
  Mic2,
  Disc3,
  Headphones,
  Globe,
  Moon,
  Feather,
  Film,
  Coffee,
  Trophy,
} from '@lucide/vue'
import { ref, toRef } from '@common/utils/vueTools'
import useMenu from './useMenu'
import { useRouter, useRoute } from '@common/utils/vueRouter'

const BOARD_ICON_RULES = [
  [/飙升|上升/, TrendingUp],
  [/新歌|首发|原创|新声/, Sparkles],
  [/热歌|流行|抖音|快手|网络|TOP/i, Flame],
  [/铃声|彩铃/, Bell],
  [/热评|评论/, MessageCircle],
  [/ACG|动漫|二次元|游戏/i, Gamepad2],
  [/KTV|点唱|演唱|民谣/i, Mic2],
  [/电音|DJ|舞曲|beatport/i, Disc3],
  [/说唱|嘻哈|rap|摇滚|hip/i, Headphones],
  [/古风|国风|古典|戏腔/, Feather],
  [/影视|电影|剧|OST/i, Film],
  [/熬夜|枕边|睡眠|轻音乐|助眠|晚安/, Moon],
  [/暖心|家务|巴士|通勤|车载|运动|咖啡|学习/, Coffee],
  [/欧美|日本|日语|韩国|韩语|台湾|香港|粤语|港台|KKBOX|Billboard|UK|Oricon|iTunes|全球/i, Globe],
]
const getBoardIcon = (name = '') => {
  for (const [pattern, icon] of BOARD_ICON_RULES) {
    if (pattern.test(name)) return icon
  }
  return Trophy
}

const props = defineProps({
  list: {
    type: Array,
    required: true,
  },
  boardId: {
    type: [String, undefined],
    default: undefined,
  },
})

const emit = defineEmits(['show-menu'])

const router = useRouter()
const route = useRoute()

const list = toRef(props, 'list')
const rightClickItemIndex = ref(-1)

const handleToggleList = (id) => {
  void router.replace({
    path: route.path,
    query: {
      boardId: id,
    },
  })
}

const {
  menus,
  menuLocation,
  isShowMenu,
  showMenu,
  menuClick,
} = useMenu({ emit, list })

const handleRigthClick = (event, index) => {
  rightClickItemIndex.value = index
  showMenu(event, index)
}
const handleMenuClick = (action) => {
  if (rightClickItemIndex.value < 0) return
  let index = rightClickItemIndex.value
  rightClickItemIndex.value = -1
  menuClick(action, index, list.value[index].id.split('__')[0])
}


defineExpose({ hideMenu: handleMenuClick })

</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.listsContent {
  flex: auto;
  min-width: 0;
  overflow-y: scroll;
  // overflow-y: scroll !important;
  // border-right: 1px solid rgba(0, 0, 0, 0.12);
}
.listsItem {
  position: relative;
  transition: .3s ease;
  transition-property: color, background-color;
  background-color: transparent;
  &:hover:not(.active) {
    background-color: var(--color-primary-background-hover);
    cursor: pointer;
    .icon { opacity: .92; }
  }
  .sidebar-item();
  &.active .icon {
    color: var(--moss-action, var(--color-primary));
    opacity: 1;
  }
  &.selected {
    background-color: var(--color-primary-font-active);
  }
  &.clicked {
    background-color: var(--color-primary-background-hover);
  }
  &.editing {
    padding: 0 10px;
    background-color: var(--color-primary-background-hover);
    .listsLabel {
      display: none;
    }
    .listsInput {
      display: block;
    }
  }
}
.listsLabel {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 11px;
  font-size: 13px;
}
.icon {
  flex: none;
  opacity: .64;
  transition: color .2s ease, opacity .2s ease;
}
.name {
  min-width: 0;
  flex: 1;
  .mixin-ellipsis-1();
}


</style>

