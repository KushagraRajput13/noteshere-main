import os
import uuid
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client

# Load .env from the same directory as this file (works regardless of current working dir)
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError(
        "Missing SUPABASE_URL or SUPABASE_KEY. Ensure your backend/.env contains valid values and that the server is restarted after changes."
    )

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(title="NotesHere API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://noteshere-main.web.app",
        "https://noteshere-main.firebaseapp.com",
        "https://noteshere-5db6e.web.app",
        "https://noteshere-5db6e.firebaseapp.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUCKET_NAME = "NotesHere"
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".gif", ".docx", ".doc"}


def get_file_extension(filename: str) -> str:
    return os.path.splitext(filename)[1].lower()


def get_public_url(file_path: str) -> str:
    # FIX 2: In Supabase Python SDK v2, get_public_url() returns a plain string directly.
    result = supabase.storage.from_(BUCKET_NAME).get_public_url(file_path)
    if isinstance(result, str) and result:
        return result
    raise ValueError(f"Failed to resolve public URL for path: {file_path}")


# ──────────────────────────── UPLOAD ────────────────────────────


@app.post("/api/notes/upload")
async def upload_note(
    title: str = Form(...),
    subject: str = Form(...),
    author: str = Form(...),
    description: str = Form(""),
    file: UploadFile = File(...),
):
    ext = get_file_extension(file.filename)
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    file_id = str(uuid.uuid4())
    storage_path = f"{file_id}{ext}"

    contents = await file.read()
    file_size = len(contents)

    # FIX 1 & 4: Wrap storage upload in try/except — SDK v2 raises exceptions instead of
    # returning a result with a `.error` attribute on failure.
    try:
        supabase.storage.from_(BUCKET_NAME).upload(
            storage_path,
            contents,
            file_options={"content-type": file.content_type},
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Storage upload failed: {str(e)}",
        )

    # FIX 2: get_public_url now cleanly returns a string or raises.
    try:
        file_url = get_public_url(storage_path)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Determine a human‑friendly file type label
    type_map = {
        ".pdf": "PDF",
        ".png": "Image",
        ".jpg": "Image",
        ".jpeg": "Image",
        ".gif": "Image",
        ".docx": "Word",
        ".doc": "Word",
    }
    file_type = type_map.get(ext, "Other")

    # Save metadata to Supabase DB (let the DB assign the numeric ID)
    note_data = {
        "title": title,
        "subject": subject,
        "author": author,
        "description": description,
        "file_name": file.filename,
        "file_url": file_url,
        "file_type": file_type,
        "file_size": file_size,
        "created_at": datetime.utcnow().isoformat(),
    }

    try:
        print(f"[UPLOAD] Inserting note into DB: {note_data['title']}")
        result = supabase.table("notes").insert(note_data).execute()
        print(f"[UPLOAD] DB insert result: {result}")
    except Exception as e:
        print(f"[UPLOAD] DB INSERT ERROR: {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Database insert failed: {str(e)}. This is likely an RLS policy issue — ensure the 'notes' table allows INSERT for the anon role, or use the service_role key.",
        )

    if not result.data:
        print("[UPLOAD] DB insert returned no data — possible RLS block")
        raise HTTPException(
            status_code=500,
            detail="Database insert returned no data. Check RLS policies on the 'notes' table in Supabase.",
        )

    return {"message": "Note uploaded successfully", "note": result.data[0]}


# ──────────────────────────── LIST ──────────────────────────────


@app.get("/api/notes")
async def list_notes(search: str = "", subject: str = ""):
    try:
        query = supabase.table("notes").select("*").order("created_at", desc=True)

        if search:
            query = query.or_(
                f"title.ilike.%{search}%,author.ilike.%{search}%,description.ilike.%{search}%"
            )

        if subject:
            query = query.eq("subject", subject)

        result = query.execute()
        print(f"[LIST] Fetched {len(result.data)} notes")
        return {"notes": result.data}
    except Exception as e:
        print(f"[LIST] ERROR fetching notes: {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch notes: {str(e)}",
        )


# ──────────────────────────── GET ONE ───────────────────────────


@app.get("/api/notes/{note_id}")
async def get_note(note_id: str):
    result = supabase.table("notes").select("*").eq("id", note_id).execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Note not found")

    return {"note": result.data[0]}


# ──────────────────────────── DELETE ────────────────────────────


@app.delete("/api/notes/{note_id}")
async def delete_note(note_id: str):
    # Get note to find the storage path
    result = supabase.table("notes").select("*").eq("id", note_id).execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Note not found")

    note = result.data[0]

    file_url = note.get("file_url")
    if not file_url or not isinstance(file_url, str):
        raise HTTPException(status_code=500, detail="Stored file URL is invalid")

    # FIX 3: Robustly extract the storage path by splitting on the bucket name,
    # so subfolder structures inside the bucket are preserved correctly.
    # e.g. ".../object/public/NotesHere/some-uuid.pdf" → "some-uuid.pdf"
    # e.g. ".../object/public/NotesHere/folder/some-uuid.pdf" → "folder/some-uuid.pdf"
    marker = f"/object/public/{BUCKET_NAME}/"
    if marker not in file_url:
        raise HTTPException(
            status_code=500,
            detail=f"Cannot parse storage path from URL: {file_url}",
        )
    storage_path = file_url.split(marker, 1)[1]

    # Delete from storage
    try:
        supabase.storage.from_(BUCKET_NAME).remove([storage_path])
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Storage delete failed: {str(e)}",
        )

    # Delete from DB
    supabase.table("notes").delete().eq("id", note_id).execute()

    return {"message": "Note deleted successfully"}


# ──────────────────────────── HEALTH ────────────────────────────


@app.get("/api/health")
async def health():
    return {"status": "ok"}