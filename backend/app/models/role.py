from sqlalchemy import Column, String, Text, Integer
from sqlalchemy.orm import relationship
from app.core.database import Base

class Role(Base):
    __tablename__ = "roles"
    
    id = Column(String, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    level = Column(Integer, nullable=False)
    
    user_roles = relationship("UserRole", back_populates="role")
    role_permissions = relationship("RolePermission", back_populates="role", cascade="all, delete-orphan")
    parent_hierarchies = relationship("RoleHierarchy", back_populates="parent_role", foreign_keys="RoleHierarchy.parent_role_id")
    child_hierarchies = relationship("RoleHierarchy", back_populates="child_role", foreign_keys="RoleHierarchy.child_role_id")
