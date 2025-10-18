<script setup lang="ts">
import { computed } from 'vue'
import type { Folder } from '@/types'

import PlusIcon from "@bitrix24/b24icons-vue/actions/Plus30Icon"
import EditPencilIcon from "@bitrix24/b24icons-vue/actions/Pencil40Icon"
import TrashBinIcon from "@bitrix24/b24icons-vue/outline/TrashcanIcon"
import Search1Icon from "@bitrix24/b24icons-vue/button/SearchIcon"
import FolderIcon from "@bitrix24/b24icons-vue/outline/FolderIcon"
import FolderOpenIcon from "@bitrix24/b24icons-vue/main/FolderEmptyIcon"
import ChevronLeftIcon from "@bitrix24/b24icons-vue/outline/ChevronLeftLIcon"
import ChevronRightIcon from "@bitrix24/b24icons-vue/outline/ChevronRightLIcon"

interface Props {
  folders: Folder[]
  selectedFolder: Folder | null
  folderSearchQuery: string
  foldersCollapsed: boolean
}

interface Emits {
  (e: 'update:folderSearchQuery', value: string): void
  (e: 'update:foldersCollapsed', value: boolean): void
  (e: 'select-folder', folder: Folder | null): void
  (e: 'create-folder'): void
  (e: 'edit-folder', folder: Folder): void
  (e: 'delete-folder', folder: Folder): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const filteredFolders = computed(() => {
  if (!props.folderSearchQuery) return props.folders
  return props.folders.filter(folder => 
    folder.name.toLowerCase().includes(props.folderSearchQuery.toLowerCase())
  )
})
</script>

<template>
  <div 
    class="border-r border-gray-200 flex flex-col transition-all duration-300"
    :class="foldersCollapsed ? 'w-12' : 'w-1/4'"
  >
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between mb-4" :class="{ 'justify-center': foldersCollapsed }">
        <h1 v-if="!foldersCollapsed" class="text-lg font-semibold">Папки</h1>
        <div class="flex items-center gap-2">
          <B24Button
            v-if="!foldersCollapsed"
            :icon="PlusIcon"
            color="air-primary-copilot"
            @click="$emit('create-folder')"
            size="sm"
          />
          <B24Button
            :icon="foldersCollapsed ? ChevronRightIcon : ChevronLeftIcon"
            color="air-secondary-accent"
            @click="$emit('update:foldersCollapsed', !foldersCollapsed)"
            size="sm"
          />
        </div>
      </div>
      
      <B24Input
        v-if="!foldersCollapsed"
        :model-value="folderSearchQuery"
        @update:model-value="$emit('update:folderSearchQuery', $event)"
        placeholder="Поиск папок..."
        :icon="Search1Icon"
      />
    </div>
    
    <div v-if="!foldersCollapsed" class="flex-1 overflow-y-auto">
      <div
        class="p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
        :class="{ 'bg-blue-50': !selectedFolder }"
        @click="$emit('select-folder', null)"
      >
        <div class="flex items-center">
          <FolderIcon class="w-5 h-5 mr-2 text-gray-500" />
          <span class="text-sm">Все заметки</span>
        </div>
      </div>
      
      <div
        v-for="folder in filteredFolders"
        :key="folder.id"
        class="p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 group"
        :class="{ 'bg-blue-50': selectedFolder?.id === folder.id }"
        @click="$emit('select-folder', folder)"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <FolderOpenIcon class="w-5 h-5 mr-2 text-gray-500" />
            <span class="text-sm">{{ folder.name }}</span>
          </div>
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <B24Button
              :icon="EditPencilIcon"
              size="xs"
              color="air-secondary-accent"
              @click.stop="$emit('edit-folder', folder)"
            />
            <B24Button
              :icon="TrashBinIcon"
              size="xs"
              color="air-secondary-alert"
              @click.stop="$emit('delete-folder', folder)"
            />
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="flex-1 flex flex-col items-center py-4">
      <B24Button
        :icon="PlusIcon"
        color="air-primary-copilot"
        @click="$emit('create-folder')"
        size="sm"
        class="mb-4"
      />
      <div class="flex flex-col gap-2">
        <div
          class="p-2 cursor-pointer hover:bg-gray-50 rounded"
          :class="{ 'bg-blue-50': !selectedFolder }"
          @click="$emit('select-folder', null)"
          title="Все заметки"
        >
          <FolderIcon class="w-5 h-5 text-gray-500" />
        </div>
        <div
          v-for="folder in filteredFolders"
          :key="folder.id"
          class="p-2 cursor-pointer hover:bg-gray-50 rounded"
          :class="{ 'bg-blue-50': selectedFolder?.id === folder.id }"
          @click="$emit('select-folder', folder)"
          :title="folder.name"
        >
          <FolderOpenIcon class="w-5 h-5 text-gray-500" />
        </div>
      </div>
    </div>
  </div>
</template>
