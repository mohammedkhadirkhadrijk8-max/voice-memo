import os
import aiofiles
from datetime import datetime
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.models.note import Note
from app.models.assignment import Assignment
from app.services.transcription import transcription_service
from app.services.voice_commands import voice_commands_service
from app.services.ai_router import ai_router

router = APIRouter(prefix="/voice", tags=["voice"])

# Setup local upload directory
UPLOAD_DIR = "/Users/mohammedkhadirkhadrijk/voice memo/backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_voice_memo(
    file: UploadFile = File(...),
    title: str = Form("Voice Note"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Upload a voice memo file, transcribe it, run voice command extraction, 
    and automatically create a Note (and potentially assignments) if requested/detected.
    """
    # 1. Save uploaded file locally
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{current_user.id}_{timestamp}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await file.read()
        await out_file.write(content)
        
    # 2. Transcribe using Whisper API Service
    transcript = await transcription_service.transcribe_audio(file_path)
    
    # 3. Parse Voice Commands
    parsed_command = await voice_commands_service.parse_command(transcript)
    intent = parsed_command.get("intent")
    params = parsed_command.get("parameters", {})
    
    # Create the primary Note model for the voice upload
    db_note = Note(
        title=title,
        content=transcript,
        is_voice=True,
        audio_file_path=file_path,
        transcript=transcript,
        user_id=current_user.id
    )
    db.add(db_note)
    await db.flush()  # gets db_note.id
    
    action_taken = "Voice note saved."
    created_assignment = None
    
    # 4. Handle Voice Command intents automatically
    if intent == "create_assignment":
        # Create an assignment automatically linked to this voice note
        due_date_parsed = None
        if params.get("due_date"):
            try:
                due_date_parsed = datetime.strptime(params["due_date"], "%Y-%m-%d")
            except Exception:
                pass
                
        db_assignment = Assignment(
            title=params.get("title", "New Assignment"),
            description=params.get("description", f"Extracted from voice memo: {title}"),
            due_date=due_date_parsed,
            course=params.get("course"),
            note_id=db_note.id,
            user_id=current_user.id
        )
        db.add(db_assignment)
        action_taken = f"Voice note saved and automatically created assignment: '{db_assignment.title}'."
        created_assignment = {
            "title": db_assignment.title,
            "course": db_assignment.course,
            "due_date": params.get("due_date"),
        }
    
    elif intent == "create_note":
        # Update current note with parsed parameters if cleaner
        db_note.title = params.get("title", db_note.title)
        db_note.content = params.get("content", db_note.content)
        action_taken = f"Voice note saved and updated with title: '{db_note.title}'."

    await db.commit()
    await db.refresh(db_note)
    
    return {
        "message": action_taken,
        "note": {
            "id": db_note.id,
            "title": db_note.title,
            "transcript": db_note.transcript,
            "audio_file_path": db_note.audio_file_path
        },
        "voice_command": {
            "intent": intent,
            "parameters": params
        },
        "created_assignment": created_assignment
    }
