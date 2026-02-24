'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supportAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface SupportMessage {
  id: string;
  user_email: string;
  message: string;
  admin_reply: string | null;
  is_resolved: boolean;
  created_at: string;
  replied_at: string | null;
}

export default function SupportPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const response = await supportAPI.getMyMessages();
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    if (!user && !email.trim()) {
      alert('Please enter your email');
      return;
    }
    
    setLoading(true);
    try {
      await supportAPI.sendMessage(newMessage, email);
      setNewMessage('');
      setEmail('');
      loadMessages();
    } catch (error) {
      alert('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Support Chat</h1>
          <button
            onClick={() => router.push('/login')}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white"
          >
            Back to Login
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Contact Admin</h2>
          {!user && (
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full border dark:border-gray-700 rounded p-3 mb-3"
            />
          )}
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full border dark:border-gray-700 rounded p-3 mb-3 h-32"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !newMessage.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </div>

        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(msg.created_at).toLocaleString()}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${
                  msg.is_resolved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {msg.is_resolved ? 'Resolved' : 'Pending'}
                </span>
              </div>
              
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Message:</p>
                <p className="text-gray-900 dark:text-white">{msg.message}</p>
              </div>

              {msg.admin_reply && (
                <div className="bg-blue-50 rounded p-4">
                  <p className="text-sm font-medium text-blue-900 mb-1">Admin Reply:</p>
                  <p className="text-blue-800">{msg.admin_reply}</p>
                  {msg.replied_at && (
                    <p className="text-xs text-blue-600 mt-2">
                      Replied: {new Date(msg.replied_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          {messages.length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              No messages yet. Send a message to contact admin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
