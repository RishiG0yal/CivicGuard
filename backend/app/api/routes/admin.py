from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.auth import UserResponse
from app.models import User, UserRole, Role
from app.middleware.auth import permission_required, get_current_user
from app.services.permission_service import PermissionService
import uuid

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users", response_model=List[UserResponse], dependencies=[Depends(permission_required("manage_users"))])
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    permission_service = PermissionService(db)
    
    result = []
    for user in users:
        roles = permission_service.get_user_roles(user.id)
        permissions = list(permission_service.get_user_permissions(user.id))
        result.append(UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            phone=user.phone,
            address=user.address,
            is_active=user.is_active,
            roles=[role.name for role in roles],
            permissions=permissions
        ))
    
    return result

@router.post("/users/{user_id}/roles/{role_id}", dependencies=[Depends(permission_required("manage_roles"))])
def assign_role_to_user(user_id: str, role_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    from app.services.permission_service import PermissionService
    perm_service = PermissionService(db)
    
    current_user_roles = perm_service.get_user_roles(current_user.id)
    current_max_level = max(r.level for r in current_user_roles)
    
    if role.level >= current_max_level:
        raise HTTPException(status_code=403, detail="Cannot assign roles at or above your level")
    
    existing = db.query(UserRole).filter(
        UserRole.user_id == user_id,
        UserRole.role_id == role_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Role already assigned")
    
    user_role = UserRole(id=str(uuid.uuid4()), user_id=user_id, role_id=role_id)
    db.add(user_role)
    db.commit()
    
    return {"message": f"Role {role.name} assigned to user {user.email}"}

@router.delete("/users/{user_id}/roles/{role_id}", dependencies=[Depends(permission_required("manage_roles"))])
def remove_role_from_user(user_id: str, role_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    from app.services.permission_service import PermissionService
    perm_service = PermissionService(db)
    
    current_user_roles = perm_service.get_user_roles(current_user.id)
    current_max_level = max(r.level for r in current_user_roles)
    
    if role.level >= current_max_level:
        raise HTTPException(status_code=403, detail="Cannot remove roles at or above your level")
    
    user_role = db.query(UserRole).filter(
        UserRole.user_id == user_id,
        UserRole.role_id == role_id
    ).first()
    
    if not user_role:
        raise HTTPException(status_code=404, detail="Role assignment not found")
    
    db.delete(user_role)
    db.commit()
    
    return {"message": "Role removed from user"}

@router.get("/mediators", response_model=List[UserResponse], dependencies=[Depends(permission_required("assign_mediator"))])
def get_mediators(db: Session = Depends(get_db)):
    mediator_role = db.query(Role).filter(Role.id == "mediator").first()
    if not mediator_role:
        return []
    
    user_roles = db.query(UserRole).filter(UserRole.role_id == mediator_role.id).all()
    mediators = [ur.user for ur in user_roles]
    
    permission_service = PermissionService(db)
    result = []
    for user in mediators:
        roles = permission_service.get_user_roles(user.id)
        permissions = list(permission_service.get_user_permissions(user.id))
        result.append(UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            phone=user.phone,
            address=user.address,
            is_active=user.is_active,
            roles=[role.name for role in roles],
            permissions=permissions
        ))
    
    return result


@router.post("/users/{user_id}/block", dependencies=[Depends(permission_required("manage_users"))])
def block_user(user_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    from app.services.permission_service import PermissionService
    perm_service = PermissionService(db)
    
    current_user_roles = perm_service.get_user_roles(current_user.id)
    target_user_roles = perm_service.get_user_roles(user_id)
    
    if not current_user_roles or not target_user_roles:
        raise HTTPException(status_code=400, detail="User roles not found")
    
    current_max_level = max(role.level for role in current_user_roles)
    target_max_level = max(role.level for role in target_user_roles)
    
    if target_max_level >= current_max_level:
        raise HTTPException(status_code=403, detail="Cannot block users with equal or higher role level")
    
    user.is_active = False
    db.commit()
    return {"message": f"User {user.email} has been blocked"}

@router.post("/users/{user_id}/unblock", dependencies=[Depends(permission_required("manage_users"))])
def unblock_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = True
    db.commit()
    return {"message": f"User {user.email} has been unblocked"}


@router.post("/users/{user_id}/change-role", dependencies=[Depends(permission_required("manage_roles"))])
def change_user_role(
    user_id: str,
    role_id: str,
    db: Session = Depends(get_db)
):
    from app.models import UserRole, Role
    import uuid
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    db.query(UserRole).filter(UserRole.user_id == user_id).delete()
    
    new_user_role = UserRole(
        id=str(uuid.uuid4()),
        user_id=user_id,
        role_id=role_id
    )
    db.add(new_user_role)
    db.commit()
    
    return {"message": f"User {user.email} role changed to {role.name}"}

@router.get("/roles")
def get_all_roles(db: Session = Depends(get_db)):
    from app.models import Role
    roles = db.query(Role).all()
    return roles

@router.post("/complaints/{complaint_id}/mark-fake", dependencies=[Depends(permission_required("mark_fake"))])
def mark_complaint_fake(
    complaint_id: str,
    reason: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.services.complaint_service import ComplaintService
    complaint_service = ComplaintService(db)
    
    complaint = complaint_service.update_status(
        complaint_id,
        "Fake",
        current_user.id,
        "system",
        admin_message=f"Marked as fake: {reason}"
    )
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return {"message": "Complaint marked as fake and user blocked"}

@router.post("/complaints/{complaint_id}/reassign", dependencies=[Depends(permission_required("reassign_complaint"))])
def reassign_complaint(
    complaint_id: str,
    new_mediator_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.services.complaint_service import ComplaintService
    complaint_service = ComplaintService(db)
    
    complaint = complaint_service.assign_mediator(
        complaint_id,
        new_mediator_id,
        current_user.id,
        "system"
    )
    
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return {"message": "Complaint reassigned successfully"}
