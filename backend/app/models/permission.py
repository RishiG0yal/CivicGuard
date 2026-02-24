from sqlalchemy import Column, String, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class Permission(Base):
    __tablename__ = "permissions"
    
    id = Column(String, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    resource = Column(String, nullable=False)
    action = Column(String, nullable=False)
    
    role_permissions = relationship("RolePermission", back_populates="permission")
