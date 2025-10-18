<script setup lang="ts">
import { computed } from 'vue'
import type { Note, Folder } from '@/types'
import TagFilter from './TagFilter.vue'

import PlusIcon from "@bitrix24/b24icons-vue/actions/Plus30Icon"
import EditPencilIcon from "@bitrix24/b24icons-vue/actions/Pencil40Icon"
import TrashBinIcon from "@bitrix24/b24icons-vue/outline/TrashcanIcon"
import Search1Icon from "@bitrix24/b24icons-vue/button/SearchIcon"
import ChevronLeftIcon from "@bitrix24/b24icons-vue/outline/ChevronLeftLIcon"
import ChevronRightIcon from "@bitrix24/b24icons-vue/outline/ChevronRightLIcon"
import PinIcon from "@bitrix24/b24icons-vue/outline/PinIcon"

interface Props {
  notes: Note[]
  selectedNote: Note | null
  selectedFolder: Folder | null
  searchQuery: string
  selectedTags: string[]
  allTags: string[]
  notesCollapsed: boolean
  isBX24Ready: boolean
  isLoading: boolean
}

interface Emits {
  (e: 'update:searchQuery', value: string): void
  (e: 'update:selectedTags', value: string[]): void
  (e: 'update:notesCollapsed', value: boolean): void
  (e: 'select-note', note: Note): void
  (e: 'create-note'): void
  (e: 'edit-note', note: Note): void
  (e: 'delete-note', note: Note): void
  (e: 'toggle-pin', note: Note): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const filteredNotes = computed(() => {
  let filtered = props.notes
  
  if (props.selectedFolder) {
    filtered = filtered.filter(note => note.folder_id === props.selectedFolder!.id)
  } else {
    filtered = filtered.filter(note => note.folder_id === 0)
  }
  
  if (props.searchQuery) {
    filtered = filtered.filter(note => 
      note.title.toLowerCase().includes(props.searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(props.searchQuery.toLowerCase()) ||
      note.tags.toLowerCase().includes(props.searchQuery.toLowerCase())
    )
  }

  if (props.selectedTags.length > 0) {
    filtered = filtered.filter(note => {
      if (!note.tags) return false
      const noteTags = note.tags.split(',').map((tag: string) => tag.trim())
      return props.selectedTags.some(selectedTag => 
        noteTags.includes(selectedTag)
      )
    })
  }
  
  // Сортируем: сначала закрепленные, потом по дате обновления
  return filtered.sort((a, b) => {
    if (a.is_pinned === 'Y' && b.is_pinned !== 'Y') return -1
    if (a.is_pinned !== 'Y' && b.is_pinned === 'Y') return 1
    return new Date(b.updated_date).getTime() - new Date(a.updated_date).getTime()
  })
})
</script>

<template>
  <div 
    class="border-r border-gray-200 flex flex-col transition-all duration-300"
    :class="notesCollapsed ? 'w-12' : 'w-1/3'"
  >
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between mb-4" :class="{ 'justify-center': notesCollapsed }">
        <h1 v-if="!notesCollapsed" class="text-xl font-semibold">
          {{ selectedFolder ? selectedFolder.name : 'Все заметки' }}
        </h1>
        <div class="flex items-center gap-2">
          <B24Button
            v-if="!notesCollapsed"
            :icon="PlusIcon"
            color="air-primary-copilot"
            @click="$emit('create-note')"
            size="sm"
          />
          <B24Button
            :icon="notesCollapsed ? ChevronRightIcon : ChevronLeftIcon"
            color="air-secondary-accent"
            @click="$emit('update:notesCollapsed', !notesCollapsed)"
            size="sm"
          />
        </div>
      </div>
      
      <B24Input
        v-if="!notesCollapsed"
        :model-value="searchQuery"
        @update:model-value="$emit('update:searchQuery', $event)"
        placeholder="Поиск заметок..."
        :icon="Search1Icon"
      />
    </div>

    <TagFilter
      v-if="!notesCollapsed"
      :all-tags="allTags"
      :selected-tags="selectedTags"
      @update:selected-tags="$emit('update:selectedTags', $event)"
    />

    <div v-if="!notesCollapsed" class="flex-1 overflow-y-auto">
      <div v-if="!isBX24Ready" class="p-4 text-center">
        Инициализация...
      </div>
      <div v-else-if="isLoading" class="p-4 text-center">
        Загрузка...
      </div>
      <div v-else-if="filteredNotes.length === 0" class="p-4 text-center text-gray-500">
        {{ searchQuery ? 'Заметки не найдены' : 'Нет заметок' }}
      </div>
      <div v-else>
        <div
          v-for="note in filteredNotes"
          :key="note.id"
          class="p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50"
          :class="{ 
            'bg-blue-50': selectedNote?.id === note.id,
            'bg-yellow-50 border-l-4 border-l-yellow-400': note.is_pinned === 'Y' && selectedNote?.id !== note.id,
            'bg-yellow-100 border-l-4 border-l-yellow-500': note.is_pinned === 'Y' && selectedNote?.id === note.id
          }"
          @click="$emit('select-note', note)"
        >
          <div class="flex items-start gap-2">
            <h3 class="font-medium truncate flex-1">{{ note.title }}</h3>
            <B24Button
              v-if="note.is_pinned === 'Y'"
              :icon="PinIcon"
              size="xs"
              color="air-primary-copilot"
              @click.stop="$emit('toggle-pin', note)"
              class="flex-shrink-0"
            />
          </div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-xs text-gray-400">
              {{ new Date(note.updated_date).toLocaleDateString() }}
            </span>
            <div class="flex gap-1">
              <B24Button
                :icon="PinIcon"
                size="xs"
                :color="note.is_pinned === 'Y' ? 'air-primary-copilot' : 'air-secondary-accent'"
                @click.stop="$emit('toggle-pin', note)"
              />
              <B24Button
                :icon="EditPencilIcon"
                size="xs"
                color="air-secondary-accent"
                @click.stop="$emit('edit-note', note)"
              />
              <B24Button
                :icon="TrashBinIcon"
                size="xs"
                color="air-secondary-alert"
                @click.stop="$emit('delete-note', note)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="flex-1 flex flex-col items-center py-4">
      <B24Button
        :icon="PlusIcon"
        color="air-primary-copilot"
        @click="$emit('create-note')"
        size="sm"
        class="mb-4"
      />
      <div class="flex flex-col gap-2 w-full px-2">
        <div
          v-for="note in filteredNotes.slice(0, 10)"
          :key="note.id"
          class="p-2 cursor-pointer hover:bg-gray-50 rounded"
          :class="{ 
            'bg-blue-50': selectedNote?.id === note.id,
            'bg-yellow-50 border-l-2 border-l-yellow-400': note.is_pinned === 'Y' && selectedNote?.id !== note.id,
            'bg-yellow-100 border-l-2 border-l-yellow-500': note.is_pinned === 'Y' && selectedNote?.id === note.id
          }"
          @click="$emit('select-note', note)"
          :title="note.title"
        >
          <div class="text-xs font-medium truncate flex items-center gap-1">
            <PinIcon v-if="note.is_pinned === 'Y'" class="w-3 h-3 text-yellow-600 flex-shrink-0" />
            {{ note.title }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
