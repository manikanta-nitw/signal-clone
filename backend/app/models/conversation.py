import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, ForeignKey, DateTime, Enum
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    type = Column(Enum("direct", "group"), nullable=False)
    title = Column(String, nullable=True) # Only for groups
    created_by = Column(String, ForeignKey("users.id"))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class ConversationMember(Base):
    __tablename__ = "conversation_members"
    
    conversation_id = Column(String, ForeignKey("conversations.id"), primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), primary_key=True)
    role = Column(Enum("member", "admin"), default="member")
    last_read_message_id = Column(String, ForeignKey("messages.id"), nullable=True)
    joined_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))