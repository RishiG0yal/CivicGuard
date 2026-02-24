'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Navigation */}
      <nav className="border-b dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded"></div>
            <span className="text-xl font-semibold text-gray-900 dark:text-white">CivicGuard</span>
          </div>
          <div className="flex gap-3">
            <Link href="/login" className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Login
            </Link>
            <Link href="/register" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Report civic issues.<br />Track progress.
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            A simple platform to report and track civic complaints in your community.
          </p>
          <div className="flex gap-4">
            <Link href="/register" className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700">
              Get started
            </Link>
            <Link href="/login" className="px-6 py-3 border border-gray-300 rounded hover:border-gray-400">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <div className="w-12 h-12 bg-blue-100 rounded mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">File complaints</h3>
              <p className="text-gray-600 dark:text-gray-400">Submit issues with details and track their status</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-blue-100 rounded mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">Real-time updates</h3>
              <p className="text-gray-600 dark:text-gray-400">Get notified when your complaint status changes</p>
            </div>
            <div>
              <div className="w-12 h-12 bg-blue-100 rounded mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">Secure platform</h3>
              <p className="text-gray-600 dark:text-gray-400">Your data is protected with industry-standard security</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">1,000+</div>
              <div className="text-gray-600 dark:text-gray-400">Complaints resolved</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">500+</div>
              <div className="text-gray-600 dark:text-gray-400">Active users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">24/7</div>
              <div className="text-gray-600 dark:text-gray-400">Support available</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-blue-100 mb-8">Join our community and make a difference</p>
          <Link href="/register" className="inline-block px-8 py-3 bg-white dark:bg-gray-800 text-blue-600 rounded hover:bg-gray-100">
            Create account
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-600 dark:text-gray-400 text-sm">
          © 2026 CivicGuard. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
