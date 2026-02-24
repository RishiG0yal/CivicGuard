from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.audit import AuditLogResponse
from app.services.audit_service import AuditService
from app.middleware.auth import permission_required
from app.models import User

router = APIRouter(prefix="/audit", tags=["Audit Logs"])

@router.get("/logs", response_model=List[AuditLogResponse], dependencies=[Depends(permission_required("view_audit_logs"))])
def get_all_audit_logs(db: Session = Depends(get_db)):
    audit_service = AuditService(db)
    logs = audit_service.get_all_logs(limit=200)
    return logs

@router.get("/logs/user/{user_id}", response_model=List[AuditLogResponse], dependencies=[Depends(permission_required("view_audit_logs"))])
def get_user_audit_logs(user_id: str, db: Session = Depends(get_db)):
    audit_service = AuditService(db)
    logs = audit_service.get_logs_by_user(user_id)
    return logs

@router.get("/logs/entity/{entity_type}/{entity_id}", response_model=List[AuditLogResponse], dependencies=[Depends(permission_required("view_audit_logs"))])
def get_entity_audit_logs(entity_type: str, entity_id: str, db: Session = Depends(get_db)):
    audit_service = AuditService(db)
    logs = audit_service.get_logs_by_entity(entity_type, entity_id)
    return logs
