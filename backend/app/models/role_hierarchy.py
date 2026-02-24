from sqlalchemy import Column, String, ForeignKey, Integer
from sqlalchemy.orm import relationship
from app.core.database import Base

class RoleHierarchy(Base):
    __tablename__ = "role_hierarchy"
    
    id = Column(String, primary_key=True)
    parent_role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    child_role_id = Column(String, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    depth = Column(Integer, default=1)
    
    parent_role = relationship("Role", back_populates="parent_hierarchies", foreign_keys=[parent_role_id])
    child_role = relationship("Role", back_populates="child_hierarchies", foreign_keys=[child_role_id])
