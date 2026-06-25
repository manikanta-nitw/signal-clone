from pydantic import BaseModel
from datetime import datetime

class SendMessageRequest(BaseModel):
    body: str

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    sender_id: str
    body: str
    created_at: datetime
    status: str = "sent" # sent, delivered, read

    class Config:
        from_attributes = True