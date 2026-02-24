from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime

class AuditLogResponse(BaseModel):
    id: str
    user_id: Optional[str]
    action_type: str
    entity_type: str
    entity_id: str
    previous_value: Optional[Any]
    new_value: Optional[Any]
    timestamp: datetime
    ip_address: Optional[str]
    
    class Config:
        from_attributes = True
