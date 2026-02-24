from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from app.models import User, Session as SessionModel
from app.core.security import verify_password, get_password_hash, create_access_token, create_refresh_token
from app.schemas.auth import UserLogin, UserRegister
from app.core.config import settings
import uuid

class AuthService:
    def __init__(self, db: Session):
        self.db = db
    
    def authenticate_user(self, email: str, password: str) -> Optional[User]:
        user = self.db.query(User).filter(User.email == email).first()
        if not user or not verify_password(password, user.hashed_password):
            return None
        if not user.is_active:
            return None
        return user
    
    def create_user(self, user_data: UserRegister) -> User:
        hashed_password = get_password_hash(user_data.password)
        user = User(
            id=str(uuid.uuid4()),
            email=user_data.email,
            hashed_password=hashed_password,
            full_name=user_data.full_name,
            phone=user_data.phone,
            address=user_data.address
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
    
    def create_session(self, user: User, ip_address: str, user_agent: str) -> dict:
        access_token = create_access_token({"sub": user.email, "user_id": user.id})
        refresh_token = create_refresh_token({"sub": user.email, "user_id": user.id})
        
        expires_at = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        
        session = SessionModel(
            id=str(uuid.uuid4()),
            user_id=user.id,
            refresh_token=refresh_token,
            access_token=access_token,
            expires_at=expires_at,
            ip_address=ip_address,
            user_agent=user_agent
        )
        self.db.add(session)
        self.db.commit()
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer"
        }
    
    def invalidate_session(self, refresh_token: str) -> bool:
        session = self.db.query(SessionModel).filter(
            SessionModel.refresh_token == refresh_token
        ).first()
        if session:
            session.is_active = False
            self.db.commit()
            return True
        return False
    
    def refresh_access_token(self, refresh_token: str) -> Optional[dict]:
        session = self.db.query(SessionModel).filter(
            SessionModel.refresh_token == refresh_token,
            SessionModel.is_active == True
        ).first()
        
        if not session or session.expires_at < datetime.utcnow():
            return None
        
        user = session.user
        new_access_token = create_access_token({"sub": user.email, "user_id": user.id})
        
        session.access_token = new_access_token
        self.db.commit()
        
        return {
            "access_token": new_access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer"
        }
