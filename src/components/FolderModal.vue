<script setup lang="ts">
import type { Folder } from '@/types'

interface Props {
  show: boolean
  showEdit: boolean
  folderName: string
  editingFolder: Folder | null
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'update:showEdit', value: boolean): void
  (e: 'update:folderName', value: string): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <B24Modal
    v-if="!showEdit"
    :open="show"
    @update:open="$emit('update:show', $event)"
    title="Создать папку"
    description="Введите название новой папки"
  >
    <template #body>
      <B24Input
        :model-value="folderName"
        @update:model-value="$emit('update:folderName', $event)"
        placeholder="Название папки"
        class="mb-4"
      />
    </template>

    <template #footer>
      <div class="flex justify-end space-x-3">
        <B24Button
          label="Отмена"
          color="air-secondary"
          @click="$emit('cancel')"
        />
        <B24Button
          label="Создать"
          color="air-primary-copilot"
          @click="$emit('confirm')"
        />
      </div>
    </template>
  </B24Modal>

  <B24Modal
    v-else
    :open="showEdit"
    @update:open="$emit('update:showEdit', $event)"
    title="Редактировать папку"
    description="Измените название папки"
  >
    <template #body>
      <B24Input
        :model-value="folderName"
        @update:model-value="$emit('update:folderName', $event)"
        placeholder="Название папки"
        class="mb-4"
      />
    </template>

    <template #footer>
      <div class="flex justify-end space-x-3">
        <B24Button
          label="Отмена"
          color="air-secondary"
          @click="$emit('cancel')"
        />
        <B24Button
          label="Сохранить"
          color="air-primary-copilot"
          @click="$emit('confirm')"
        />
      </div>
    </template>
  </B24Modal>
</template>
