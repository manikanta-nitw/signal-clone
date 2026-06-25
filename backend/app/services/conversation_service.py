from sqlalchemy.orm import Session
from app.models.conversation import Conversation, ConversationMember
from app.models.message import Message, MessageDelivery
from app.models.user import User
from fastapi import HTTPException

def get_or_create_direct_conversation(db: Session, user_a_id: str, user_b_id: str) -> Conversation:
    # Check if conversation already exists between these two users
    stmt = (
        db.query(ConversationMember.conversation_id)
        .filter(ConversationMember.user_id == user_a_id)
        .intersect(
            db.query(ConversationMember.conversation_id)
            .filter(ConversationMember.user_id == user_b_id)
        )
    )
    existing_conv_id = stmt.first()

    if existing_conv_id:
        conv = db.query(Conversation).filter(Conversation.id == existing_conv_id[0]).first()
        if conv and conv.type == "direct":
            return conv

    # Create new direct conversation
    new_conv = Conversation(type="direct", created_by=user_a_id)
    db.add(new_conv)
    db.commit()
    db.refresh(new_conv)

    # Add both users as members
    db.add(ConversationMember(conversation_id=new_conv.id, user_id=user_a_id, role="member"))
    db.add(ConversationMember(conversation_id=new_conv.id, user_id=user_b_id, role="member"))
    db.commit()
    
    return new_conv

def create_group_conversation(db: Session, creator_id: str, title: str, member_ids: list[str]) -> Conversation:
    new_conv = Conversation(type="group", title=title, created_by=creator_id)
    db.add(new_conv)
    db.commit()
    db.refresh(new_conv)

    # Add creator as admin
    db.add(ConversationMember(conversation_id=new_conv.id, user_id=creator_id, role="admin"))
    
    # Add members
    for m_id in member_ids:
        if m_id != creator_id:
            db.add(ConversationMember(conversation_id=new_conv.id, user_id=m_id, role="member"))
    db.commit()
    
    return new_conv

def get_user_conversations(db: Session, user_id: str):
    # Returns conversations with unread count and last message
    conversations = db.query(Conversation).join(
        ConversationMember, ConversationMember.conversation_id == Conversation.id
    ).filter(ConversationMember.user_id == user_id).all()

    result = []
    for conv in conversations:
        # Get last message
        last_msg = db.query(Message).filter(
            Message.conversation_id == conv.id
        ).order_by(Message.created_at.desc()).first()

        # Get unread count
        last_read_msg_id = db.query(ConversationMember.last_read_message_id).filter(
            ConversationMember.conversation_id == conv.id,
            ConversationMember.user_id == user_id
        ).scalar()
        
        unread_query = db.query(MessageDelivery).join(
            Message, Message.id == MessageDelivery.message_id
        ).filter(
            Message.conversation_id == conv.id,
            MessageDelivery.user_id == user_id,
            MessageDelivery.status != "read"
        )
        if last_read_msg_id:
            unread_query = unread_query.filter(Message.id > last_read_msg_id)
        
        unread_count = unread_query.count()

        conv_dict = {
            "id": conv.id,
            "type": conv.type,
            "title": conv.title,
            "members": [{"user": m.user, "role": m.role} for m in conv.members],
            "last_message": {
                "id": last_msg.id,
                "body": last_msg.body,
                "sender_id": last_msg.sender_id,
                "created_at": last_msg.created_at.isoformat()
            } if last_msg else None,
            "unread_count": unread_count
        }
        result.append(conv_dict)
    return result