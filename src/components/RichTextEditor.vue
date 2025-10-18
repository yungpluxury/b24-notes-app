<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue'

interface Props {
  modelValue: string
  placeholder?: string
  uploadImage?: (file: File) => Promise<string | null>
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Введите текст...'
})

const emit = defineEmits<Emits>()

const editorRef = ref<HTMLDivElement>()
const toolbarRef = ref<HTMLDivElement>()
const fileInputRef = ref<HTMLInputElement>()
const isUploading = ref(false)

const execCommand = (command: string, value?: string) => {
  document.execCommand(command, false, value)
  editorRef.value?.focus()
  emit('update:modelValue', editorRef.value?.innerHTML || '')
}

const insertImage = (imageUrl: string) => {
  if (!editorRef.value) return
  
  const img = document.createElement('img')
  img.src = imageUrl
  img.style.maxWidth = '100%'
  img.style.height = 'auto'
  img.style.borderRadius = '4px'
  img.style.margin = '8px 0'
  
  const selection = window.getSelection()
  if (selection && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0)
    range.insertNode(img)
    range.collapse(false)
    selection.removeAllRanges()
    selection.addRange(range)
  } else {
    editorRef.value.appendChild(img)
  }
  
  editorRef.value.focus()
  emit('update:modelValue', editorRef.value?.innerHTML || '')
}

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return
  
  if (!file.type.startsWith('image/')) {
    alert('Пожалуйста, выберите изображение')
    return
  }
  
  if (file.size > 5 * 1024 * 1024) {
    alert('Размер файла не должен превышать 5MB')
    return
  }
  
  if (props.uploadImage) {
    isUploading.value = true
    try {
      const imageUrl = await props.uploadImage(file)
      if (imageUrl) {
        insertImage(imageUrl)
      } else {
        alert('Ошибка загрузки изображения')
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error)
      alert('Ошибка загрузки изображения')
    } finally {
      isUploading.value = false
    }
  } else {
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (result) {
        insertImage(result)
      }
    }
    reader.readAsDataURL(file)
  }
  
  target.value = ''
}

const openFileDialog = () => {
  fileInputRef.value?.click()
}

const initEditor = async () => {
  if (!editorRef.value) return

  editorRef.value.innerHTML = props.modelValue || ''
  editorRef.value.contentEditable = 'true'
  editorRef.value.style.minHeight = '200px'
  editorRef.value.style.padding = '12px'
  editorRef.value.style.border = '1px solid #d1d5db'
  editorRef.value.style.borderRadius = '6px'
  editorRef.value.style.outline = 'none'
  editorRef.value.style.fontSize = '14px'
  editorRef.value.style.lineHeight = '1.5'

  editorRef.value.addEventListener('input', () => {
    emit('update:modelValue', editorRef.value?.innerHTML || '')
  })

  editorRef.value.addEventListener('focus', () => {
    if (editorRef.value?.innerHTML === '') {
      editorRef.value.innerHTML = ''
    }
  })

  editorRef.value.addEventListener('blur', () => {
    if (editorRef.value?.innerHTML === '') {
      editorRef.value.innerHTML = ''
    }
  })

  editorRef.value.addEventListener('dragover', (e) => {
    e.preventDefault()
    e.dataTransfer!.dropEffect = 'copy'
  })

  editorRef.value.addEventListener('drop', async (e) => {
    e.preventDefault()
    const files = e.dataTransfer?.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/')) {
        if (file.size > 5 * 1024 * 1024) {
          alert('Размер файла не должен превышать 5MB')
          return
        }
        
        if (props.uploadImage) {
          isUploading.value = true
          try {
            const imageUrl = await props.uploadImage(file)
            if (imageUrl) {
              insertImage(imageUrl)
            } else {
              alert('Ошибка загрузки изображения')
            }
          } catch (error) {
            console.error('Ошибка загрузки:', error)
            alert('Ошибка загрузки изображения')
          } finally {
            isUploading.value = false
          }
        } else {
          const reader = new FileReader()
          reader.onload = (event) => {
            const result = event.target?.result as string
            if (result) {
              insertImage(result)
            }
          }
          reader.readAsDataURL(file)
        }
      }
    }
  })
}

