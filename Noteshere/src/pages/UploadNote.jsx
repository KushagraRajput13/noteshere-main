import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiUploadCloud,
  FiFile,
  FiX,
  FiCheck,
  FiAlertCircle,
} from 'react-icons/fi'
import { uploadNote } from '../api/notes'
import './UploadNote.css'

const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'History',
  'Economics',
  'Other',
]

const ACCEPTED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/gif',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

function UploadNote() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [author, setAuthor] = useState('')
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return
    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setError('Invalid file type. Please upload a PDF, Image, or Word document.')
      return
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File too large. Maximum size is 10MB.')
      return
    }
    setError('')
    setFile(selectedFile)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    handleFileSelect(droppedFile)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const removeFile = () => {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !title || !subject || !author) {
      setError('Please fill in all required fields and select a file.')
      return
    }

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('subject', subject)
      formData.append('author', author)
      formData.append('description', description)
      formData.append('file', file)

      await uploadNote(formData)
      setSuccess(true)
      setTimeout(() => navigate('/'), 1500)
    } catch (err) {
      console.error('[UploadNote] Upload error:', err)
      const detail =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'Upload failed. Please try again.'
      setError(typeof detail === 'string' ? detail : JSON.stringify(detail))
    } finally {
      setUploading(false)
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  if (success) {
    return (
      <div className="upload-success fade-in" id="upload-success">
        <div className="success-icon">
          <FiCheck />
        </div>
        <h2>Note Uploaded Successfully!</h2>
        <p>Redirecting to home...</p>
      </div>
    )
  }

  return (
    <div className="upload-page fade-in">
      <div className="upload-header">
        <h1 className="upload-title">Upload Your Notes</h1>
        <p className="upload-subtitle">
          Share your knowledge with fellow students. Upload PDFs, images, or Word documents.
        </p>
      </div>

      <form className="upload-form" onSubmit={handleSubmit} id="upload-form">
        {/* Upload Zone */}
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !file && fileInputRef.current?.click()}
          id="drop-zone"
        >
          {file ? (
            <div className="file-preview">
              <FiFile className="file-icon" />
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{formatSize(file.size)}</span>
              </div>
              <button
                type="button"
                className="remove-file-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  removeFile()
                }}
              >
                <FiX />
              </button>
            </div>
          ) : (
            <>
              <FiUploadCloud className="drop-icon" />
              <p className="drop-text">
                Drag & drop your file here, or <span>click to browse</span>
              </p>
              <p className="drop-hint">PDF, PNG, JPG, DOCX — Max 10MB</p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.gif,.doc,.docx"
            onChange={(e) => handleFileSelect(e.target.files[0])}
            className="file-input-hidden"
            id="file-input"
          />
        </div>

        {/* Form Fields */}
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="note-title" className="form-label">
              Title *
            </label>
            <input
              type="text"
              id="note-title"
              className="form-input"
              placeholder="e.g. Calculus Chapter 5 Summary"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="note-subject" className="form-label">
              Subject *
            </label>
            <select
              id="note-subject"
              className="form-input form-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            >
              <option value="">Select a subject</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="note-author" className="form-label">
              Your Name *
            </label>
            <input
              type="text"
              id="note-author"
              className="form-input"
              placeholder="e.g. John Doe"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
          </div>

          <div className="form-group form-group--full">
            <label htmlFor="note-desc" className="form-label">
              Description <span className="optional">(optional)</span>
            </label>
            <textarea
              id="note-desc"
              className="form-input form-textarea"
              placeholder="Briefly describe what these notes cover..."
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="form-error" id="form-error">
            <FiAlertCircle />
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="submit-btn"
          disabled={uploading}
          id="submit-btn"
        >
          {uploading ? (
            <>
              <span className="spinner"></span>
              Uploading...
            </>
          ) : (
            <>
              <FiUploadCloud />
              Upload Note
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default UploadNote
