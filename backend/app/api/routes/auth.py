from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.auth import UserLogin, UserRegister, Token, RefreshTokenRequest, UserResponse
from app.services.auth_service import AuthService
from app.services.permission_service import PermissionService
from app.services.audit_service import AuditService
from app.middleware.auth import get_current_user, get_client_ip
from app.models import User, UserRole

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse)
def register(user_data: UserRegister, request: Request, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    auth_service = AuthService(db)
    user = auth_service.create_user(user_data)
    
    from app.models import UserRole, Role
    import uuid
    citizen_role = db.query(Role).filter(Role.id == "citizen").first()
    if citizen_role:
        user_role = UserRole(id=str(uuid.uuid4()), user_id=user.id, role_id=citizen_role.id)
        db.add(user_role)
        db.commit()
    
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=user.id,
        action_type="REGISTER",
        entity_type="user",
        entity_id=user.id,
        ip_address=get_client_ip(request)
    )
    
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,
        address=user.address,
        is_active=user.is_active,
        roles=[],
        permissions=[]
    )

@router.post("/login", response_model=Token)
def login(credentials: UserLogin, request: Request, db: Session = Depends(get_db)):
    try:
        auth_service = AuthService(db)
        user = auth_service.authenticate_user(credentials.email, credentials.password)
        
        if not user:
            audit_service = AuditService(db)
            audit_service.log_action(
                action_type="LOGIN_FAILED",
                entity_type="user",
                entity_id=credentials.email,
                ip_address=get_client_ip(request)
            )
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        ip_address = get_client_ip(request)
        user_agent = request.headers.get("User-Agent", "")
        
        tokens = auth_service.create_session(user, ip_address, user_agent)
        
        audit_service = AuditService(db)
        audit_service.log_action(
            user_id=user.id,
            action_type="LOGIN",
            entity_type="user",
            entity_id=user.id,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        return tokens
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/refresh", response_model=Token)
def refresh_token(refresh_data: RefreshTokenRequest, db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    tokens = auth_service.refresh_access_token(refresh_data.refresh_token)
    
    if not tokens:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    
    return tokens

@router.post("/logout")
def logout(refresh_data: RefreshTokenRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    auth_service.invalidate_session(refresh_data.refresh_token)
    
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=current_user.id,
        action_type="LOGOUT",
        entity_type="user",
        entity_id=current_user.id
    )
    
    return {"message": "Logged out successfully"}

@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    permission_service = PermissionService(db)
    roles = permission_service.get_user_roles(current_user.id)
    permissions = list(permission_service.get_user_permissions(current_user.id))
    
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        phone=current_user.phone,
        address=current_user.address,
        is_active=current_user.is_active,
        roles=[role.name for role in roles],
        permissions=permissions
    )
