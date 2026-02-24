export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  roles: string[];
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  address?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export enum ComplaintStatus {
  FILED = "Filed",
  ASSIGNED = "Assigned",
  IN_PROGRESS = "In Progress",
  PENDING_VERIFICATION = "Pending Verification",
  RESOLVED = "Resolved",
  CLOSED = "Closed",
  DELAYED = "Delayed",
  ESCALATED = "Escalated"
}

export enum ComplaintPriority {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  CRITICAL = "Critical"
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  user_id: string;
  assigned_mediator_id?: string;
  authority_position?: string;
  status: string;
  priority: string;
  sla_days: number;
  filed_date: string;
  estimated_resolution_date?: string;
  last_updated: string;
  escalation_level: number;
  resolution_notes?: string;
  mediator_notes?: string;
  admin_message?: string;
  is_anonymous: boolean;
  reopen_count: number;
  requires_approval: boolean;
  approved_by?: string;
  approved_at?: string;
}

export interface ComplaintCreate {
  title: string;
  description: string;
  category: string;
  priority?: string;
  is_anonymous?: boolean;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  previous_value?: any;
  new_value?: any;
  timestamp: string;
  ip_address?: string;
}
