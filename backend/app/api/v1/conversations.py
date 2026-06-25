from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.services.conversation_service import (
    get_or_create_direct_conversation,
    create_group_conversation,
    get_user_conversations
)
from app.schemas.conversation import (
    CreateDirectConversationRequest,
    CreateGroupRequest,
    ConversationResponse
)

router = APIRouter(prefix="/conversations", tags=["Conversations"])

@router.post("/direct", response_model=ConversationResponse)
def create_direct(req: CreateDirectConversationRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = get_or_create_direct_conversation(db, current_user.id, req.contact_id)
    # Refetch to get the structured response
    return get_user_conversations(db, current_user.id)[0] # Simplified for brevity, we will query it properly in frontend

@router.post("/group", response_model=ConversationResponse)
def create_group(req: CreateGroupRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = create_group_conversation(db, current_user.id, req.title, req.member_ids)
    return get_user_conversations(db, current_user.id)[0]

@router.get("", response_model=list[ConversationResponse])
def list_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_user_conversations(db, current_user.id)