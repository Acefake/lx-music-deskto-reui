<template>
  <base-tab :model-value="sortId" :list="list" item-label="name" @change="handleToggle" />
</template>

<script setup>
import { computed } from '@common/utils/vueTools'
import { getSortNames } from '@renderer/store/songList/action'
import { useRouter, useRoute } from '@common/utils/vueRouter'
import { useI18n } from '@renderer/plugins/i18n'

const props = defineProps({ tagId: { type: String, required: true }, sortId: { type: String, required: true } })
const router = useRouter()
const route = useRoute()
const t = useI18n()
const list = computed(() => [
  { id: 'all', name: t('songlist__mixed') },
  ...getSortNames(props.tagId).map(name => ({ id: name, name })),
])
const handleToggle = id => {
  void router.replace({
    path: route.path,
    query: { source: 'all', tagId: props.tagId, sortId: id },
  })
}
</script>
