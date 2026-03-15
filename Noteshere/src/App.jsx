import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import UploadNote from './pages/UploadNote'
import ViewNote from './pages/ViewNote'
import './App.css'

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<UploadNote />} />
          <Route path="/note/:id" element={<ViewNote />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
