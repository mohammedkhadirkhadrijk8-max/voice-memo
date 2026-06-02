from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.models.assignment import Assignment
from app.models.note import Note
from app.schemas.assignment import AssignmentCreate, AssignmentUpdate, AssignmentOut
from app.services.ai_router import ai_router

router = APIRouter(prefix="/assignments", tags=["assignments"])

@router.post("/", response_model=AssignmentOut, status_code=status.HTTP_201_CREATED)
async def create_assignment(
    assign_in: AssignmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Manually add an assignment."""
    db_assign = Assignment(**assign_in.model_dump(), user_id=current_user.id)
    db.add(db_assign)
    await db.commit()
    await db.refresh(db_assign)
    return db_assign

@router.get("/", response_model=List[AssignmentOut])
async def list_assignments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve all assignments for the student."""
    result = await db.execute(
        select(Assignment)
        .where(Assignment.user_id == current_user.id)
        .order_by(Assignment.due_date.asc())
    )
    return result.scalars().all()

@router.get("/{assignment_id}", response_model=AssignmentOut)
async def get_assignment(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve details of a specific assignment."""
    result = await db.execute(
        select(Assignment)
        .where(Assignment.id == assignment_id, Assignment.user_id == current_user.id)
    )
    assign = result.scalars().first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return assign

@router.put("/{assignment_id}", response_model=AssignmentOut)
async def update_assignment(
    assignment_id: int,
    assign_in: AssignmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update details or completion status of an assignment."""
    result = await db.execute(
        select(Assignment)
        .where(Assignment.id == assignment_id, Assignment.user_id == current_user.id)
    )
    assign = result.scalars().first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
        
    for key, val in assign_in.model_dump(exclude_unset=True).items():
        setattr(assign, key, val)
        
    await db.commit()
    await db.refresh(assign)
    return assign

@router.delete("/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_assignment(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete an assignment."""
    result = await db.execute(
        select(Assignment)
        .where(Assignment.id == assignment_id, Assignment.user_id == current_user.id)
    )
    assign = result.scalars().first()
    if not assign:
        raise HTTPException(status_code=404, detail="Assignment not found")
        
    await db.delete(assign)
    await db.commit()
    return None

@router.post("/extract-from-note/{note_id}", response_model=List[AssignmentOut])
async def extract_assignments_from_note(
    note_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Trigger the Assignment Agent on a specific note/transcript to identify tasks, 
    estimate deadlines, assign subjects/courses, and automatically register them.
    """
    result = await db.execute(select(Note).where(Note.id == note_id, Note.user_id == current_user.id))
    note = result.scalars().first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    source_content = note.transcript or note.content
    if not source_content:
        raise HTTPException(status_code=400, detail="Note has no content to parse assignments from")
        
    extracted = await ai_router.extract_assignments(source_content)
    created_assignments = []
    
    for item in extracted:
        due_date = None
        if item.get("due_date"):
            try:
                due_date = datetime.strptime(item["due_date"], "%Y-%m-%d")
            except Exception:
                pass
                
        db_assign = Assignment(
            title=item.get("title", "New Assignment"),
            description=item.get("description"),
            due_date=due_date,
            course=item.get("course"),
            note_id=note.id,
            user_id=current_user.id
        )
        db.add(db_assign)
        created_assignments.append(db_assign)
        
    if created_assignments:
        await db.commit()
        for item in created_assignments:
            await db.refresh(item)
            
    return created_assignments
