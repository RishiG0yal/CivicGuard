from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.complaint import ComplaintCreate, ComplaintResponse, ComplaintAssign, ComplaintStatusUpdate
from app.services.complaint_service import ComplaintService
from app.middleware.auth import get_current_user, permission_required, get_client_ip
from app.models import User

router = APIRouter(prefix="/complaints", tags=["Complaints"])

@router.post("", response_model=ComplaintResponse, dependencies=[Depends(permission_required("create_complaint"))])
def create_complaint(
    complaint_data: ComplaintCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaint = complaint_service.create_complaint(
        complaint_data,
        current_user.id,
        get_client_ip(request)
    )
    return complaint

@router.get("/my-complaints", response_model=List[ComplaintResponse])
def get_my_complaints(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaints = complaint_service.get_user_complaints(current_user.id)
    return complaints

@router.get("/assigned", response_model=List[ComplaintResponse], dependencies=[Depends(permission_required("view_assigned_complaints"))])
def get_assigned_complaints(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.services.permission_service import PermissionService
    complaint_service = ComplaintService(db)
    perm_service = PermissionService(db)
    
    if perm_service.has_permission(current_user.id, "view_all_complaints"):
        complaints = complaint_service.get_all_complaints()
    else:
        complaints = complaint_service.get_assigned_complaints(current_user.id)
    
    can_view_identity = perm_service.has_permission(current_user.id, "view_anonymous_identity")
    
    if not can_view_identity:
        for complaint in complaints:
            if complaint.is_anonymous is True:
                complaint.user_id = "anonymous"
    
    return complaints

@router.get("/all", response_model=List[ComplaintResponse], dependencies=[Depends(permission_required("view_all_complaints"))])
def get_all_complaints(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.services.permission_service import PermissionService
    complaint_service = ComplaintService(db)
    complaints = complaint_service.get_all_complaints()
    
    perm_service = PermissionService(db)
    can_view_identity = perm_service.has_permission(current_user.id, "view_anonymous_identity")
    
    if not can_view_identity:
        for complaint in complaints:
            if complaint.is_anonymous is True:
                complaint.user_id = "anonymous"
    
    return complaints

@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaint = complaint_service.get_complaint(complaint_id)
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    from app.services.permission_service import PermissionService
    permission_service = PermissionService(db)
    
    if complaint.user_id != current_user.id and not permission_service.has_permission(current_user.id, "view_all_complaints"):
        raise HTTPException(status_code=403, detail="Access denied")
    
    return complaint

@router.post("/{complaint_id}/assign", response_model=ComplaintResponse, dependencies=[Depends(permission_required("assign_mediator"))])
def assign_complaint(
    complaint_id: str,
    assign_data: ComplaintAssign,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaint = complaint_service.assign_mediator(
        complaint_id,
        assign_data.mediator_id,
        current_user.id,
        get_client_ip(request)
    )
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return complaint

@router.patch("/{complaint_id}/status", response_model=ComplaintResponse)
def update_complaint_status(
    complaint_id: str,
    status_data: ComplaintStatusUpdate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    
    complaint = db.query(complaint_service.complaint_model).filter_by(id=complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    is_owner = complaint.user_id == current_user.id
    is_reopening = status_data.status == "Filed" and complaint.status in ["Resolved", "Closed"]
    
    if not (is_owner and is_reopening):
        from app.services.permission_service import PermissionService
        perm_service = PermissionService(db)
        if not perm_service.has_permission(current_user.id, "update_complaint_status"):
            raise HTTPException(status_code=403, detail="Not authorized")
        
        if not perm_service.has_permission(current_user.id, "view_all_complaints"):
            if complaint.assigned_mediator_id != current_user.id:
                raise HTTPException(status_code=403, detail="You can only update complaints assigned to you")
    
    complaint = complaint_service.update_status(
        complaint_id,
        status_data.status,
        current_user.id,
        get_client_ip(request),
        status_data.resolution_notes,
        status_data.mediator_notes,
        status_data.admin_message
    )
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return complaint


@router.patch("/{complaint_id}/edit", response_model=ComplaintResponse, dependencies=[Depends(permission_required("edit_own_complaint"))])
def edit_complaint(
    complaint_id: str,
    complaint_data: ComplaintCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaint = db.query(complaint_service.complaint_model).filter_by(id=complaint_id).first()
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    if complaint.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Can only edit your own complaints")
    
    if complaint.status != "Filed":
        raise HTTPException(status_code=400, detail="Can only edit complaints that are not yet assigned")
    
    complaint.title = complaint_data.title
    complaint.description = complaint_data.description
    complaint.category = complaint_data.category
    complaint.priority = complaint_data.priority
    db.commit()
    db.refresh(complaint)
    
    return complaint

@router.delete("/{complaint_id}", dependencies=[Depends(permission_required("delete_own_complaint"))])
def delete_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint_service = ComplaintService(db)
    complaint = db.query(complaint_service.complaint_model).filter_by(id=complaint_id).first()
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    if complaint.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Can only delete your own complaints")
    
    if complaint.status != "Filed":
        raise HTTPException(status_code=400, detail="Can only delete complaints that are not yet assigned")
    
    db.delete(complaint)
    db.commit()
    
    return {"message": "Complaint deleted successfully"}
