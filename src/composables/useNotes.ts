import { ref, computed } from 'vue'
import type { Note, NewNote } from '@/types'

export function useNotes(selectedFolder: any) {
  const notes = ref<Note[]>([])
  const selectedNote = ref<Note | null>(null)
  const isEditing = ref(false)
  const searchQuery = ref('')
  const selectedTags = ref<string[]>([])
  const isLoading = ref(false)
  const notesCollapsed = ref(false)
  const showDeleteModal = ref(false)
  const noteToDelete = ref<Note | null>(null)

  const newNote = ref<NewNote>({
    title: '',
    content: '',
    tags: '',
    folder_id: 0
  })

  const loadNotes = async () => {
    if (!BX24) {
      console.warn('BX24 не инициализирован')
      return
    }
    
    isLoading.value = true
    try {
      BX24.callMethod('entity.item.get', {
        ENTITY: 'notes',
        ORDER: { TIMESTAMP_X: 'DESC' }
      }, (result) => {
        console.log("result: ", result);
        
        if (result && result.answer && result.answer.result && Array.isArray(result.answer.result)) {
          notes.value = result.answer.result.map(item => ({
            id: parseInt(item.ID),
            title: item.PROPERTY_VALUES?.title || item.NAME || '',
            content: item.PROPERTY_VALUES?.content || '',
            created_date: item.PROPERTY_VALUES?.created_date || item.DATE_CREATE || '',
            updated_date: item.PROPERTY_VALUES?.updated_date || item.TIMESTAMP_X || '',
            author_id: parseInt(item.PROPERTY_VALUES?.author_id || item.CREATED_BY || '1'),
            tags: item.PROPERTY_VALUES?.tags || '',
            folder_id: parseInt(item.PROPERTY_VALUES?.folder_id || '0'),
            is_pinned: item.PROPERTY_VALUES?.is_pinned || 'N'
          }))
        } else {
          notes.value = []
        }
        isLoading.value = false
      })
    } catch (error) {
      console.error('Ошибка загрузки заметок:', error)
      notes.value = []
      isLoading.value = false
    }
  }

  const saveNote = async () => {
    if (!newNote.value.title.trim() || !BX24) return
    
    try {
      let userId = 1
      try {
        const auth = BX24.getAuth()
        userId = auth?.user_id || 1
      } catch (e) {
        console.warn('Не удалось получить ID пользователя, используем значение по умолчанию')
      }

      const noteData = {
        ENTITY: 'notes',
        NAME: newNote.value.title,
        PROPERTY_VALUES: {
          title: newNote.value.title,
          content: newNote.value.content,
          tags: newNote.value.tags,
          folder_id: newNote.value.folder_id,
          created_date: selectedNote.value ? selectedNote.value.created_date : new Date().toISOString(),
          updated_date: new Date().toISOString(),
          author_id: userId,
          is_pinned: selectedNote.value ? selectedNote.value.is_pinned : 'N'
        }
      }

      if (selectedNote.value) {
        BX24.callMethod('entity.item.update', {
          ...noteData,
          ID: selectedNote.value.id
        }, (result) => {
          console.log('Update result:', result)
          loadNotes()
          resetForm()
        })
      } else {
        BX24.callMethod('entity.item.add', noteData, (result) => {
          console.log('Add result:', result)
          loadNotes()
          resetForm()
        })
      }
    } catch (error) {
      console.error('Ошибка сохранения заметки:', error)
    }
  }

  const confirmDelete = (note: Note) => {
    noteToDelete.value = note
    showDeleteModal.value = true
  }

  const deleteNote = async () => {
    if (!noteToDelete.value || !BX24) return
    
    try {
      BX24.callMethod('entity.item.delete', {
        ENTITY: 'notes',
        ID: noteToDelete.value.id
      }, (result) => {
        console.log('Delete result:', result)
        loadNotes()
        if (selectedNote.value?.id === noteToDelete.value?.id) {
          selectedNote.value = null
        }
        showDeleteModal.value = false
        noteToDelete.value = null
      })
    } catch (error) {
      console.error('Ошибка удаления заметки:', error)
    }
  }

  const cancelDelete = () => {
    showDeleteModal.value = false
    noteToDelete.value = null
  }

  const editNote = (note: Note) => {
    selectedNote.value = note
    newNote.value = {
      title: note.title,
      content: note.content,
      tags: note.tags,
      folder_id: note.folder_id
    }
    isEditing.value = true
  }

  const resetForm = () => {
    selectedNote.value = null
    newNote.value = { title: '', content: '', tags: '', folder_id: selectedFolder.value?.id || 0 }
    isEditing.value = false
  }

  const createNewNote = () => {
    selectedNote.value = null
    newNote.value = { title: '', content: '', tags: '', folder_id: selectedFolder.value?.id || 0 }
    isEditing.value = true
  }

  const uploadImageToBitrix = async (file: File): Promise<string | null> => {
    if (!BX24) return null
    
    try {
      return new Promise((resolve) => {
        const getOrCreateNotesFolder = (callback: (folderId: number) => void) => {
          BX24.callMethod('disk.storage.getforapp', {}, (storageResult) => {
            if (storageResult && storageResult.answer && storageResult.answer.result) {
              const storageId = storageResult.answer.result.ID
              
              BX24.callMethod('disk.storage.getchildren', {
                id: storageId
              }, (result) => {
                if (result && result.answer && result.answer.result) {
                  const folders = result.answer.result.filter((item: any) => item.TYPE === 'folder')
                  const notesFolder = folders.find((folder: any) => folder.NAME === 'Notes Files')
                  
                  if (notesFolder) {
                    callback(notesFolder.ID)
                  } else {
                    BX24.callMethod('disk.storage.addfolder', {
                      id: storageId,
                      data: {
                        NAME: 'Notes Files'
                      }
                    }, (createResult) => {
                      if (createResult && createResult.answer && createResult.answer.result) {
                        callback(createResult.answer.result.ID)
                      } else {
                        console.error('Failed to create folder:', createResult)
                        resolve(null)
                      }
                    })
                  }
                } else {
                  console.error('Failed to get storage children:', result)
                  resolve(null)
                }
              })
            } else {
              console.error('Failed to get storage for app:', storageResult)
              resolve(null)
            }
          })
        }

        const reader = new FileReader()
        reader.onload = () => {
          const base64 = reader.result as string
          const base64Data = base64.split(',')[1]
          
          getOrCreateNotesFolder((folderId) => {
            BX24.callMethod('disk.folder.uploadfile', {
              id: folderId,
              data: {
                NAME: file.name
              },
              fileContent: base64Data
            }, (result) => {
              console.log('Upload result:', result)
              if (result && result.answer && result.answer.result) {
                const fileId = result.answer.result.ID
                BX24.callMethod('disk.file.get', {
                  id: fileId
                }, (fileResult) => {
                  console.log('File result:', fileResult)
                  if (fileResult && fileResult.answer && fileResult.answer.result) {
                    resolve(fileResult.answer.result.DOWNLOAD_URL)
                  } else {
                    resolve(base64)
                  }
                })
              } else {
                resolve(base64)
              }
            })
          })
        }
        reader.readAsDataURL(file)
      })
    } catch (error) {
      console.error('Ошибка загрузки изображения:', error)
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.readAsDataURL(file)
      })
    }
  }

  const allTags = computed(() => {
    const tagsSet = new Set<string>()
    notes.value.forEach((note: Note) => {
      if (note.tags) {
        note.tags.split(',').forEach((tag: string) => {
          const trimmedTag = tag.trim()
          if (trimmedTag) {
            tagsSet.add(trimmedTag)
          }
        })
      }
    })
    return Array.from(tagsSet).sort()
  })

  const filteredNotes = computed(() => {
    let filtered = notes.value
    
    if (selectedFolder.value) {
      filtered = filtered.filter(note => note.folder_id === selectedFolder.value!.id)
    } else {
      filtered = filtered.filter(note => note.folder_id === 0)
    }
    
    if (searchQuery.value) {
      filtered = filtered.filter((note: Note) => 
        note.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        note.tags.toLowerCase().includes(searchQuery.value.toLowerCase())
      )
    }

    if (selectedTags.value.length > 0) {
      filtered = filtered.filter((note: Note) => {
        if (!note.tags) return false
        const noteTags = note.tags.split(',').map((tag: string) => tag.trim())
        return selectedTags.value.some(selectedTag => 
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

  const togglePin = async (note: Note) => {
    if (!BX24) return
    
    try {
      BX24.callMethod('entity.item.update', {
        ENTITY: 'notes',
        ID: note.id,
        NAME: note.title,
        PROPERTY_VALUES: {
          title: note.title,
          content: note.content,
          created_date: note.created_date,
          updated_date: new Date().toISOString(),
          author_id: note.author_id,
          tags: note.tags,
          folder_id: note.folder_id,
          is_pinned: note.is_pinned === 'Y' ? 'N' : 'Y'
        }
      }, (result) => {
        console.log('Toggle pin result:', result)
        loadNotes()
      })
    } catch (error) {
      console.error('Ошибка переключения закрепления:', error)
    }
  }

  const moveNotesFromFolder = async (folderId: number) => {
    if (!BX24) return
    
    try {
      const notesInFolder = notes.value.filter((note: Note) => note.folder_id === folderId)
      
      for (const note of notesInFolder) {
        BX24.callMethod('entity.item.update', {
          ENTITY: 'notes',
          ID: note.id,
          NAME: note.title,
          PROPERTY_VALUES: {
            title: note.title,
            content: note.content,
            created_date: note.created_date,
            updated_date: new Date().toISOString(),
            author_id: note.author_id,
            tags: note.tags,
            folder_id: 0,
            is_pinned: note.is_pinned
          }
        }, (result) => {
          console.log('Note moved from folder result:', result)
        })
      }
    } catch (error) {
      console.error('Ошибка перемещения заметок из папки:', error)
    }
  }

  return {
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
    togglePin,
    filteredNotes
  }
}
