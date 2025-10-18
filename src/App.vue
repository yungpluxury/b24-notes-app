<script setup lang="ts">
import { ref, onMounted } from 'vue'
import FolderPanel from './components/FolderPanel.vue'
import NotesList from './components/NotesList.vue'
import NoteEditor from './components/NoteEditor.vue'
import DeleteModal from './components/DeleteModal.vue'
import DeleteFolderModal from './components/DeleteFolderModal.vue'
import FolderModal from './components/FolderModal.vue'
import { useFolders } from './composables/useFolders'
import { useNotes } from './composables/useNotes'
import type { Note, NewNote } from './types'

const isBX24Ready = ref(false)
const showDeleteFolderModal = ref(false)
const folderToDelete = ref<any>(null)

const {
  folders,
  selectedFolder,
  folderSearchQuery,
  showFolderModal,
  showEditFolderModal,
  newFolderName,
  editingFolder,
  foldersCollapsed,
  loadFolders,
  createFolder,
  editFolder,
  updateFolder,
  deleteFolder,
  selectFolder
} = useFolders()

const {
  notes,
  selectedNote,
  isEditing,
  searchQuery,
  selectedTags,
  allTags,
  isLoading,
  notesCollapsed,
  showDeleteModal,
  noteToDelete,
  newNote,
  loadNotes,
  saveNote,
  confirmDelete,
  deleteNote,
  cancelDelete,
  editNote,
  resetForm,
  createNewNote,
  uploadImageToBitrix,
  moveNotesFromFolder,
  togglePin
} = useNotes(selectedFolder)

const handleSelectFolder = (folder: any) => {
  selectFolder(folder)
  selectedNote.value = null
  isEditing.value = false
}

const handleCreateFolder = () => {
  showFolderModal.value = true
}

const handleEditFolder = (folder: any) => {
  editFolder(folder)
}

const handleDeleteFolder = (folder: any) => {
  folderToDelete.value = folder
  showDeleteFolderModal.value = true
}

const handleCreateFolderConfirm = () => {
  createFolder()
}

const handleCreateFolderCancel = () => {
  showFolderModal.value = false
  newFolderName.value = ''
}

const handleEditFolderConfirm = () => {
  updateFolder()
}

const handleEditFolderCancel = () => {
  showEditFolderModal.value = false
  newFolderName.value = ''
  editingFolder.value = null
}

const handleDeleteFolderConfirm = async () => {
  if (folderToDelete.value) {
    await moveNotesFromFolder(folderToDelete.value.id)
    deleteFolder(folderToDelete.value.id)
    showDeleteFolderModal.value = false
    folderToDelete.value = null
  }
}

const handleDeleteFolderCancel = () => {
  showDeleteFolderModal.value = false
  folderToDelete.value = null
}

const handleSelectNote = (note: Note) => {
  selectedNote.value = note
  isEditing.value = false
}

const handleCreateNote = () => {
  createNewNote()
}

const handleEditNote = (note: Note) => {
  editNote(note)
}

const handleDeleteNote = (note: Note) => {
  confirmDelete(note)
}

const handleDeleteConfirm = () => {
  deleteNote()
}

const handleDeleteCancel = () => {
  cancelDelete()
}

const handleSaveNote = () => {
  saveNote()
}

const handleResetForm = () => {
  resetForm()
}

const handleNewNoteUpdate = (value: NewNote) => {
  newNote.value = value
}

const handleTogglePin = (note: Note) => {
  togglePin(note)
}

onMounted(() => {
  if (typeof BX24 !== 'undefined' && BX24) {
    BX24.init(() => {
      isBX24Ready.value = true
      loadFolders()
      loadNotes()
    })
  } else {
    console.error('BX24 API не найден')
  }
})
</script>

<template>
  <B24App>
    <B24SidebarLayout
      :use-light-content="false"
      :b24ui="{ container: 'mt-0' }"
    >
      <div class="flex h-screen">
        <FolderPanel
          :folders="folders"
          :selected-folder="selectedFolder"
          :folder-search-query="folderSearchQuery"
          :folders-collapsed="foldersCollapsed"
          @update:folder-search-query="folderSearchQuery = $event"
          @update:folders-collapsed="foldersCollapsed = $event"
          @select-folder="handleSelectFolder"
          @create-folder="handleCreateFolder"
          @edit-folder="handleEditFolder"
          @delete-folder="handleDeleteFolder"
        />

        <NotesList
          :notes="notes"
          :selected-note="selectedNote"
          :selected-folder="selectedFolder"
          :search-query="searchQuery"
          :selected-tags="selectedTags"
          :all-tags="allTags"
          :notes-collapsed="notesCollapsed"
          :is-b-x24-ready="isBX24Ready"
          :is-loading="isLoading"
          @update:search-query="searchQuery = $event"
          @update:selected-tags="selectedTags = $event"
          @update:notes-collapsed="notesCollapsed = $event"
          @select-note="handleSelectNote"
          @create-note="handleCreateNote"
          @edit-note="handleEditNote"
          @delete-note="handleDeleteNote"
          @toggle-pin="handleTogglePin"
        />

        <NoteEditor
          :selected-note="selectedNote"
          :is-editing="isEditing"
          :new-note="newNote"
          :folders="folders"
          :upload-image="uploadImageToBitrix"
          @create-note="handleCreateNote"
          @edit-note="handleEditNote"
          @save-note="handleSaveNote"
          @reset-form="handleResetForm"
          @update:new-note="handleNewNoteUpdate"
        />
      </div>
    </B24SidebarLayout>

    <DeleteModal
      :show="showDeleteModal"
      :note-to-delete="noteToDelete"
      @update:show="showDeleteModal = $event"
      @confirm="handleDeleteConfirm"
      @cancel="handleDeleteCancel"
    />

    <FolderModal
      :show="showFolderModal"
      :show-edit="showEditFolderModal"
      :folder-name="newFolderName"
      :editing-folder="editingFolder"
      @update:show="showFolderModal = $event"
      @update:show-edit="showEditFolderModal = $event"
      @update:folder-name="newFolderName = $event"
      @confirm="showEditFolderModal ? handleEditFolderConfirm() : handleCreateFolderConfirm()"
      @cancel="showEditFolderModal ? handleEditFolderCancel() : handleCreateFolderCancel()"
    />

    <DeleteFolderModal
      :show="showDeleteFolderModal"
      :folder-to-delete="folderToDelete"
      @update:show="showDeleteFolderModal = $event"
      @confirm="handleDeleteFolderConfirm"
      @cancel="handleDeleteFolderCancel"
    />
  </B24App>
</template>

<style scoped>
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}
</style>
