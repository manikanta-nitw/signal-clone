from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.conversation import Conversation, ConversationMember
from app.models.message import Message, MessageDelivery
from app.schemas.message import SendMessageRequest, MessageResponse

router = APIRouter(prefix="/messages", tags=["Messages"])

@router.post("/{conversation_id}", response_model=MessageResponse)
def send_message(conversation_id: str, req: SendMessageRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verify user is part of this conversation
    member = db.query(ConversationMember).filter(
        ConversationMember.conversation_id == conversation_id,
        ConversationMember.user_id == current_user.id
    ).first()
    if not member:
        raise HTTPException(status_code=403, detail="Not a member of this conversation")

    # Create message
    msg = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        body=req.body
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    # Create delivery records for all OTHER members
    other_members = db.query(ConversationMember).filter(
        ConversationMember.conversation_id == conversation_id,
        ConversationMember.user_id != current_user.id
    ).all()

    for m in other_members:
        delivery = MessageDelivery(
            message_id=msg.id,
            user_id=m.user_id,
            status="sent"
        )
        db.add(delivery)
    db.commit()

    return msg

@router.get("/{conversation_id}", response_model=list[MessageResponse])
def get_messages(conversation_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verify membership
    member = db.query(ConversationMember).filter(
        ConversationMember.conversation_id == conversation_id,
        ConversationMember.user_id == current_user.id
    ).first()
    if not member:
        raise HTTPException(status_code=403, detail="Not a member of this conversation")

    # Get messages
    messages = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at.asc()).all()

    # Attach status for the current user
    result = []
    for msg in messages:
        status = "read" # Default for own messages
        if msg.sender_id != current_user.id:
            delivery = db.query(MessageDelivery).filter(
                MessageDelivery.message_id == msg.id,
                MessageDelivery.user_id == current_user.id
            ).first()
            status = delivery.status if delivery else "sent"
        
        msg_dict = {
            "id": msg.id,
            "conversation_id": msg.conversation_id,
            "sender_id": msg.sender_id,
            "body": msg.body,
            "created_at": msg.created_at,
            "status": status
        }
        result.append(msg_dict)
    
    return result