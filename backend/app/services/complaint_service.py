from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
from app.models import Complaint, User, ComplaintStatus
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate
from app.services.audit_service import AuditService
import uuid

class ComplaintService:
    def __init__(self, db: Session):
        self.db = db
        self.audit_service = AuditService(db)
        self.complaint_model = Complaint
    
    def create_complaint(self, complaint_data: ComplaintCreate, user_id: str, ip_address: str) -> Complaint:
        complaint = Complaint(
            id=str(uuid.uuid4()),
            title=complaint_data.title,
            description=complaint_data.description,
            category=complaint_data.category,
            user_id=user_id,
            priority=complaint_data.priority,
            status=ComplaintStatus.FILED,
            sla_days=self._get_sla_days(complaint_data.category),
            filed_date=datetime.utcnow(),
            is_anonymous=complaint_data.is_anonymous,
            reopen_count=0
        )
        complaint.estimated_resolution_date = complaint.filed_date + timedelta(days=complaint.sla_days)
        
        self.db.add(complaint)
        self.db.commit()
        self.db.refresh(complaint)
        
        self.audit_service.log_action(
            user_id=user_id,
            action_type="CREATE",
            entity_type="complaint",
            entity_id=complaint.id,
            new_value={"status": complaint.status.value, "title": complaint.title},
            ip_address=ip_address
        )
        
        return complaint
    
    def _get_sla_days(self, category: str) -> int:
        sla_mapping = {
            "Infrastructure": 5,
            "Sanitation": 3,
            "Water Supply": 2,
            "Electricity": 1,
            "Roads": 7,
            "Public Safety": 1,
            "Others": 5
        }
        return sla_mapping.get(category, 5)
    
    def get_complaint(self, complaint_id: str) -> Optional[Complaint]:
        return self.db.query(Complaint).filter(Complaint.id == complaint_id).first()
    
    def get_user_complaints(self, user_id: str) -> List[Complaint]:
        return self.db.query(Complaint).filter(Complaint.user_id == user_id).all()
    
    def get_all_complaints(self) -> List[Complaint]:
        return self.db.query(Complaint).all()
    
    def get_assigned_complaints(self, mediator_id: str) -> List[Complaint]:
        return self.db.query(Complaint).filter(Complaint.assigned_mediator_id == mediator_id).all()
    
    def assign_mediator(self, complaint_id: str, mediator_id: str, assigned_by: str, ip_address: str) -> Optional[Complaint]:
        complaint = self.get_complaint(complaint_id)
        if not complaint:
            return None
        
        old_mediator = complaint.assigned_mediator_id
        complaint.assigned_mediator_id = mediator_id
        complaint.status = ComplaintStatus.ASSIGNED
        complaint.last_updated = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(complaint)
        
        self.audit_service.log_action(
            user_id=assigned_by,
            action_type="ASSIGN",
            entity_type="complaint",
            entity_id=complaint.id,
            previous_value={"mediator_id": old_mediator},
            new_value={"mediator_id": mediator_id},
            ip_address=ip_address
        )
        
        return complaint
    
    def update_status(self, complaint_id: str, status: str, user_id: str, ip_address: str, resolution_notes: Optional[str] = None, mediator_notes: Optional[str] = None, admin_message: Optional[str] = None) -> Optional[Complaint]:
        complaint = self.get_complaint(complaint_id)
        if not complaint:
            return None
        
        old_status = complaint.status
        
        if status == "Filed" and old_status in ["Resolved", "Closed"]:
            if complaint.reopen_count >= 1:
                return None
            complaint.reopen_count += 1
        
        complaint.status = status
        complaint.last_updated = datetime.utcnow()
        
        if resolution_notes:
            complaint.resolution_notes = resolution_notes
        if mediator_notes:
            complaint.mediator_notes = mediator_notes
        if admin_message:
            complaint.admin_message = admin_message
        
        if status == "Fake":
            user = self.db.query(User).filter(User.id == complaint.user_id).first()
            if user:
                user.is_active = False
                self.db.commit()
        
        self.db.commit()
        self.db.refresh(complaint)
        
        self.audit_service.log_action(
            user_id=user_id,
            action_type="STATUS_UPDATE",
            entity_type="complaint",
            entity_id=complaint.id,
            previous_value={"status": old_status.value if hasattr(old_status, 'value') else old_status},
            new_value={"status": status.value if hasattr(status, 'value') else status},
            ip_address=ip_address
        )
        
        return complaint
    
    def check_sla_breaches(self):
        now = datetime.utcnow()
        complaints = self.db.query(Complaint).filter(
            Complaint.status.in_([ComplaintStatus.FILED, ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS]),
            Complaint.estimated_resolution_date < now
        ).all()
        
        for complaint in complaints:
            if complaint.status != ComplaintStatus.DELAYED:
                complaint.status = ComplaintStatus.DELAYED
                complaint.escalation_level += 1
                complaint.last_updated = now
                
                self.audit_service.log_action(
                    user_id=None,
                    action_type="SLA_BREACH",
                    entity_type="complaint",
                    entity_id=complaint.id,
                    new_value={"escalation_level": complaint.escalation_level},
                    ip_address="system"
                )
        
        self.db.commit()
