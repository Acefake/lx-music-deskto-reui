import { onMounted, watch, useCssModule, type Ref } from '@common/utils/vueTools'
import { updateUserListPosition } from '@renderer/store/list/action'
import { userLists } from '@renderer/store/list/state'
import useDrag from '@renderer/utils/compositions/useDrag'

export default (list: Ref<HTMLElement | null>, enabled: Ref<boolean>, onDragStart?: () => void) => {
  const { setDisabled } = useDrag({
    dom_list: list,
    filter: null,
    dragingItemClassName: useCssModule().ghost,
    onStart() {
      onDragStart?.()
    },
    onUpdate(position: number, oldIndex: number) {
      const item = userLists[oldIndex]
      if (item) void updateUserListPosition({ ids: [item.id], position })
    },
  })
  onMounted(() => { setDisabled(!enabled.value) })
  watch(enabled, value => { setDisabled(!value) })
}
