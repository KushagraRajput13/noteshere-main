import { Link, useLocation } from 'react-router-dom'
import { FiUpload, FiHome, FiBookOpen } from 'react-icons/fi'
import './Navbar.css'

function Navbar() {
  const location = useLocation()

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <FiBookOpen className="brand-icon" />
          <span className="brand-text">NotesHere</span>
        </Link>
        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            id="nav-home"
          >
            <FiHome />
            <span>Home</span>
          </Link>
          <Link
            to="/upload"
            className={`nav-link nav-link--upload ${location.pathname === '/upload' ? 'active' : ''}`}
            id="nav-upload"
          >
            <FiUpload />
            <span>Upload Note</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
