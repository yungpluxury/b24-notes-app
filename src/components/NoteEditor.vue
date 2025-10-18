<script setup lang="ts">
import RichTextEditor from './RichTextEditor.vue'
import type { Note, NewNote, Folder } from '@/types'

import PlusIcon from "@bitrix24/b24icons-vue/actions/Plus30Icon"
import EditPencilIcon from "@bitrix24/b24icons-vue/actions/Pencil40Icon"

interface Props {
  selectedNote: Note | null
  isEditing: boolean
  newNote: NewNote
  folders: Folder[]
  uploadImage: (file: File) => Promise<string | null>
}

interface Emits {
  (e: 'create-note'): void
  (e: 'edit-note', note: Note): void
  (e: 'save-note'): void
  (e: 'reset-form'): void
  (e: 'update:newNote', value: NewNote): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <div class="flex-1 flex flex-col">
    <div v-if="!selectedNote && !isEditing" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <h2 class="text-2xl font-light text-gray-500 mb-4">Выберите заметку или создайте новую</h2>
        <B24Button
          label="Создать заметку"
          :icon="PlusIcon"
          color="air-primary-copilot"
          @click="$emit('create-note')"
        />
      </div>
    </div>

    <div v-else class="flex-1 flex flex-col">
      <div class="p-4 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">
            {{ isEditing ? (selectedNote ? 'Редактирование' : 'Новая заметка') : 'Просмотр' }}
          </h2>
          <div class="flex gap-2">
            <B24Button
              v-if="!isEditing"
              label="Редактировать"
              :icon="EditPencilIcon"
              color="air-secondary-accent"
              @click="$emit('edit-note', selectedNote!)"
            />
            <B24Button
              v-if="isEditing"
              label="Сохранить"
              color="air-primary-copilot"
              @click="$emit('save-note')"
            />
            <B24Button
              v-if="isEditing"
              label="Отмена"
              color="air-secondary-accent"
              @click="$emit('reset-form')"
            />
          </div>
        </div>
      </div>

      <div class="flex-1 p-4">
        <div v-if="!isEditing && selectedNote" class="h-full overflow-y-auto">
          <h1 class="text-2xl font-bold mb-4">{{ selectedNote.title }}</h1>
          <div class="note-content" v-html="selectedNote.content"></div>
          <div v-if="selectedNote.tags" class="mt-4 pt-4 border-t border-gray-200">
            <span class="text-sm text-gray-500">Теги: </span>
            <span class="text-sm">{{ selectedNote.tags }}</span>
          </div>
        </div>

        <div v-else-if="isEditing" class="h-full flex flex-col">
          <B24Input
            :model-value="newNote.title"
            @update:model-value="$emit('update:newNote', { ...newNote, title: $event })"
            placeholder="Заголовок заметки"
            class="mb-4"
          />
          
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Папка</label>
            <select 
              :value="newNote.folder_id"
              @change="$emit('update:newNote', { ...newNote, folder_id: parseInt(($event.target as HTMLSelectElement).value) })"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option :value="0">Без папки</option>
              <option v-for="folder in folders" :key="folder.id" :value="folder.id">
                {{ folder.name }}
              </option>
            </select>
          </div>
          
          <div class="flex-1 mb-4">
            <RichTextEditor
              :model-value="newNote.content"
              @update:model-value="$emit('update:newNote', { ...newNote, content: $event })"
              placeholder="Введите содержимое заметки..."
              :upload-image="uploadImage"
            />
          </div>
          
          <B24Input
            :model-value="newNote.tags"
            @update:model-value="$emit('update:newNote', { ...newNote, tags: $event })"
            placeholder="Теги (через запятую)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note-content {
  line-height: 1.6;
  color: #374151;
}

.note-content h1,
.note-content h2,
.note-content h3 {
  font-weight: bold;
  margin: 16px 0 8px 0;
  color: #111827;
}

.note-content h1 {
  font-size: 24px;
}

.note-content h2 {
  font-size: 20px;
}

.note-content h3 {
  font-size: 18px;
}

.note-content p {
  margin: 8px 0;
}

.note-content ul,
.note-content ol {
  margin: 8px 0;
  padding-left: 24px;
}

.note-content li {
  margin: 4px 0;
}

.note-content strong {
  font-weight: bold;
}

.note-content em {
  font-style: italic;
}

.note-content u {
  text-decoration: underline;
}
</style>
