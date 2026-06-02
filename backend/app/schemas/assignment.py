from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class AssignmentBase(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: str = "pending"  # pending, completed, overdue
    course: Optional[str] = None

class AssignmentCreate(AssignmentBase):
    note_id: Optional[int] = None

class AssignmentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: Optional[str] = None
    course: Optional[str] = None
    note_id: Optional[int] = None

class AssignmentOut(AssignmentBase):
    id: int
    user_id: int
    note_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
