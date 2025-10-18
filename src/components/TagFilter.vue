<script setup lang="ts">
import { computed } from 'vue'
import TagIcon from "@bitrix24/b24icons-vue/outline/TagIcon"

interface Props {
  allTags: string[]
  selectedTags: string[]
}

interface Emits {
  (e: 'update:selectedTags', value: string[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const toggleTag = (tag: string) => {
  const newSelectedTags = props.selectedTags.includes(tag)
    ? props.selectedTags.filter(t => t !== tag)
    : [...props.selectedTags, tag]
  
  emit('update:selectedTags', newSelectedTags)
}

const clearAllTags = () => {
  emit('update:selectedTags', [])
}
</script>

<template>
  <div class="border-b border-gray-200 p-4">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2">
        <TagIcon class="w-4 h-4 text-gray-500" />
        <span class="text-sm font-medium text-gray-700">Теги</span>
      </div>
      <B24Button
        v-if="selectedTags.length > 0"
        @click="clearAllTags"
        size="xs"
        color="air-secondary-accent"
      >
        Очистить
      </B24Button>
    </div>
    
    <div v-if="allTags.length === 0" class="text-xs text-gray-400">
      Нет тегов
    </div>
    
    <div v-else class="flex flex-wrap gap-2">
      <B24Button
        v-for="tag in allTags"
        :key="tag"
        @click="toggleTag(tag)"
        :color="selectedTags.includes(tag) ? 'air-primary-copilot' : 'air-secondary-accent'"
        size="xs"
        class="text-xs"
      >
        {{ tag }}
      </B24Button>
    </div>
  </div>
</template>
