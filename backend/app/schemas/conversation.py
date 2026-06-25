from pydantic import BaseModel
from datetime import datetime
from app.schemas.auth import UserPublic

class CreateDirectConversationRequest(BaseModel):
    contact_id: str

class CreateGroupRequest(BaseModel):
    title: str
    member_ids: list[str]

class MemberResponse(BaseModel):
    user: UserPublic
    role: str
    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: str
    type: str
    title: str | None
    members: list[MemberResponse]
    last_message: dict | None = None
    unread_count: int = 0

    class Config:
        from_attributes = True