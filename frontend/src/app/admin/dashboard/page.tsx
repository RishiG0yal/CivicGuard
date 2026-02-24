'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { complaintAPI, adminAPI, auditAPI, supportAPI } from '@/lib/api';
import { Complaint, User, AuditLog } from '@/types';
import ThemeToggle from '@/components/ThemeToggle';

interface SupportMessage {
  id: string;
  user_email: string;
  message: string;
  admin_reply: string | null;
  is_resolved: boolean;
  created_at: string;
  replied_at: string | null;
}

export default function AdminDashboard() {
  const { user, logout, loading, hasPermission } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [mediators, setMediators] = useState<User[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [activeTab, setActiveTab] = useState('complaints');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user && !hasPermission('view_all_complaints') && !hasPermission('view_assigned_complaints')) {
      router.push('/citizen/dashboard');
    }
    if (user) loadData();
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      loadData();
    }, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const loadData = async () => {
    try {
      if (hasPermission('view_all_complaints')) {
        const { data } = await complaintAPI.getAllComplaints();
        setComplaints(data);
      } else if (hasPermission('view_assigned_complaints')) {
        const { data } = await complaintAPI.getAssignedComplaints();
        setComplaints(data);
      }
      
      if (hasPermission('manage_users')) {
        const { data } = await adminAPI.getMediators();
        setMediators(data);
        const { data: allUsers } = await adminAPI.getUsers();
        setUsers(allUsers);
      }
      
      if (hasPermission('view_audit_logs')) {
        const { data } = await auditAPI.getAllLogs();
        setAuditLogs(data);
      }

      if (hasPermission('manage_users')) {
        const { data } = await supportAPI.getAllMessages();
        setSupportMessages(data);
      }
    } catch (error) {
      console.error('Failed to load data');
    }
  };

  const handleAssign = async (complaintId: string, mediatorId: string) => {
    try {
      await complaintAPI.assignMediator(complaintId, mediatorId);
      loadData();
    } catch (error) {}
  };

  const handleStatusUpdate = async (complaintId: string, status: string) => {
    try {
      if (status === 'Fake') {
        const reason = prompt('Enter reason for marking as fake:');
        if (!reason) return;
        await complaintAPI.markFake(complaintId, reason);
      } else {
        await complaintAPI.updateStatus(complaintId, { status });
      }
      loadData();
    } catch (error) {
      console.error('Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      'Filed': 'bg-blue-100 text-blue-800',
      'Assigned': 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-purple-100 text-purple-800',
      'Resolved': 'bg-green-100 text-green-800',
      'Closed': 'bg-gray-100 text-gray-800 dark:text-gray-200',
      'Delayed': 'bg-red-100 text-red-800',
      'Escalated': 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:text-gray-200';
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Filed').length,
    inProgress: complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length,
    resolved: complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length,
    delayed: complaints.filter(c => c.status === 'Delayed').length
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <nav className="bg-white dark:bg-gray-800 shadow-lg border-b-4 border-purple-600 dark:border-purple-500">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-purple-600 dark:text-purple-400">CivicGuard Admin</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Management Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="text-right">
                <p className="font-bold text-gray-900 dark:text-white">{user?.full_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{user?.roles.join(', ')}</p>
              </div>
              <button
                onClick={logout}
                className="bg-purple-600 dark:bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-700 dark:hover:bg-purple-600 transition font-bold shadow-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border-l-4 border-blue-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold">Total</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-gray-200">{stats.total}</p>
              </div>
              <div className="text-5xl">📊</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border-l-4 border-yellow-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold">Pending</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-gray-200">{stats.pending}</p>
              </div>
              <div className="text-5xl">⏳</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border-l-4 border-purple-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold">Active</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-gray-200">{stats.inProgress}</p>
              </div>
              <div className="text-5xl">⚙️</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border-l-4 border-green-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold">Resolved</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-gray-200">{stats.resolved}</p>
              </div>
              <div className="text-5xl">✅</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border-l-4 border-red-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold">Delayed</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-gray-200">{stats.delayed}</p>
              </div>
              <div className="text-5xl">⚠️</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl mb-8">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('complaints')}
              className={`flex-1 py-4 px-6 font-bold transition ${
                activeTab === 'complaints'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              📋 Complaints ({complaints.length})
            </button>
            {hasPermission('manage_users') && (
              <button
                onClick={() => setActiveTab('users')}
                className={`flex-1 py-4 px-6 font-bold transition ${
                  activeTab === 'users'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                👥 Users
              </button>
            )}
            {hasPermission('view_audit_logs') && (
              <button
                onClick={() => setActiveTab('audit')}
                className={`flex-1 py-4 px-6 font-bold transition ${
                  activeTab === 'audit'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                📜 Audit Logs ({auditLogs.length})
              </button>
            )}
            {hasPermission('manage_users') && (
              <button
                onClick={() => setActiveTab('support')}
                className={`flex-1 py-4 px-6 font-bold transition ${
                  activeTab === 'support'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                💬 Support ({supportMessages.filter(m => !m.is_resolved).length})
              </button>
            )}
          </div>

          {/* Complaints Tab */}
          {activeTab === 'complaints' && (
            <div className="p-6">
              {/* Search and Filter */}
              <div className="flex gap-4 mb-6">
                <input
                  type="text"
                  placeholder="🔍 Search complaints..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-purple-500 focus:outline-none"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="Filed">Filed</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </div>

              {/* Complaints Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Title</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Priority</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Filed Date</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredComplaints.map((complaint) => (
                      <tr key={complaint.id} className="hover:bg-gray-50 dark:bg-gray-900 transition">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-800 dark:text-gray-200">{complaint.title}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{complaint.description}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{complaint.category}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(complaint.status)}`}>
                            {complaint.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold">{complaint.priority}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {new Date(complaint.filed_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            {hasPermission('assign_mediator') && !complaint.assigned_mediator_id && (
                              <select
                                onChange={(e) => {
                                  if (e.target.value) handleAssign(complaint.id, e.target.value);
                                }}
                                className="text-sm px-3 py-1 border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                              >
                                <option value="">Assign...</option>
                                {mediators.map(m => (
                                  <option key={m.id} value={m.id}>{m.full_name}</option>
                                ))}
                              </select>
                            )}
                            {hasPermission('reassign_complaint') && complaint.assigned_mediator_id && (
                              <select
                                onChange={(e) => {
                                  if (e.target.value) handleAssign(complaint.id, e.target.value);
                                }}
                                className="text-sm px-3 py-1 border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                              >
                                <option value="">Reassign...</option>
                                {mediators.map(m => (
                                  <option key={m.id} value={m.id}>{m.full_name}</option>
                                ))}
                              </select>
                            )}
                            {hasPermission('update_complaint_status') && (
                              <select
                                defaultValue={complaint.status}
                                onChange={(e) => handleStatusUpdate(complaint.id, e.target.value)}
                                className="text-sm px-3 py-1 border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                              >
                                <option value="Filed">Filed</option>
                                <option value="Assigned">Assigned</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Closed">Closed</option>
                                <option value="Fake">Fake</option>
                              </select>
                            )}
                            {hasPermission('close_complaint') && complaint.status === 'Resolved' && (
                              <button
                                onClick={() => handleStatusUpdate(complaint.id, 'Closed')}
                                className="text-sm px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700"
                              >
                                Approve & Close
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredComplaints.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="text-gray-600 dark:text-gray-400">No complaints found</p>
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && hasPermission('manage_users') && (
            <div className="p-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">User Management</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-700">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-3 text-sm text-gray-800 dark:text-gray-200">{u.full_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{u.email}</td>
                        <td className="px-4 py-3 text-sm">
                          {hasPermission('manage_roles') ? (
                            <select
                              value={u.roles && u.roles.length > 0 ? u.roles[0] : 'Citizen'}
                              onChange={async (e) => {
                                const newRole = e.target.value;
                                const oldRole = u.roles && u.roles.length > 0 ? u.roles[0] : 'Citizen';
                                try {
                                  const roleMap: Record<string, string> = {
                                    'Citizen': 'citizen',
                                    'Mediator': 'mediator',
                                    'Senior Mediator': 'senior_mediator',
                                    'Admin': 'admin',
                                    'Super Admin': 'super_admin'
                                  };
                                  const oldRoleId = roleMap[oldRole] || 'citizen';
                                  const newRoleId = roleMap[newRole] || 'citizen';
                                  
                                  if (oldRoleId !== newRoleId) {
                                    await adminAPI.removeRole(u.id, oldRoleId);
                                    await adminAPI.assignRole(u.id, newRoleId);
                                    loadData();
                                  }
                                } catch (error: any) {
                                  alert(error.response?.data?.detail || 'Failed to update role');
                                }
                              }}
                              className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs border-none"
                            >
                              <option value="Citizen">Citizen</option>
                              <option value="Mediator">Mediator</option>
                              <option value="Senior Mediator">Senior Mediator</option>
                              <option value="Admin">Admin</option>
                              <option value="Super Admin">Super Admin</option>
                            </select>
                          ) : (
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                              {u.roles && u.roles.length > 0 ? u.roles[0] : 'Citizen'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded text-xs ${u.is_active ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'}`}>
                            {u.is_active ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex gap-2">
                            {!u.is_active && (
                              <button
                                onClick={async () => {
                                  try {
                                    await adminAPI.unblockUser(u.id);
                                    loadData();
                                  } catch (error) {}
                                }}
                                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs"
                              >
                                Unblock
                              </button>
                            )}
                            {u.is_active && u.email !== user?.email && (
                              <button
                                onClick={async () => {
                                  if (confirm(`Block ${u.full_name}?`)) {
                                    try {
                                      await adminAPI.blockUser(u.id);
                                      loadData();
                                    } catch (error) {}
                                  }
                                }}
                                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs"
                              >
                                Block
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === 'audit' && hasPermission('view_audit_logs') && (
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Action</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">User</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Entity</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">Timestamp</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 dark:text-gray-300">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {auditLogs.slice(0, 50).map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:bg-gray-900 transition">
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                            {log.action_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{log.user_id || 'System'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{log.entity_type}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{log.ip_address}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Support Messages Tab */}
          {activeTab === 'support' && hasPermission('manage_users') && (
            <div className="p-6">
              <div className="space-y-4">
                {supportMessages.map((msg) => (
                  <SupportMessageCard key={msg.id} message={msg} onReply={loadData} />
                ))}
                {supportMessages.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💬</div>
                    <p className="text-gray-600 dark:text-gray-400">No support messages</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SupportMessageCard({ message, onReply }: { message: any; onReply: () => void }) {
  const [reply, setReply] = useState('');
  const [replying, setReplying] = useState(false);
  const [unblock, setUnblock] = useState(false);

  const handleReply = async () => {
    if (!reply.trim()) return;
    setReplying(true);
    try {
      await supportAPI.replyToMessage(message.id, reply, unblock);
      setReply('');
      setUnblock(false);
      onReply();
    } catch (error) {
      alert('Failed to send reply');
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-l-4 ${
      message.is_resolved ? 'border-green-500' : 'border-yellow-500'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="font-bold text-gray-900 dark:text-white">{message.user_email}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(message.created_at).toLocaleString()}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          message.is_resolved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {message.is_resolved ? 'Resolved' : 'Pending'}
        </span>
      </div>

      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message:</p>
        <p className="text-gray-900 dark:text-white">{message.message}</p>
      </div>

      {message.admin_reply ? (
        <div className="bg-blue-50 rounded p-4">
          <p className="text-sm font-medium text-blue-900 mb-1">Your Reply:</p>
          <p className="text-blue-800">{message.admin_reply}</p>
        </div>
      ) : (
        <div>
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Type your reply..."
            className="w-full border rounded p-3 mb-2"
            rows={3}
          />
          {message.user_id !== 'anonymous' || message.user_email ? (
            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={unblock}
                onChange={(e) => setUnblock(e.target.checked)}
              />
              <span className="text-sm">Unblock user after replying</span>
            </label>
          ) : null}
          <button
            onClick={handleReply}
            disabled={replying || !reply.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {replying ? 'Sending...' : 'Send Reply'}
          </button>
        </div>
      )}
    </div>
  );
}
