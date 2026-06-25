import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, ForeignKey, DateTime, Enum, Text
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    conversation_id = Column(String, ForeignKey("conversations.id"), index=True, nullable=False)
    sender_id = Column(String, ForeignKey("users.id"), nullable=False)
    body = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

# THIS is what separates seniors from juniors. 
# Don't put 'status' on the Message. In groups, different users have different read states.
class MessageDelivery(Base):
    __tablename__ = "message_deliveries"
    
    message_id = Column(String, ForeignKey("messages.id"), primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), primary_key=True)
    status = Column(Enum("sent", "delivered", "read"), default="sent")
    delivered_at = Column(DateTime, nullable=True)
    read_at = Column(DateTime, nullable=True)