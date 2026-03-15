import { Link } from 'react-router-dom'
import { FiFileText, FiImage, FiFile, FiUser, FiClock } from 'react-icons/fi'
import './NoteCard.css'

function NoteCard({ note }) {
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

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  return (
    <Link to={`/note/${note.id}`} className="note-card" id={`note-card-${note.id}`}>
      <div className="note-card-header">
        <span
          className="file-type-badge"
          style={{ background: typeColors[note.file_type] || 'var(--accent)' }}
        >
          {typeIcons[note.file_type] || <FiFile />}
          <span>{note.file_type}</span>
        </span>
        <span className="note-subject">{note.subject}</span>
      </div>
      <h3 className="note-card-title">{note.title}</h3>
      {note.description && (
        <p className="note-card-desc">{note.description}</p>
      )}
      <div className="note-card-footer">
        <span className="note-author">
          <FiUser />
          {note.author}
        </span>
        <span className="note-meta">
          <FiClock />
          {formatDate(note.created_at)}
        </span>
      </div>
      <div className="note-card-size">{formatSize(note.file_size)}</div>
    </Link>
  )
}

export default NoteCard
