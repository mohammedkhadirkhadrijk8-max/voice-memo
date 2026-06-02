from pydantic import BaseModel, ConfigDict
from typing import List, Dict, Any, Optional
from datetime import datetime

class MessageSchema(BaseModel):
    role: str  # "user" or "assistant" or "system"
    content: str

class ConversationBase(BaseModel):
    title: str = "New Conversation"

class ConversationCreate(ConversationBase):
    pass

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    messages: Optional[List[Dict[str, Any]]] = None

class ConversationOut(ConversationBase):
    id: int
    user_id: int
    messages: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ChatMessageInput(BaseModel):
    message: str
    provider: Optional[str] = None  # to override default provider if needed
