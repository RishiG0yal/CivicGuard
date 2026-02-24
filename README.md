# CivicGuard - Secure Civic Complaint Management System

## Overview
Production-quality, secure RBAC-driven civic complaint management system with advanced role hierarchy, anonymous complaints, and approval workflows.

## Technology Stack

### Backend
- FastAPI (Python)
- SQLite
- SQLAlchemy ORM
- Alembic migrations
- JWT authentication with refresh tokens
- bcrypt password hashing

### Frontend
- Next.js 14 (React)
- Tailwind CSS
- Axios for API communication

## Features
- 5-level role hierarchy (Super Admin → Admin → Senior Mediator → Mediator → Citizen)
- 18 granular permissions with inheritance
- Anonymous complaint filing with identity protection
- Role-based complaint assignment and reassignment
- Conditional permissions (reopen limits, edit restrictions)
- Support chat system for blocked users with unblock option
- Priority-based SLA (1-7 days)
- Comprehensive audit logging with auto-refresh
- Separate dashboards for each role
- Real-time data updates

## Role Hierarchy

**Super Admin** (Level 4)
- Manage all roles and permissions
- Assign/remove any role (Admin, Senior Mediator, Mediator, Citizen)
- Full system access
- Cannot be blocked by lower roles

**Admin** (Level 3)
- View anonymous identities
- Mark complaints as fake
- Block/unblock users (except Super Admin and other Admins)
- Assign mediators
- Manage Senior Mediators, Mediators, and Citizens

**Senior Mediator** (Level 2)
- View all complaints
- Reassign complaints between mediators
- Approve resolutions
- Escalate complaints
- Manage Mediators and Citizens
- Update any complaint status

**Mediator** (Level 1)
- View assigned complaints only
- Update status with mandatory notes
- Cannot see anonymous identities
- Cannot reassign complaints

**Citizen** (Level 0)
- File complaints (normal or anonymous)
- Edit/delete own complaints (before assignment)
- Reopen complaints (max 1 time)
- Contact admin via support chat

## Quick Start

### Option 1: Automated Setup (Recommended)

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
start.bat
```

This will:
1. Install backend dependencies
2. Run database migrations
3. Seed demo data
4. Install frontend dependencies
5. Start both servers

### Option 2: Manual Setup

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate     # Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Initialize database:
```bash
alembic upgrade head
python seed_data.py
```

5. Run the server:
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

4. Access the application:
```
http://localhost:3000
```

## Demo Credentials

### Super Admin
- Email: superadmin@civic.com
- Password: super123

### Admin
- Email: admin@civic.com
- Password: admin123

### Senior Mediator
- Email: senior@civic.com
- Password: senior123

### Mediators
- Email: mediator@civic.com / mediator2@civic.com / mediator3@civic.com
- Password: mediator123

### Citizens
- Email: citizen@civic.com / citizen2@civic.com / citizen3@civic.com
- Password: citizen123

## API Documentation
Once the backend is running, access:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Key Features

### Anonymous Complaints
- Citizens can file complaints anonymously
- Mediators see user_id as "anonymous"
- Only admins with `view_anonymous_identity` permission see real identity

### Role Hierarchy Enforcement
- Users can only manage roles below their level
- Super Admin (level 4) can manage all roles
- Admin (level 3) cannot block/manage Super Admins
- Senior Mediator (level 2) can manage Mediators and Citizens
- Automatic permission inheritance through hierarchy

### Complaint Reassignment
- Senior Mediators can reassign complaints between mediators
- Useful for workload balancing and mediator leave
- Admins can also reassign complaints
- Audit trail maintained for all reassignments

### Conditional Permissions
- Citizens can only reopen complaints once
- Edit/delete only allowed for "Filed" status
- Mediators must add notes for resolution
- Mediators can only update assigned complaints
- Senior Mediators can update any complaint

### Support Chat
- Blocked users can contact admin without login
- Users provide email for identification
- Admin can reply and optionally unblock in one action
- Visible in admin dashboard support tab

### Priority-Based SLA
- Electricity: 1 day
- Public Safety: 1 day
- Water Supply: 2 days
- Sanitation: 3 days
- Infrastructure: 5 days
- Others: 5 days
- Roads: 7 days

## Security Features
- Password hashing with bcrypt
- JWT access tokens (30 min expiry)
- JWT refresh tokens (7 days expiry)
- Role-based access control with 18 permissions
- Permission inheritance through role hierarchy
- Role level enforcement (cannot manage equal/higher roles)
- Anonymous identity protection
- SQL injection protection
- Input validation with Pydantic
- Comprehensive audit logging with auto-refresh

## Database Schema
- users
- roles (5 roles with levels)
- permissions (18 permissions)
- user_roles
- role_permissions
- role_hierarchy
- complaints
- support_messages
- audit_logs
- sessions

## Complaint Lifecycle
1. Filed (can edit/delete)
2. Assigned (mediator assigned)
3. In Progress (mediator working)
4. Resolved (mediator completed)
5. Closed (admin closed)
6. Fake (marked by admin, user blocked)
7. Delayed (SLA breach)

## Dashboards

### Citizen Dashboard
- File complaints (normal or anonymous)
- View own complaints
- Search and filter
- Reopen resolved complaints (once)
- Contact support

### Mediator Dashboard
- View assigned complaints only
- Update status with notes
- Performance stats
- Cannot see anonymous identities
- Cannot reassign complaints

### Senior Mediator Dashboard
- View all complaints
- Reassign complaints between mediators
- Update any complaint status
- Performance stats
- Manage mediators

### Admin Dashboard
- View all complaints
- Assign and reassign mediators
- Mark as fake
- Block/unblock users (with hierarchy enforcement)
- Support messages with unblock option
- Audit logs (auto-refresh every 5 seconds)
- User management with role assignment

### Super Admin Dashboard
- All admin features
- Manage all user roles via dropdown
- Cannot be blocked by any user
- Full system control

## License
MIT License
