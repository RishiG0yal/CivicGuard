import axios from 'axios';
import { AuthTokens, LoginCredentials, RegisterData, User, Complaint, ComplaintCreate, AuditLog } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          localStorage.setItem('access_token', data.access_token);
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return api(originalRequest);
        } catch (err) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: LoginCredentials) => 
    api.post<AuthTokens>('/auth/login', credentials),
  
  register: (data: RegisterData) => 
    api.post<User>('/auth/register', data),
  
  logout: (refreshToken: string) => 
    api.post('/auth/logout', { refresh_token: refreshToken }),
  
  getCurrentUser: () => 
    api.get<User>('/auth/me'),
};

export const complaintAPI = {
  create: (data: ComplaintCreate) => 
    api.post<Complaint>('/complaints', data),
  
  getMyComplaints: () => 
    api.get<Complaint[]>('/complaints/my-complaints'),
  
  getAssignedComplaints: () => 
    api.get<Complaint[]>('/complaints/assigned'),
  
  getAllComplaints: () => 
    api.get<Complaint[]>('/complaints/all'),
  
  getComplaint: (id: string) => 
    api.get<Complaint>(`/complaints/${id}`),
  
  assignMediator: (id: string, mediatorId: string) => 
    api.post<Complaint>(`/complaints/${id}/assign`, { mediator_id: mediatorId }),
  
  updateStatus: (id: string, statusData: any) => 
    api.patch<Complaint>(`/complaints/${id}/status`, statusData),
  
  markFake: (id: string, reason: string) =>
    api.post(`/admin/complaints/${id}/mark-fake?reason=${encodeURIComponent(reason)}`),
  
  deleteComplaint: (id: string) =>
    api.delete(`/complaints/${id}`),
};

export const adminAPI = {
  getUsers: () => 
    api.get<User[]>('/admin/users'),
  
  getMediators: () => 
    api.get<User[]>('/admin/mediators'),
  
  assignRole: (userId: string, roleId: string) => 
    api.post(`/admin/users/${userId}/roles/${roleId}`),
  
  removeRole: (userId: string, roleId: string) => 
    api.delete(`/admin/users/${userId}/roles/${roleId}`),
  
  blockUser: (userId: string) =>
    api.post(`/admin/users/${userId}/block`),
  
  unblockUser: (userId: string) =>
    api.post(`/admin/users/${userId}/unblock`),
};

export const auditAPI = {
  getAllLogs: () => 
    api.get<AuditLog[]>('/audit/logs'),
  
  getUserLogs: (userId: string) => 
    api.get<AuditLog[]>(`/audit/logs/user/${userId}`),
  
  getEntityLogs: (entityType: string, entityId: string) => 
    api.get<AuditLog[]>(`/audit/logs/entity/${entityType}/${entityId}`),
};

export const supportAPI = {
  sendMessage: (message: string, email?: string) =>
    api.post('/support/messages', { message, email }, {
      headers: {
        Authorization: localStorage.getItem('access_token') ? `Bearer ${localStorage.getItem('access_token')}` : ''
      }
    }),
  
  getMyMessages: () =>
    api.get('/support/messages/my', {
      headers: {
        Authorization: localStorage.getItem('access_token') ? `Bearer ${localStorage.getItem('access_token')}` : ''
      }
    }),
  
  getAllMessages: () =>
    api.get('/support/messages/all'),
  
  replyToMessage: (messageId: string, reply: string, unblock: boolean = false) =>
    api.post(`/support/messages/${messageId}/reply`, { reply, unblock }),
};

export default api;
