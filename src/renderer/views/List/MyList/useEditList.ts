import { ref, nextTick } from '@common/utils/vueTools'
import { userLists } from '@renderer/store/list/state'
import { updateUserList, createUserList } from '@renderer/store/list/action'
import { dialog } from '@renderer/plugins/Dialog'

export default () => {
  const editingId = ref<string | null>(null)
  const draft = ref('')
  const editor = ref<HTMLInputElement | null>(null)
  let saving = false

  const edit = (index?: number) => {
    if (saving) return
    const list = index == null ? null : userLists[index]
    editingId.value = list?.id ?? ''
    draft.value = list?.name ?? ''
    void nextTick(() => {
      editor.value?.focus()
      editor.value?.select()
    })
  }

  const save = async() => {
    const id = editingId.value
    const name = draft.value.trim()
    editingId.value = null
    if (id == null || !name) return
    saving = true
    try {
      if (id) {
        const list = userLists.find(item => item.id == id)
        if (list && list.name != name) await updateUserList([{ ...list, name }])
        return
      }
      if (userLists.some(item => item.name == name) && !(await dialog.confirm(window.i18n.t('list_duplicate_tip')))) return
      await createUserList({ name })
    } finally {
      saving = false
    }
  }

  return { editingId, draft, editor, edit, save }
}
