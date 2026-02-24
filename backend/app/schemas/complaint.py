from pydantic import BaseModel, field_serializer
from typing import Optional
from datetime import datetime
from app.models.complaint import ComplaintStatus, ComplaintPriority

class ComplaintCreate(BaseModel):
    title: str
    description: str
    category: str
    priority: Optional[ComplaintPriority] = ComplaintPriority.MEDIUM
    is_anonymous: bool = False

class ComplaintUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[ComplaintPriority] = None
    status: Optional[ComplaintStatus] = None
    resolution_notes: Optional[str] = None

class ComplaintAssign(BaseModel):
    mediator_id: str

class ComplaintStatusUpdate(BaseModel):
    status: str
    resolution_notes: Optional[str] = None
    mediator_notes: Optional[str] = None
    admin_message: Optional[str] = None

class ComplaintResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    user_id: str
    assigned_mediator_id: Optional[str]
    authority_position: Optional[str]
    status: str
    priority: str
    sla_days: int
    filed_date: datetime
    estimated_resolution_date: Optional[datetime]
    last_updated: datetime
    escalation_level: int
    resolution_notes: Optional[str]
    mediator_notes: Optional[str]
    admin_message: Optional[str]
    is_anonymous: bool
    reopen_count: int
    requires_approval: bool
    approved_by: Optional[str]
    approved_at: Optional[datetime]
    
    @field_serializer('status')
    def serialize_status(self, status):
        return status.value if hasattr(status, 'value') else str(status)
    
    @field_serializer('priority')
    def serialize_priority(self, priority):
        return priority.value if hasattr(priority, 'value') else str(priority)
    
    class Config:
        from_attributes = True
