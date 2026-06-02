from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.models.conversation import Conversation
from app.schemas.conversation import ConversationOut, ConversationCreate, ChatMessageInput
from app.services.ai_router import ai_router

router = APIRouter(prefix="/chat", tags=["chat"])

@router.post("/", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    conv_in: ConversationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Start a new learning/study conversation session."""
    db_conv = Conversation(
        title=conv_in.title,
        messages=[],
        user_id=current_user.id
    )
    db.add(db_conv)
    await db.commit()
    await db.refresh(db_conv)
    return db_conv

@router.get("/", response_model=List[ConversationOut])
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve history of all chat conversations for the student."""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()

@router.get("/{conversation_id}", response_model=ConversationOut)
async def get_conversation(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get full message log of a chat session."""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    )
    conv = result.scalars().first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv

@router.post("/{conversation_id}/message", response_model=ConversationOut)
async def send_message_to_chat(
    conversation_id: int,
    message_input: ChatMessageInput,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Send a message to a chat session, retrieve AI response using selected or default 
    provider via AIRouter, and update conversation message log.
    """
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id, Conversation.user_id == current_user.id)
    )
    conv = result.scalars().first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # Append user message
    updated_messages = list(conv.messages)
    updated_messages.append({"role": "user", "content": message_input.message})
    
    system_instruction = (
        "You are an empathetic, highly intelligent AI academic peer and tutor assistant.\n"
        "Your goal is to help students grasp concepts clearly, solve practice problems, "
        "and provide study strategies. Keep responses clear, helpful, structured and positive."
    )
    
    # Generate response
    ai_response = await ai_router.generate_response(
        messages=updated_messages,
        provider=message_input.provider,
        system_instruction=system_instruction
    )
    
    # Append AI assistant response
    updated_messages.append({"role": "assistant", "content": ai_response})
    
    # Update DB model attributes
    conv.messages = updated_messages
    await db.commit()
    await db.refresh(conv)
    
    return conv
