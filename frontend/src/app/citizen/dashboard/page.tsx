'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { complaintAPI } from '@/lib/api';
import { Complaint, ComplaintCreate } from '@/types';

import ThemeToggle from '@/components/ThemeToggle';

export default function CitizenDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState<ComplaintCreate>({ 
    title: '', 
    description: '', 
    category: 'Infrastructure',
    priority: 'Medium',
    is_anonymous: false
  });

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) loadComplaints();
  }, [user, loading]);

  useEffect(() => {
    filterComplaints();
  }, [complaints, searchTerm, filterStatus]);

  const loadComplaints = async () => {
    try {
      const { data } = await complaintAPI.getMyComplaints();
      setComplaints(data);
    } catch (error) {}
  };

  const filterComplaints = () => {
    let filtered = complaints;
    
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(c => c.status === filterStatus);
    }
    
    setFilteredComplaints(filtered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await complaintAPI.create(formData);
      setShowForm(false);
      setFormData({ title: '', description: '', category: 'Infrastructure', priority: 'Medium', is_anonymous: false });
      loadComplaints();
    } catch (error) {}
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

  const getPriorityColor = (priority: string) => {
    const colors: any = {
      'Low': 'text-green-600',
      'Medium': 'text-yellow-600',
      'High': 'text-orange-600',
      'Critical': 'text-red-600'
    };
    return colors[priority] || 'text-gray-600 dark:text-gray-400';
  };

  const stats = {
    total: complaints.length,
    filed: complaints.filter(c => c.status === 'Filed').length,
    inProgress: complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length,
    resolved: complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <nav className="bg-white dark:bg-gray-800 dark:bg-gray-800 shadow-lg border-b-4 border-blue-600 dark:border-blue-500">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              CivicGuard
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-400">Citizen Portal</p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button
              onClick={() => router.push('/support')}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition text-sm"
            >
              💬 Support
            </button>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{user?.full_name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-blue-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Total Complaints</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-gray-200">{stats.total}</p>
              </div>
              <div className="text-4xl">📋</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-yellow-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Filed</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-gray-200">{stats.filed}</p>
              </div>
              <div className="text-4xl">📝</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-purple-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">In Progress</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-gray-200">{stats.inProgress}</p>
              </div>
              <div className="text-4xl">⚙️</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-green-500 transform hover:scale-105 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Resolved</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-gray-200">{stats.resolved}</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full">
              <input
                type="text"
                placeholder="🔍 Search complaints..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="Filed">Filed</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
            
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-bold shadow-lg whitespace-nowrap"
            >
              + New Complaint
            </button>
          </div>
        </div>

        {/* Complaints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map((complaint) => (
            <div key={complaint.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(complaint.status)}`}>
                    {complaint.status}
                  </span>
                  <span className={`text-sm font-bold ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2 line-clamp-2">{complaint.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">{complaint.description}</p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <span className="mr-2">📁</span>
                    <span>{complaint.category}</span>
                  </div>
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <span className="mr-2">📅</span>
                    <span>{new Date(complaint.filed_date).toLocaleDateString()}</span>
                  </div>
                  {complaint.assigned_mediator_id && (
                    <div className="flex items-center text-gray-500 dark:text-gray-400">
                      <span className="mr-2">👤</span>
                      <span>Assigned to mediator</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 px-6 py-3 border-t dark:border-gray-600 flex gap-2">
                <button 
                  onClick={() => setSelectedComplaint(complaint)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold text-sm"
                >
                  View Details →
                </button>
                {(complaint.status === 'Resolved' || complaint.status === 'Closed') && (
                  <button 
                    onClick={async () => {
                      try {
                        await complaintAPI.updateStatus(complaint.id, { status: 'Filed', resolution_notes: 'Citizen requested to reopen' });
                        loadComplaints();
                      } catch (error) {}
                    }}
                    className="ml-auto bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700 text-sm font-semibold"
                  >
                    Reopen
                  </button>
                )}
                {complaint.status === 'Filed' && !complaint.assigned_mediator_id && (
                  <button 
                    onClick={async () => {
                      if (confirm('Delete this complaint?')) {
                        try {
                          await complaintAPI.deleteComplaint(complaint.id);
                          loadComplaints();
                        } catch (error) {}
                      }
                    }}
                    className="ml-auto bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm font-semibold"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredComplaints.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">No complaints found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Start by filing your first complaint'}
            </p>
            {!searchTerm && filterStatus === 'all' && (
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-bold"
              >
                File Complaint
              </button>
            )}
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-blue-600 text-white p-6 rounded-t-xl flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedComplaint.title}</h2>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedComplaint.status)}`}>
                  {selectedComplaint.status}
                </span>
              </div>
              <button onClick={() => setSelectedComplaint(null)} className="text-white text-2xl">×</button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Description</h3>
                <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Category</h3>
                  <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.category}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Priority</h3>
                  <p className={`font-semibold ${getPriorityColor(selectedComplaint.priority)}`}>
                    {selectedComplaint.priority}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Filed Date</h3>
                  <p className="text-gray-800 dark:text-gray-200">{new Date(selectedComplaint.filed_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Last Updated</h3>
                  <p className="text-gray-800 dark:text-gray-200">{new Date(selectedComplaint.last_updated).toLocaleDateString()}</p>
                </div>
              </div>

              {selectedComplaint.resolution_notes && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Resolution Notes</h3>
                  <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.resolution_notes}</p>
                </div>
              )}

              {selectedComplaint.admin_message && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Message from Admin</h3>
                  <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.admin_message}</p>
                </div>
              )}

              {selectedComplaint.status === 'Fake' && (
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <h3 className="text-sm font-bold text-red-700 mb-2">⚠️ Account Blocked</h3>
                  <p className="text-gray-800 dark:text-gray-200 mb-2">This complaint was marked as fake and your account has been blocked.</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">If you believe this was a mistake, please contact support.</p>
                </div>
              )}

              {(selectedComplaint.status === 'Resolved' || selectedComplaint.status === 'Closed') && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-700">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Not satisfied with the resolution?</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">If the issue persists or wasn't properly resolved, you can reopen this complaint.</p>
                  <button
                    onClick={async () => {
                      try {
                        await complaintAPI.updateStatus(selectedComplaint.id, { status: 'Filed', resolution_notes: 'Citizen requested to reopen - issue not resolved' });
                        setSelectedComplaint(null);
                        loadComplaints();
                      } catch (error) {}
                    }}
                    className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 text-sm font-semibold"
                  >
                    Reopen Complaint
                  </button>
                </div>
              )}

              {selectedComplaint.status === 'Filed' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Complaint Actions</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">You can delete this complaint before it's assigned to a mediator.</p>
                  <button
                    onClick={async () => {
                      if (confirm('Are you sure you want to delete this complaint?')) {
                        try {
                          await complaintAPI.deleteComplaint(selectedComplaint.id);
                          setSelectedComplaint(null);
                          loadComplaints();
                        } catch (error) {
                          alert('Failed to delete complaint');
                        }
                      }
                    }}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm font-semibold"
                  >
                    Delete Complaint
                  </button>
                </div>
              )}

              <button
                onClick={() => setSelectedComplaint(null)}
                className="w-full bg-gray-200 text-gray-700 dark:text-gray-300 py-2 rounded hover:bg-gray-300 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Create Complaint Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
              <h2 className="text-3xl font-bold">File New Complaint</h2>
              <p className="text-blue-100 mt-1">Help us serve you better</p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Brief description of the issue"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Provide detailed information about the issue"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="Water Supply">Water Supply</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Roads">Roads</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Priority *</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.is_anonymous}
                  onChange={(e) => setFormData({...formData, is_anonymous: e.target.checked})}
                  className="w-4 h-4"
                />
                <label htmlFor="anonymous" className="text-sm text-gray-700 dark:text-gray-300">
                  File anonymously (your identity will be hidden from mediators)
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-bold shadow-lg"
                >
                  Submit Complaint
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 dark:text-gray-300 py-3 rounded-lg hover:bg-gray-300 transition font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-blue-600 text-white p-6 rounded-t-xl">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedComplaint.title}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedComplaint(null)}
                  className="text-white hover:text-gray-200 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2">Description</h3>
                <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Category</h3>
                  <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.category}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Priority</h3>
                  <p className={`font-semibold ${getPriorityColor(selectedComplaint.priority)}`}>
                    {selectedComplaint.priority}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Filed Date</h3>
                  <p className="text-gray-800 dark:text-gray-200">{new Date(selectedComplaint.filed_date).toLocaleString()}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Last Updated</h3>
                  <p className="text-gray-800 dark:text-gray-200">{new Date(selectedComplaint.last_updated).toLocaleString()}</p>
                </div>
              </div>

              {selectedComplaint.estimated_resolution_date && (
                <div>
                  <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">Expected Resolution</h3>
                  <p className="text-gray-800 dark:text-gray-200">{new Date(selectedComplaint.estimated_resolution_date).toLocaleDateString()}</p>
                </div>
              )}

              {selectedComplaint.assigned_mediator_id && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Status</h3>
                  <p className="text-gray-800 dark:text-gray-200">Assigned to a mediator for resolution</p>
                </div>
              )}

              {selectedComplaint.resolution_notes && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Resolution Notes</h3>
                  <p className="text-gray-800 dark:text-gray-200">{selectedComplaint.resolution_notes}</p>
                </div>
              )}

              <div className="pt-4">
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="w-full bg-gray-200 text-gray-700 dark:text-gray-300 py-3 rounded-lg hover:bg-gray-300 transition font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
