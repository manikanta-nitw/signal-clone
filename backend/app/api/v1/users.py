from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import UserPublic

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/search", response_model=list[UserPublic])
def search_users(query: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Search by phone or display name, exclude self
    users = db.query(User).filter(
        (User.phone.contains(query) | User.display_name.contains(query)),
        User.id != current_user.id
    ).limit(10).all()
    return users