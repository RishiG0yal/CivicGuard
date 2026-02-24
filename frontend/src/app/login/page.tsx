'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Invalid email or password';
      if (errorMsg.includes('blocked') || errorMsg.includes('inactive')) {
        setError('Your account has been blocked. Click Support to contact admin.');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (role: string, num: number = 1) => {
    const credentials: any = {
      superadmin: { email: 'superadmin@civic.com', password: 'super123' },
      admin: { email: 'admin@civic.com', password: 'admin123' },
      senior: { email: 'senior@civic.com', password: 'senior123' },
      mediator: { email: num === 1 ? 'mediator@civic.com' : `mediator${num}@civic.com`, password: 'mediator123' },
      citizen: { email: num === 1 ? 'citizen@civic.com' : `citizen${num}@civic.com`, password: 'citizen123' }
    };
    setEmail(credentials[role].email);
    setPassword(credentials[role].password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm border dark:border-gray-700 w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-white">Sign in to CivicGuard</h1>
          <p className="text-gray-600 dark:text-gray-400">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">Don't have an account? </span>
          <Link href="/register" className="text-blue-600 hover:underline">
            Sign up
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Demo accounts:</p>
          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => quickLogin('superadmin')}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Admin
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => quickLogin('senior')}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Senior Mediator
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => quickLogin('mediator', 1)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Mediator 1
              </button>
              <button
                type="button"
                onClick={() => quickLogin('mediator', 2)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Mediator 2
              </button>
              <button
                type="button"
                onClick={() => quickLogin('mediator', 3)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Mediator 3
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => quickLogin('citizen', 1)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Citizen 1
              </button>
              <button
                type="button"
                onClick={() => quickLogin('citizen', 2)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Citizen 2
              </button>
              <button
                type="button"
                onClick={() => quickLogin('citizen', 3)}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                Citizen 3
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center">
          <Link href="/support" className="text-sm text-blue-600 hover:underline">
            Account blocked? Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
