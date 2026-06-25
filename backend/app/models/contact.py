from sqlalchemy import Column, String, ForeignKey, DateTime
from datetime import datetime, timezone
from app.database import Base

class Contact(Base):
    __tablename__ = "contacts"
    
    owner_id = Column(String, ForeignKey("users.id"), primary_key=True)
    contact_id = Column(String, ForeignKey("users.id"), primary_key=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))