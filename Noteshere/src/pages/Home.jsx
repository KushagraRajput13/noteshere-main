import { useState, useEffect } from 'react'
import { FiSearch, FiBookOpen } from 'react-icons/fi'
import NoteCard from '../components/NoteCard'
import { fetchNotes } from '../api/notes'
import './Home.css'

const SUBJECTS = [
  'All',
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

function Home() {
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [activeSubject, setActiveSubject] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotes()
  }, [activeSubject])

  const loadNotes = async () => {
    setLoading(true)
    try {
      const subject = activeSubject === 'All' ? '' : activeSubject
      const data = await fetchNotes(search, subject)
      setNotes(data)
    } catch (err) {
      console.error('Failed to load notes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    loadNotes()
  }

  return (
    <div className="home fade-in">
      {/* Hero */}
      <section className="hero" id="hero-section">
        <div className="hero-glow"></div>
        <h1 className="hero-title">
          Share & Discover <br />
          <span className="hero-highlight">Student Notes</span>
        </h1>
        <p className="hero-subtitle">
          Upload your notes in PDF, Image, or Word format and help fellow students ace their exams.
        </p>

        {/* Search */}
        <form className="search-bar" onSubmit={handleSearch} id="search-form">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search notes by title, author, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            id="search-input"
          />
          <button type="submit" className="search-btn" id="search-btn">
            Search
          </button>
        </form>
      </section>

      {/* Subject Filters */}
      <section className="subject-filters" id="subject-filters">
        {SUBJECTS.map((subject) => (
          <button
            key={subject}
            className={`filter-chip ${activeSubject === subject ? 'active' : ''}`}
            onClick={() => setActiveSubject(subject)}
          >
            {subject}
          </button>
        ))}
      </section>

      {/* Notes Grid */}
      <section className="notes-section">
        <div className="section-header">
          <h2 className="section-title">
            <FiBookOpen />
            {activeSubject === 'All' ? 'All Notes' : activeSubject}
          </h2>
          <span className="note-count">{notes.length} notes</span>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card"></div>
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state" id="empty-state">
            <FiBookOpen className="empty-icon" />
            <h3>No notes found</h3>
            <p>Be the first to share your notes!</p>
          </div>
        ) : (
          <div className="notes-grid" id="notes-grid">
            {notes.map((note, index) => (
              <div
                key={note.id}
                className="slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <NoteCard note={note} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
