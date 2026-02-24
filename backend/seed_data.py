import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.core.database import SessionLocal
from app.models import User, Role, Permission, UserRole, RolePermission, RoleHierarchy
import bcrypt
import uuid

def seed_data():
    db = SessionLocal()
    
    try:
        roles_data = [
            {"id": "super_admin", "name": "Super Admin", "description": "System Super Administrator", "level": 4},
            {"id": "admin", "name": "Admin", "description": "System Administrator", "level": 3},
            {"id": "senior_mediator", "name": "Senior Mediator", "description": "Senior Complaint Mediator", "level": 2},
            {"id": "mediator", "name": "Mediator", "description": "Complaint Mediator", "level": 1},
            {"id": "citizen", "name": "Citizen", "description": "Regular Citizen", "level": 0}
        ]
        
        roles = {}
        for role_data in roles_data:
            role = db.query(Role).filter(Role.id == role_data["id"]).first()
            if not role:
                role = Role(**role_data)
                db.add(role)
                db.commit()
                db.refresh(role)
            roles[role_data["id"]] = role
        
        hierarchies = [
            {"parent": "super_admin", "child": "admin", "depth": 1},
            {"parent": "super_admin", "child": "senior_mediator", "depth": 2},
            {"parent": "super_admin", "child": "mediator", "depth": 3},
            {"parent": "super_admin", "child": "citizen", "depth": 4},
            {"parent": "admin", "child": "senior_mediator", "depth": 1},
            {"parent": "admin", "child": "mediator", "depth": 2},
            {"parent": "admin", "child": "citizen", "depth": 3},
            {"parent": "senior_mediator", "child": "mediator", "depth": 1},
            {"parent": "senior_mediator", "child": "citizen", "depth": 2},
            {"parent": "mediator", "child": "citizen", "depth": 1}
        ]
        
        for hier in hierarchies:
            existing = db.query(RoleHierarchy).filter(
                RoleHierarchy.parent_role_id == hier["parent"],
                RoleHierarchy.child_role_id == hier["child"]
            ).first()
            if not existing:
                hierarchy = RoleHierarchy(
                    id=str(uuid.uuid4()),
                    parent_role_id=hier["parent"],
                    child_role_id=hier["child"],
                    depth=hier["depth"]
                )
                db.add(hierarchy)
        
        db.commit()
        
        permissions_data = [
            {"id": "create_complaint", "name": "create_complaint", "description": "Create a complaint", "resource": "complaint", "action": "create"},
            {"id": "create_anonymous_complaint", "name": "create_anonymous_complaint", "description": "Create anonymous complaint", "resource": "complaint", "action": "create_anonymous"},
            {"id": "view_own_complaints", "name": "view_own_complaints", "description": "View own complaints", "resource": "complaint", "action": "view_own"},
            {"id": "edit_own_complaint", "name": "edit_own_complaint", "description": "Edit own complaint before assignment", "resource": "complaint", "action": "edit_own"},
            {"id": "delete_own_complaint", "name": "delete_own_complaint", "description": "Delete own filed complaint", "resource": "complaint", "action": "delete_own"},
            {"id": "view_assigned_complaints", "name": "view_assigned_complaints", "description": "View assigned complaints", "resource": "complaint", "action": "view_assigned"},
            {"id": "view_all_complaints", "name": "view_all_complaints", "description": "View all complaints", "resource": "complaint", "action": "view_all"},
            {"id": "view_anonymous_identity", "name": "view_anonymous_identity", "description": "View identity of anonymous complaints", "resource": "complaint", "action": "view_anonymous_identity"},
            {"id": "assign_mediator", "name": "assign_mediator", "description": "Assign mediator to complaint", "resource": "complaint", "action": "assign"},
            {"id": "reassign_complaint", "name": "reassign_complaint", "description": "Reassign complaint between mediators", "resource": "complaint", "action": "reassign"},
            {"id": "update_complaint_status", "name": "update_complaint_status", "description": "Update complaint status", "resource": "complaint", "action": "update_status"},
            {"id": "approve_resolution", "name": "approve_resolution", "description": "Approve complaint resolution", "resource": "complaint", "action": "approve"},
            {"id": "close_complaint", "name": "close_complaint", "description": "Close a complaint", "resource": "complaint", "action": "close"},
            {"id": "mark_fake", "name": "mark_fake", "description": "Mark complaint as fake", "resource": "complaint", "action": "mark_fake"},
            {"id": "escalate_complaint", "name": "escalate_complaint", "description": "Escalate complaint", "resource": "complaint", "action": "escalate"},
            {"id": "manage_users", "name": "manage_users", "description": "Manage users", "resource": "user", "action": "manage"},
            {"id": "manage_roles", "name": "manage_roles", "description": "Manage user roles", "resource": "user", "action": "manage_roles"},
            {"id": "view_audit_logs", "name": "view_audit_logs", "description": "View audit logs", "resource": "audit", "action": "view"}
        ]
        
        permissions = {}
        for perm_data in permissions_data:
            perm = db.query(Permission).filter(Permission.id == perm_data["id"]).first()
            if not perm:
                perm = Permission(**perm_data)
                db.add(perm)
                db.commit()
                db.refresh(perm)
            permissions[perm_data["id"]] = perm
        
        role_permissions_map = {
            "citizen": ["create_complaint", "create_anonymous_complaint", "view_own_complaints", "edit_own_complaint", "delete_own_complaint"],
            "mediator": ["view_assigned_complaints", "update_complaint_status"],
            "senior_mediator": ["view_assigned_complaints", "update_complaint_status", "view_all_complaints", "reassign_complaint", "approve_resolution", "escalate_complaint", "manage_users"],
            "admin": ["view_all_complaints", "view_anonymous_identity", "assign_mediator", "close_complaint", "mark_fake", "manage_users", "view_audit_logs"],
            "super_admin": ["view_all_complaints", "view_anonymous_identity", "assign_mediator", "close_complaint", "mark_fake", "manage_users", "view_audit_logs", "manage_roles"]
        }
        
        for role_id, perm_ids in role_permissions_map.items():
            for perm_id in perm_ids:
                existing = db.query(RolePermission).filter(
                    RolePermission.role_id == role_id,
                    RolePermission.permission_id == perm_id
                ).first()
                if not existing:
                    role_perm = RolePermission(
                        id=str(uuid.uuid4()),
                        role_id=role_id,
                        permission_id=perm_id
                    )
                    db.add(role_perm)
        
        db.commit()
        
        users_data = [
            {"email": "superadmin@civic.com", "password": "super123", "full_name": "Aditya", "phone": "+919876543200", "role": "super_admin"},
            {"email": "admin@civic.com", "password": "admin123", "full_name": "Rajesh", "phone": "+919876543210", "role": "admin"},
            {"email": "senior@civic.com", "password": "senior123", "full_name": "Meera", "phone": "+919876543201", "role": "senior_mediator"},
            {"email": "mediator@civic.com", "password": "mediator123", "full_name": "Priya", "phone": "+919876543211", "role": "mediator"},
            {"email": "mediator2@civic.com", "password": "mediator123", "full_name": "Arjun", "phone": "+919876543212", "role": "mediator"},
            {"email": "mediator3@civic.com", "password": "mediator123", "full_name": "Kavya", "phone": "+919876543213", "role": "mediator"},
            {"email": "citizen@civic.com", "password": "citizen123", "full_name": "Vikram", "phone": "+919876543214", "role": "citizen"},
            {"email": "citizen2@civic.com", "password": "citizen123", "full_name": "Ananya", "phone": "+919876543215", "role": "citizen"},
            {"email": "citizen3@civic.com", "password": "citizen123", "full_name": "Rohan", "phone": "+919876543216", "role": "citizen"}
        ]
        
        for user_data in users_data:
            existing_user = db.query(User).filter(User.email == user_data["email"]).first()
            if not existing_user:
                hashed = bcrypt.hashpw(user_data["password"].encode('utf-8'), bcrypt.gensalt())
                user = User(
                    id=str(uuid.uuid4()),
                    email=user_data["email"],
                    hashed_password=hashed.decode('utf-8'),
                    full_name=user_data["full_name"],
                    phone=user_data["phone"],
                    is_active=True
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                
                user_role = UserRole(
                    id=str(uuid.uuid4()),
                    user_id=user.id,
                    role_id=user_data["role"]
                )
                db.add(user_role)
                db.commit()
                
                print(f"Created user: {user_data['email']}")
        
        print("Database seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
