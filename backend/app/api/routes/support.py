from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models import SupportMessage, User
from app.middleware.auth import get_current_user, permission_required
from pydantic import BaseModel
from datetime import datetime
import uuid

router = APIRouter(prefix="/support", tags=["Support"])

class SupportMessageCreate(BaseModel):
    message: str
    email: str | None = None

class SupportMessageResponse(BaseModel):
    id: str
    user_id: str
    user_email: str
    message: str
    admin_reply: str | None
    is_resolved: bool
    created_at: datetime
    replied_at: datetime | None
    
    class Config:
        from_attributes = True

@router.post("/messages")
def send_support_message(
    data: SupportMessageCreate,
    db: Session = Depends(get_db)
):
    token = None
    try:
        from fastapi import Request
        from app.middleware.auth import decode_token
        auth_header = None
        if hasattr(data, '__request__'):
            auth_header = data.__request__.headers.get('Authorization')
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            payload = decode_token(token)
            if payload and payload.get("type") == "access":
                user_id = payload.get("user_id")
                user = db.query(User).filter(User.id == user_id).first()
                if user and user.is_active:
                    user_email = user.email
                    user_id = user.id
                else:
                    user_email = data.email or "anonymous@civic.com"
                    user_id = "anonymous"
            else:
                user_email = data.email or "anonymous@civic.com"
                user_id = "anonymous"
        else:
            user_email = data.email or "anonymous@civic.com"
            user_id = "anonymous"
    except:
        user_email = data.email or "anonymous@civic.com"
        user_id = "anonymous"
    
    message = SupportMessage(
        id=str(uuid.uuid4()),
        user_id=user_id,
        user_email=user_email,
        message=data.message
    )
    db.add(message)
    db.commit()
    return {"message": "Support request sent"}

@router.get("/messages/my")
def get_my_messages(
    db: Session = Depends(get_db)
):
    return []

@router.get("/messages/all", dependencies=[Depends(permission_required("manage_users"))])
def get_all_support_messages(db: Session = Depends(get_db)):
    messages = db.query(SupportMessage).order_by(
        SupportMessage.is_resolved,
        SupportMessage.created_at.desc()
    ).all()
    return messages

class ReplyRequest(BaseModel):
    reply: str
    unblock: bool = False

@router.post("/messages/{message_id}/reply", dependencies=[Depends(permission_required("manage_users"))])
def reply_to_support(
    message_id: str,
    data: ReplyRequest,
    db: Session = Depends(get_db)
):
    message = db.query(SupportMessage).filter(SupportMessage.id == message_id).first()
    if not message:
        return {"error": "Message not found"}
    
    message.admin_reply = data.reply
    message.is_resolved = True
    message.replied_at = datetime.utcnow()
    
    if data.unblock:
        if message.user_id != "anonymous":
            user = db.query(User).filter(User.id == message.user_id).first()
            if user:
                user.is_active = True
        else:
            user = db.query(User).filter(User.email == message.user_email).first()
            if user:
                user.is_active = True
    
    db.commit()
    
    return {"message": "Reply sent"}
