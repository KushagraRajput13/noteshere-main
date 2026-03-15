# 📝 NotesHere — Beginner's Project Overview

> Everything you need to memorize to confidently explain this project in a viva, interview, or presentation.

---

## 1. Core Idea (One-Liner)

**NotesHere** is a **Student Notes Sharing Web Application** that allows students to **upload, browse, search, download, and delete** study notes (PDF, Image, Word) organized by subject.

---

## 2. Problem Statement

> Students often struggle to find and share quality study materials efficiently. Notes remain scattered across personal devices with no centralized platform for sharing and discovering them.

**NotesHere solves this** by providing a clean, centralized web platform where students can:
- **Upload** their notes (PDF, Images, Word documents)
- **Browse & Search** notes shared by other students
- **Filter** notes by subject (Maths, Physics, Chemistry, etc.)
- **Download** notes for offline study
- **Delete** their uploaded notes

---

## 3. Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React.js (v19) | UI library for building interactive components |
| **Build Tool** | Vite (v7) | Fast development server & build tool |
| **Routing** | React Router DOM (v7) | Client-side navigation between pages |
| **HTTP Client** | Axios | Making API requests from frontend to backend |
| **Icons** | React Icons (Feather Icons) | UI icons throughout the app |
| **Backend** | FastAPI (Python) | REST API framework for handling requests |
| **ASGI Server** | Uvicorn | Runs the FastAPI server |
| **Database** | Supabase (PostgreSQL) | Cloud-hosted database storing notes metadata |
| **File Storage** | Supabase Storage | Cloud storage for uploaded note files |
| **Environment** | python-dotenv | Loads secrets (API keys) from [.env](file:///e:/ccmp/Noteshere/backend/.env) file |

---

## 4. Project Architecture

```
┌──────────────────────────┐         ┌───────────────────────┐
│     FRONTEND (React)     │  HTTP   │   BACKEND (FastAPI)   │
│  localhost:5173 (Vite)   │ ──────► │   localhost:8000      │
│                          │  Axios  │                       │
│  Pages:                  │         │  Endpoints:           │
│  • Home (browse/search)  │         │  • POST /upload       │
│  • UploadNote (form)     │         │  • GET  /notes        │
│  • ViewNote (details)    │         │  • GET  /notes/{id}   │
│                          │         │  • DELETE /notes/{id}  │
│  Components:             │         │  • GET  /health       │
│  • Navbar                │         │                       │
│  • NoteCard              │         └──────────┬────────────┘
└──────────────────────────┘                    │
                                                │ Supabase SDK
                                                ▼
                                    ┌───────────────────────┐
                                    │     SUPABASE (Cloud)   │
                                    │  • PostgreSQL Database │
                                    │    (notes table)       │
                                    │  • Storage Bucket      │
                                    │    (notes-files)       │
                                    └───────────────────────┘
```

---

## 5. Key Features to Remember

| # | Feature | How it Works |
|---|---------|-------------|
| 1 | **Upload Notes** | User fills a form (title, subject, author, file) → Frontend sends `FormData` via Axios → Backend uploads file to Supabase Storage → Saves metadata in Supabase DB |
| 2 | **Browse Notes** | Home page fetches all notes sorted by newest first from DB → Displays as a card grid |
| 3 | **Search** | User types keywords → API filters by title, author, or description using `ilike` (case-insensitive) |
| 4 | **Filter by Subject** | Subject chips (Math, Physics, etc.) → API filters using `eq` on the subject column |
| 5 | **View Note** | Click a card → Navigate to `/note/:id` → Fetch note details → Show inline preview for PDFs/Images |
| 6 | **Download** | Direct link to Supabase public URL → Opens/downloads the file |
| 7 | **Delete Note** | Removes file from Supabase Storage **and** deletes the DB row |

---

## 6. Frontend Structure (React + Vite)

### Pages (3 pages)
| Page | File | Route | What it Does |
|------|------|-------|-------------|
| **Home** | [Home.jsx](file:///e:/ccmp/Noteshere/src/pages/Home.jsx) | `/` | Hero section + search bar + subject filter chips + notes grid |
| **Upload** | [UploadNote.jsx](file:///e:/ccmp/Noteshere/src/pages/UploadNote.jsx) | `/upload` | Drag-and-drop file upload form with validation |
| **View** | [ViewNote.jsx](file:///e:/ccmp/Noteshere/src/pages/ViewNote.jsx) | `/note/:id` | Full note details + PDF/image preview + download/delete buttons |

### Components (2 reusable)
| Component | Purpose |
|-----------|---------|
| **Navbar** | App navigation bar with logo and "Upload" link |
| **NoteCard** | Card displaying a note's title, subject, author, type, and date |

### API Layer
| File | Purpose |
|------|---------|
| [src/api/notes.js](file:///e:/ccmp/Noteshere/src/api/notes.js) | Centralized Axios wrapper with 4 functions: [fetchNotes()](file:///e:/ccmp/Noteshere/src/api/notes.js#9-16), [fetchNoteById()](file:///e:/ccmp/Noteshere/src/api/notes.js#17-21), [uploadNote()](file:///e:/ccmp/Noteshere/src/api/notes.js#22-28), [deleteNote()](file:///e:/ccmp/Noteshere/src/api/notes.js#29-33) |

---

## 7. Backend Structure (FastAPI + Python)

### Single file: [main.py](file:///e:/ccmp/Noteshere/backend/main.py) (172 lines)

| Section | What it Does |
|---------|-------------|
| **Setup** | Loads [.env](file:///e:/ccmp/Noteshere/backend/.env) vars, creates Supabase client, configures CORS |
| **POST `/api/notes/upload`** | Validates file type → Uploads binary to Supabase Storage → Inserts metadata row into [notes](file:///e:/ccmp/Noteshere/backend/main.py#111-125) table |
| **GET `/api/notes`** | Lists all notes with optional `search` (ilike) and `subject` (eq) filters |
| **GET `/api/notes/{id}`** | Returns a single note by UUID |
| **DELETE `/api/notes/{id}`** | Deletes file from Storage + deletes DB row |
| **GET `/api/health`** | Health check endpoint returning `{"status": "ok"}` |

### Supabase DB Table: [notes](file:///e:/ccmp/Noteshere/backend/main.py#111-125)

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (generated by backend) |
| `title` | Text | Note title |
| `subject` | Text | Subject category |
| `author` | Text | Uploader's name |
| `description` | Text | Optional description |
| `file_name` | Text | Original file name |
| `file_url` | Text | Supabase Storage public URL |
| `file_type` | Text | "PDF", "Image", or "Word" |
| `file_size` | Integer | File size in bytes |
| `created_at` | Timestamp | Upload timestamp |

---

## 8. How the Upload Flow Works (Step by Step)

This is the most important flow to explain:

```
1. User fills the form → Title, Subject, Author, Description, File
2. Frontend validates → File type (PDF/Image/Word) + size (≤ 10MB)
3. Axios sends POST → multipart/form-data to /api/notes/upload
4. FastAPI receives → Reads file bytes, generates UUID
5. Upload to Storage → supabase.storage.upload(uuid + ext, bytes)
6. Get public URL → supabase.storage.get_public_url(path)
7. Insert to DB → supabase.table("notes").insert(metadata)
8. Return success → Frontend shows ✓ and redirects to home
```

---

## 9. Important Concepts Used

| Concept | Where Used | Quick Explanation |
|---------|-----------|------------------|
| **REST API** | Backend | Standard HTTP methods (GET, POST, DELETE) for data operations |
| **CORS** | Backend middleware | Allows frontend (port 5173) to call backend (port 8000) |
| **UUID** | File naming | Universally unique IDs prevent file name collisions |
| **FormData** | Upload form | JavaScript API for sending files via HTTP |
| **multipart/form-data** | Upload endpoint | HTTP content type for file uploads |
| **React Hooks** | All pages | `useState` for state, `useEffect` for data fetching |
| **React Router** | [App.jsx](file:///e:/ccmp/Noteshere/src/App.jsx) | `useParams` for note ID, `useNavigate` for redirects |
| **Supabase SDK** | Backend | Python client for database queries and storage operations |
| **Environment Variables** | [.env](file:///e:/ccmp/Noteshere/backend/.env) file | Keeps API keys/URLs secret and out of source code |
| **Skeleton Loading** | Home & View pages | Placeholder UI shown while data loads |

---

## 10. How to Run the Project

```bash
# Frontend (Terminal 1)
cd Noteshere
npm install
npm run dev           # → http://localhost:5173

# Backend (Terminal 2)
cd Noteshere/backend
pip install -r requirements.txt
uvicorn main:app --reload   # → http://localhost:8000
```

---

## 11. Quick Viva Q&A

**Q: What is the purpose of your project?**
> NotesHere is a student notes sharing platform where students can upload, browse, search, and download study materials organized by subject.

**Q: Why did you choose React for frontend?**
> React provides a component-based architecture, making it easy to build reusable UI elements like NoteCard and Navbar. It also has a rich ecosystem with libraries like React Router for navigation and Axios for API calls.

**Q: Why FastAPI for backend?**
> FastAPI is a modern, high-performance Python framework that supports async operations, automatic API documentation (Swagger UI at `/docs`), and has built-in data validation. It's also beginner-friendly.

**Q: Why Supabase instead of a local database?**
> Supabase provides a cloud-hosted PostgreSQL database and file storage in one platform, eliminating the need to set up and manage a separate database server and file storage system. It also provides a Python SDK for easy integration.

**Q: How do you handle file uploads?**
> The frontend sends the file as `multipart/form-data` using Axios. The backend reads the file bytes, generates a unique UUID filename, uploads it to Supabase Storage, gets the public URL, and saves the metadata in the database.

**Q: How does search work?**
> The backend uses Supabase's `ilike` operator (case-insensitive LIKE) to search across the title, author, and description columns simultaneously using an `OR` query.

**Q: What file types are supported?**
> PDF (.pdf), Images (.png, .jpg, .jpeg, .gif), and Word documents (.doc, .docx). The max file size is 10MB.

**Q: What is CORS and why do you need it?**
> CORS (Cross-Origin Resource Sharing) is a security mechanism. Since the frontend runs on port 5173 and the backend on port 8000, they are different origins. CORS middleware in FastAPI allows the frontend to make requests to the backend.
