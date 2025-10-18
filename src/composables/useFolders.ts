import { ref, computed } from 'vue'
import type { Folder } from '@/types'

export function useFolders() {
  const folders = ref<Folder[]>([])
  const selectedFolder = ref<Folder | null>(null)
  const folderSearchQuery = ref('')
  const showFolderModal = ref(false)
  const showEditFolderModal = ref(false)
  const newFolderName = ref('')
  const editingFolder = ref<Folder | null>(null)
  const foldersCollapsed = ref(false)

  const loadFolders = async () => {
    if (!BX24) return
    
    try {
      BX24.callMethod('entity.item.get', {
        ENTITY: 'folders',
        ORDER: { TIMESTAMP_X: 'DESC' }
      }, (result) => {
        if (result && result.answer && result.answer.result && Array.isArray(result.answer.result)) {
          folders.value = result.answer.result.map(item => ({
            id: parseInt(item.ID),
            name: item.NAME || '',
            created_date: item.DATE_CREATE || '',
            author_id: parseInt(item.CREATED_BY || '1')
          }))
        } else {
          folders.value = []
        }
      })
    } catch (error) {
      console.error('Ошибка загрузки папок:', error)
      folders.value = []
    }
  }

  const createFolder = async () => {
    if (!newFolderName.value.trim() || !BX24) return
    
    try {
      let userId = 1
      try {
        const auth = BX24.getAuth()
        userId = auth?.user_id || 1
      } catch (e) {
        console.warn('Не удалось получить ID пользователя')
      }

      BX24.callMethod('entity.item.add', {
        ENTITY: 'folders',
        NAME: newFolderName.value,
        PROPERTY_VALUES: {
          created_date: new Date().toISOString(),
          author_id: userId
        }
      }, (result) => {
        console.log('Folder add result:', result)
        loadFolders()
        newFolderName.value = ''
        showFolderModal.value = false
      })
    } catch (error) {
      console.error('Ошибка создания папки:', error)
    }
  }

  const editFolder = (folder: Folder) => {
    editingFolder.value = folder
    newFolderName.value = folder.name
    showEditFolderModal.value = true
  }

  const updateFolder = async () => {
    if (!newFolderName.value.trim() || !editingFolder.value || !BX24) return
    
    try {
      BX24.callMethod('entity.item.update', {
        ENTITY: 'folders',
        ID: editingFolder.value.id,
        NAME: newFolderName.value,
        PROPERTY_VALUES: {
          created_date: editingFolder.value.created_date,
          author_id: editingFolder.value.author_id
        }
      }, (result) => {
        console.log('Folder update result:', result)
        loadFolders()
        newFolderName.value = ''
        showEditFolderModal.value = false
        editingFolder.value = null
      })
    } catch (error) {
      console.error('Ошибка обновления папки:', error)
    }
  }

  const deleteFolder = async (folderId: number) => {
    if (!BX24) return
    
    try {
      BX24.callMethod('entity.item.delete', {
        ENTITY: 'folders',
        ID: folderId
      }, (result) => {
        console.log('Folder delete result:', result)
        loadFolders()
        if (selectedFolder.value?.id === folderId) {
          selectedFolder.value = null
        }
      })
    } catch (error) {
      console.error('Ошибка удаления папки:', error)
    }
  }

  const selectFolder = (folder: Folder | null) => {
    selectedFolder.value = folder
  }

  const filteredFolders = computed(() => {
    if (!folderSearchQuery.value) return folders.value
    return folders.value.filter(folder => 
      folder.name.toLowerCase().includes(folderSearchQuery.value.toLowerCase())
    )
  })

  return {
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
    selectFolder,
    filteredFolders
  }
}
