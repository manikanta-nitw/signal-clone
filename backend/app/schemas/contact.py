from pydantic import BaseModel
from app.schemas.auth import UserPublic

class ContactResponse(BaseModel):
    contact: UserPublic
    class Config:
        from_attributes = True

class AddContactRequest(BaseModel):
    contact_phone: str