const updateContent = () => {
  if (editorRef.value && editorRef.value.innerHTML !== props.modelValue) {
    editorRef.value.innerHTML = props.modelValue || ''
  }
}

watch(() => props.modelValue, updateContent)

onMounted(() => {
  nextTick(() => {
    initEditor()
  })
})
</script>

<template>
  <div class="rich-text-editor">
    <div ref="toolbarRef" class="toolbar">
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('bold')"
        title="Жирный"
      >
        <strong>B</strong>
      </button>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('italic')"
        title="Курсив"
      >
        <em>I</em>
      </button>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('underline')"
        title="Подчеркнутый"
      >
        <u>U</u>
      </button>
      <div class="toolbar-separator"></div>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('formatBlock', 'h1')"
        title="Заголовок 1"
      >
        H1
      </button>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('formatBlock', 'h2')"
        title="Заголовок 2"
      >
        H2
      </button>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('formatBlock', 'h3')"
        title="Заголовок 3"
      >
        H3
      </button>
      <div class="toolbar-separator"></div>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('insertUnorderedList')"
        title="Маркированный список"
      >
        • Список
      </button>
      <button
        type="button"
        class="toolbar-btn"
        @click="execCommand('insertOrderedList')"
        title="Нумерованный список"
      >
        1. Список
      </button>
      <div class="toolbar-separator"></div>
      <button
        type="button"
        class="toolbar-btn"
        @click="openFileDialog"
        :disabled="isUploading"
        title="Вставить изображение"
      >
        {{ isUploading ? '⏳' : '📷' }}
      </button>
    </div>
    <div
      ref="editorRef"
      :data-placeholder="placeholder"
      class="editor-content"
    ></div>
    
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      @change="handleFileSelect"
      style="display: none"
    />
  </div>
</template>

<style scoped>
.rich-text-editor {
  position: relative;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  flex-wrap: wrap;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  color: #374151;
  transition: all 0.2s;
  min-width: 32px;
  height: 32px;
}

.toolbar-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.toolbar-btn:active {
  background: #e5e7eb;
}

.toolbar-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar-btn:disabled:hover {
  background: white;
  border-color: #d1d5db;
}

.toolbar-separator {
  width: 1px;
  height: 20px;
  background: #d1d5db;
  margin: 0 4px;
}

.editor-content:empty:before {
  content: attr(data-placeholder);
  color: #9ca3af;
  pointer-events: none;
}

.editor-content:focus:before {
  display: none;
}

.editor-content {
  min-height: 200px;
  padding: 12px;
  outline: none;
  font-size: 14px;
  line-height: 1.5;
  background: white;
}

.editor-content:focus {
  outline: none;
}

.rich-text-editor:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.editor-content h1,
.editor-content h2,
.editor-content h3 {
  font-weight: bold;
  margin: 16px 0 8px 0;
}

.editor-content h1 {
  font-size: 24px;
}

.editor-content h2 {
  font-size: 20px;
}

.editor-content h3 {
  font-size: 18px;
}

.editor-content p {
  margin: 8px 0;
}

.editor-content ul,
.editor-content ol {
  margin: 8px 0;
  padding-left: 24px;
}

.editor-content li {
  margin: 4px 0;
}

.editor-content strong {
  font-weight: bold;
}

.editor-content em {
  font-style: italic;
}

.editor-content u {
  text-decoration: underline;
}

.editor-content img {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  margin: 8px 0;
  display: block;
  cursor: pointer;
  transition: opacity 0.2s;
}

.editor-content img:hover {
  opacity: 0.9;
}
</style>
