from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.contact import Contact
from app.schemas.contact import ContactResponse, AddContactRequest
from app.schemas.auth import UserPublic

router = APIRouter(prefix="/contacts", tags=["Contacts"])

@router.post("", response_model=ContactResponse)
def add_contact(req: AddContactRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contact_user = db.query(User).filter(User.phone == req.contact_phone).first()
    if not contact_user:
        raise HTTPException(status_code=404, detail="User with this phone number not found")
    
    if contact_user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot add yourself as a contact")
    
    # Check if already contacts
    existing = db.query(Contact).filter(
        Contact.owner_id == current_user.id,
        Contact.contact_id == contact_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already in contacts")
    
    new_contact = Contact(owner_id=current_user.id, contact_id=contact_user.id)
    db.add(new_contact)
    db.commit()
    
    return {"contact": contact_user}

@router.get("", response_model=list[UserPublic])
def list_contacts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contacts = db.query(User).join(Contact, Contact.contact_id == User.id).filter(
        Contact.owner_id == current_user.id
    ).all()
    return contacts