from sqlalchemy.orm import Session
from typing import Optional, Any, List
from datetime import datetime
from app.models import AuditLog
import uuid

class AuditService:
    def __init__(self, db: Session):
        self.db = db
    
    def log_action(
        self,
        action_type: str,
        entity_type: str,
        entity_id: str,
        user_id: Optional[str] = None,
        previous_value: Optional[Any] = None,
        new_value: Optional[Any] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> AuditLog:
        audit_log = AuditLog(
            id=str(uuid.uuid4()),
            user_id=user_id,
            action_type=action_type,
            entity_type=entity_type,
            entity_id=entity_id,
            previous_value=previous_value,
            new_value=new_value,
            ip_address=ip_address,
            user_agent=user_agent,
            timestamp=datetime.utcnow()
        )
        self.db.add(audit_log)
        self.db.commit()
        return audit_log
    
    def get_logs_by_user(self, user_id: str) -> List[AuditLog]:
        return self.db.query(AuditLog).filter(AuditLog.user_id == user_id).order_by(AuditLog.timestamp.desc()).all()
    
    def get_logs_by_entity(self, entity_type: str, entity_id: str) -> List[AuditLog]:
        return self.db.query(AuditLog).filter(
            AuditLog.entity_type == entity_type,
            AuditLog.entity_id == entity_id
        ).order_by(AuditLog.timestamp.desc()).all()
    
    def get_all_logs(self, limit: int = 100) -> List[AuditLog]:
        return self.db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(limit).all()
