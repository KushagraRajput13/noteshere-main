import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: API_BASE,
})

export async function fetchNotes(search = '', subject = '') {
  const params = {}
  if (search) params.search = search
  if (subject) params.subject = subject
  const response = await api.get('/notes', { params })
  return response.data.notes
}

export async function fetchNoteById(id) {
  const response = await api.get(`/notes/${id}`)
  return response.data.note
}

export async function uploadNote(formData) {
  const response = await api.post('/notes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function deleteNote(id) {
  const response = await api.delete(`/notes/${id}`)
  return response.data
}
