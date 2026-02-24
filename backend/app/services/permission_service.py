from sqlalchemy.orm import Session
from typing import List, Set
from app.models import User, Role, Permission, UserRole, RolePermission, RoleHierarchy

class PermissionService:
    def __init__(self, db: Session):
        self.db = db
    
    def get_user_roles(self, user_id: str) -> List[Role]:
        user_roles = self.db.query(UserRole).filter(UserRole.user_id == user_id).all()
        return [ur.role for ur in user_roles]
    
    def get_inherited_roles(self, role_id: str) -> Set[str]:
        inherited = {role_id}
        hierarchies = self.db.query(RoleHierarchy).filter(
            RoleHierarchy.parent_role_id == role_id
        ).all()
        
        for hierarchy in hierarchies:
            inherited.add(hierarchy.child_role_id)
            inherited.update(self.get_inherited_roles(hierarchy.child_role_id))
        
        return inherited
    
    def get_role_permissions(self, role_id: str) -> Set[str]:
        role_perms = self.db.query(RolePermission).filter(
            RolePermission.role_id == role_id
        ).all()
        return {rp.permission.name for rp in role_perms}
    
    def get_user_permissions(self, user_id: str) -> Set[str]:
        user_roles = self.get_user_roles(user_id)
        all_permissions = set()
        
        for role in user_roles:
            inherited_roles = self.get_inherited_roles(role.id)
            for role_id in inherited_roles:
                all_permissions.update(self.get_role_permissions(role_id))
        
        return all_permissions
    
    def has_permission(self, user_id: str, permission_name: str) -> bool:
        user_permissions = self.get_user_permissions(user_id)
        return permission_name in user_permissions
    
    def has_any_permission(self, user_id: str, permission_names: List[str]) -> bool:
        user_permissions = self.get_user_permissions(user_id)
        return any(perm in user_permissions for perm in permission_names)
    
    def has_all_permissions(self, user_id: str, permission_names: List[str]) -> bool:
        user_permissions = self.get_user_permissions(user_id)
        return all(perm in user_permissions for perm in permission_names)
