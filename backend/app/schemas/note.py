from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class NoteBase(BaseModel):
    title: str = "Untitled Note"
    content: Optional[str] = ""

class NoteCreate(NoteBase):
    is_voice: bool = False
    audio_file_path: Optional[str] = None
    transcript: Optional[str] = None

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    transcript: Optional[str] = None

class NoteOut(NoteBase):
    id: int
    user_id: int
    is_voice: bool
    audio_file_path: Optional[str] = None
    transcript: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
