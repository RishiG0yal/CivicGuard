from sqlalchemy import Column, String, Text, DateTime, Boolean
from datetime import datetime
import uuid
from app.core.database import Base

class SupportMessage(Base):
    __tablename__ = "support_messages"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False)
    user_email = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    admin_reply = Column(Text)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    replied_at = Column(DateTime)
