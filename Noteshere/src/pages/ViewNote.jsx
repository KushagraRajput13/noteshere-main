import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  FiArrowLeft,
  FiDownload,
  FiTrash2,
  FiUser,
  FiClock,
  FiFileText,
  FiImage,
  FiFile,
  FiHardDrive,
} from 'react-icons/fi'
import { fetchNoteById, deleteNote } from '../api/notes'
import './ViewNote.css'

function ViewNote() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadNote()
  }, [id])

  const loadNote = async () => {
    try {
      const data = await fetchNoteById(id)
      setNote(data)
    } catch (err) {
      console.error('Failed to load note:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this note?')) return
    setDeleting(true)
    try {
      await deleteNote(id)
      navigate('/')
    } catch (err) {
      console.error('Failed to delete note:', err)
      setDeleting(false)
    }
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  const typeIcons = {
    PDF: <FiFileText />,
    Image: <FiImage />,
    Word: <FiFile />,
  }

  const typeColors = {
    PDF: 'var(--pdf-color)',
    Image: 'var(--image-color)',
    Word: 'var(--word-color)',
  }

  if (loading) {
    return (
      <div className="view-loading fade-in">
        <div className="skeleton-block skeleton-title"></div>
        <div className="skeleton-block skeleton-meta"></div>
        <div className="skeleton-block skeleton-preview"></div>
      </div>
    )
  }

  if (!note) {
    return (
      <div className="view-error fade-in" id="note-not-found">
        <h2>Note not found</h2>
        <p>This note may have been deleted.</p>
        <Link to="/" className="back-link">
          <FiArrowLeft /> Go back home
        </Link>
      </div>
    )
  }

  const isPDF = note.file_type === 'PDF'
  const isImage = note.file_type === 'Image'

  return (
    <div className="view-page fade-in" id="view-note-page">
      {/* Top Nav */}
      <div className="view-top-bar">
        <button className="back-btn" onClick={() => navigate(-1)} id="back-btn">
          <FiArrowLeft />
          Back
        </button>
        <div className="view-actions">
          <a
            href={note.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn action-btn--download"
            id="download-btn"
            download
          >
            <FiDownload />
            Download
          </a>
          <button
            className="action-btn action-btn--delete"
            onClick={handleDelete}
            disabled={deleting}
            id="delete-btn"
          >
            <FiTrash2 />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Note Header */}
      <div className="view-header">
        <div className="view-badges">
          <span
            className="view-type-badge"
            style={{ background: typeColors[note.file_type] || 'var(--accent)' }}
          >
            {typeIcons[note.file_type] || <FiFile />}
            {note.file_type}
          </span>
          <span className="view-subject-badge">{note.subject}</span>
        </div>
        <h1 className="view-title">{note.title}</h1>
        {note.description && <p className="view-description">{note.description}</p>}
        <div className="view-meta">
          <span className="meta-item">
            <FiUser />
            {note.author}
          </span>
          <span className="meta-item">
            <FiClock />
            {formatDate(note.created_at)}
          </span>
          <span className="meta-item">
            <FiHardDrive />
            {formatSize(note.file_size)}
          </span>
        </div>
      </div>

      {/* Preview */}
      <div className="view-preview" id="note-preview">
        {isPDF ? (
          <iframe
            src={note.file_url}
            title={note.title}
            className="pdf-viewer"
          />
        ) : isImage ? (
          <div className="image-viewer">
            <img src={note.file_url} alt={note.title} />
          </div>
        ) : (
          <div className="no-preview">
            <FiFile className="no-preview-icon" />
            <h3>Preview not available</h3>
            <p>Download the file to view this {note.file_type} document.</p>
            <a
              href={note.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="download-link"
              download
            >
              <FiDownload />
              Download {note.file_name}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default ViewNote
