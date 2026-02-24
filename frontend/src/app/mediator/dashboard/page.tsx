'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { complaintAPI } from '@/lib/api';
import { Complaint } from '@/types';
import ThemeToggle from '@/components/ThemeToggle';

export default function MediatorDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [mediatorNotes, setMediatorNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) loadComplaints();
  }, [user, loading]);

  const loadComplaints = async () => {
    try {
      const { data } = await complaintAPI.getAssignedComplaints();
      setComplaints(data);
    } catch (error) {}
  };

  const updateStatus = async (complaintId: string, status: string) => {
    if (status === 'Resolved' && !mediatorNotes.trim()) {
      alert('Please add resolution notes');
      return;
    }
    
    setUpdating(true);
    try {
      await complaintAPI.updateStatus(complaintId, { 
        status, 
        mediator_notes: mediatorNotes 
      });
      setMediatorNotes('');
      setSelectedComplaint(null);
      loadComplaints();
    } catch (error) {
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const stats = {
    total: complaints.length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    delayed: complaints.filter(c => c.status === 'Delayed').length
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">Loading...</div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-lg border-b-4 border-blue-600 dark:border-blue-500">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Mediator Dashboard</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">{user?.full_name}</p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm">Assigned</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm">In Progress</p>
            <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm">Resolved</p>
            <p className="text-3xl font-bold text-green-600">{stats.resolved}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <p className="text-gray-500 dark:text-gray-400 text-sm">Delayed</p>
            <p className="text-3xl font-bold text-red-600">{stats.delayed}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">My Assigned Complaints</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Priority</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {complaints.map((complaint) => (
                    <tr key={complaint.id} className="hover:bg-gray-50 dark:bg-gray-900">
                      <td className="px-4 py-3 text-sm">{complaint.id.slice(0, 8)}</td>
                      <td className="px-4 py-3 text-sm">{complaint.title}</td>
                      <td className="px-4 py-3 text-sm">{complaint.category}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs ${
                          complaint.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                          complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                          complaint.status === 'Delayed' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">{complaint.priority}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelectedComplaint(complaint)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {complaints.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No complaints assigned yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold mb-4">Update Complaint Status</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Title:</p>
              <p className="font-semibold">{selectedComplaint.title}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Description:</p>
              <p>{selectedComplaint.description}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Status:</p>
              <span className="px-3 py-1 bg-gray-100 rounded">{selectedComplaint.status}</span>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Resolution Notes (Required for Resolved):</label>
              <textarea
                value={mediatorNotes}
                onChange={(e) => setMediatorNotes(e.target.value)}
                className="w-full border dark:border-gray-700 rounded p-3"
                rows={4}
                placeholder="Explain how you resolved this complaint..."
              />
            </div>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => updateStatus(selectedComplaint.id, 'In Progress')}
                disabled={updating}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                Mark In Progress
              </button>
              <button
                onClick={() => updateStatus(selectedComplaint.id, 'Resolved')}
                disabled={updating}
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                Mark Resolved
              </button>
            </div>

            <button
              onClick={() => {
                setSelectedComplaint(null);
                setMediatorNotes('');
              }}
              className="w-full bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
