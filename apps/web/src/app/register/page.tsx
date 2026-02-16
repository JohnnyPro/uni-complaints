'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, type UserRole } from '@/lib/auth-context';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const passwordRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!passwordRegex.test(password)) {
      setError(
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await register(email, password, name, role);
      if (result.pending) {
        setPending(true);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (pending) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="w-10 h-10 bg-harvard-dark rounded-xl flex items-center justify-center mb-4">
              <span className="text-crimson font-bold text-lg">U</span>
            </div>
            <h1 className="text-2xl font-bold text-harvard-dark">Account Created</h1>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
              <p className="text-amber-800 text-sm font-medium">
                Your account is pending admin approval.
              </p>
              <p className="text-amber-700 text-xs mt-1">
                You will be able to log in once an administrator approves your
                registration.
              </p>
            </div>
            <Link
              href="/login"
              className="text-crimson hover:underline text-sm font-medium"
            >
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-harvard-dark rounded-xl flex items-center justify-center">
              <span className="text-crimson font-bold text-lg">U</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-harvard-dark">Create account</h1>
          <p className="text-slate-500 text-sm mt-1">Join the complaints platform</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                required
                minLength={2}
                autoComplete="name"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent transition-shadow"
                placeholder="Jane Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                required
                autoComplete="email"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent transition-shadow"
                placeholder="you@university.edu"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent transition-shadow"
                placeholder="Min. 8 chars, upper, lower, number, special"
              />
              <p className="text-xs text-slate-400 mt-1">
                Must include uppercase, lowercase, number, and special character (@$!%*?&)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                I am a…
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.currentTarget.value as UserRole)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent bg-white transition-shadow"
              >
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                <option value="complaint_director">Complaint Director</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-red-700 text-sm bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                <span className="mt-0.5 shrink-0">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-crimson hover:bg-crimson-dark disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors text-sm mt-2"
            >
              {submitting ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-crimson hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-sm text-slate-400 mt-4">
          <Link href="/" className="hover:text-harvard-dark transition-colors">
            &larr; Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
