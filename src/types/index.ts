export interface Note {
  id: number
  title: string
  content: string
  created_date: string
  updated_date: string
  author_id: number
  tags: string
  folder_id: number
  is_pinned: string
}

export interface Folder {
  id: number
  name: string
  created_date: string
  author_id: number
}

export interface NewNote {
  title: string
  content: string
  tags: string
  folder_id: number
}
