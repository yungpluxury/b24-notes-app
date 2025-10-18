<script setup lang="ts">
import type { Note } from '@/types'
import TrashBinIcon from "@bitrix24/b24icons-vue/outline/TrashcanIcon"

interface Props {
  show: boolean
  noteToDelete: Note | null
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <B24Modal
    :open="show"
    @update:open="$emit('update:show', $event)"
    title="Подтверждение удаления"
    description="Это действие нельзя отменить"
  >
    <template #body>
      <div class="flex items-center mb-4">
        <div class="flex-shrink-0">
          <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <TrashBinIcon class="w-6 h-6 text-red-600" />
          </div>
        </div>
        <div class="ml-4">
          <h3 class="text-lg font-medium text-gray-900">
            Удалить заметку?
          </h3>
        </div>
      </div>
      
      <div v-if="noteToDelete" class="mb-6">
        <p class="text-sm text-gray-700 mb-2">
          <strong>Заголовок:</strong> {{ noteToDelete.title }}
        </p>
        <p class="text-sm text-gray-500">
          {{ noteToDelete.content ? noteToDelete.content.substring(0, 100) + '...' : 'Нет содержимого' }}
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex justify-end space-x-3">
        <B24Button
          label="Отмена"
          color="air-secondary"
          @click="$emit('cancel')"
        />
        <B24Button
          label="Удалить"
          color="air-secondary-alert"
          @click="$emit('confirm')"
        />
      </div>
    </template>
  </B24Modal>
</template>
