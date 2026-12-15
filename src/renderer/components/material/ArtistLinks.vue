<template>
  <span class="select">
    <template v-for="(name, index) in artistNames(singer)" :key="name">
      <span v-if="index">、</span>
      <router-link :class="$style.link" :to="{ name: 'Artist', query: { name, source } }" @click.stop="$emit('open')" @dblclick.stop>{{ name }}</router-link>
    </template>
  </span>
</template>

<script setup>
import { artistNames } from '@renderer/utils/artist'
defineProps({
  singer: { type: String, default: '' },
  source: { type: String, default: undefined },
})
defineEmits(['open'])
</script>

<style module>
.link {
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}
.link:hover, .link:focus-visible {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
