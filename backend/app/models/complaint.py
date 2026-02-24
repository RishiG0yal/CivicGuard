from sqlalchemy import Column, String, Text, ForeignKey, DateTime, Integer, Enum, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from app.core.database import Base

class ComplaintStatus(str, enum.Enum):
    FILED = "Filed"
    ASSIGNED = "Assigned"
    IN_PROGRESS = "In Progress"
    PENDING_VERIFICATION = "Pending Verification"
    RESOLVED = "Resolved"
    CLOSED = "Closed"
    DELAYED = "Delayed"
    ESCALATED = "Escalated"
    FAKE = "Fake"

class ComplaintPriority(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"

class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    assigned_mediator_id = Column(String, ForeignKey("users.id"), nullable=True)
    authority_position = Column(String)
    status = Column(Enum(ComplaintStatus), default=ComplaintStatus.FILED, nullable=False)
    priority = Column(Enum(ComplaintPriority), default=ComplaintPriority.MEDIUM, nullable=False)
    sla_days = Column(Integer, default=3)
    filed_date = Column(DateTime, default=datetime.utcnow)
    estimated_resolution_date = Column(DateTime)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    escalation_level = Column(Integer, default=0)
    resolution_notes = Column(Text)
    mediator_notes = Column(Text)
    admin_message = Column(Text)
    is_anonymous = Column(Boolean, default=False)
    reopen_count = Column(Integer, default=0)
    requires_approval = Column(Boolean, default=False)
    approved_by = Column(String)
    approved_at = Column(DateTime)
    
    user = relationship("User", back_populates="complaints", foreign_keys=[user_id])
    assigned_mediator = relationship("User", back_populates="assigned_complaints", foreign_keys=[assigned_mediator_id])
