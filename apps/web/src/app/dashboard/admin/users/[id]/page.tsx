'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import Link from 'next/link';

interface UserDetail {
  id: string;
  email: string;
  name: string;
  role: string;
  accountStatus: string;
  bio: string | null;
  phone: string | null;
  department: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  approved: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function UserDetailPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && currentUser?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [authLoading, currentUser, router]);

  useEffect(() => {
    if (currentUser?.role !== 'admin' || !params.id) return;
    apiClient
      .get<UserDetail>(`/users/${params.id}`)
      .then(setUserDetail)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load user'))
      .finally(() => setLoading(false));
  }, [currentUser, params.id]);

  if (loading || authLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/4 animate-pulse" />
        <div className="bg-white rounded-xl border border-slate-200 p-8 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
          <div className="h-3 bg-slate-100 rounded w-1/2 mb-3" />
          <div className="h-3 bg-slate-100 rounded w-2/5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link
          href="/dashboard/admin/users"
          className="text-sm text-crimson hover:underline mb-4 inline-block"
        >
          &larr; Back to users
        </Link>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!userDetail) return null;

  const fields = [
    { label: 'Full Name', value: userDetail.name },
    { label: 'Email', value: userDetail.email },
    { label: 'Role', value: userDetail.role === 'complaint_director' ? 'Complaint Director' : userDetail.role.charAt(0).toUpperCase() + userDetail.role.slice(1) },
    {
      label: 'Account Status',
      value: userDetail.accountStatus,
      badge: true,
    },
    { label: 'Department', value: userDetail.department || 'Not set' },
    { label: 'Phone', value: userDetail.phone || 'Not set' },
    {
      label: 'Joined',
      value: new Date(userDetail.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    },
  ];

  return (
    <div>
      <Link
        href="/dashboard/admin/users"
        className="text-sm text-crimson hover:underline mb-4 inline-block"
      >
        &larr; Back to users
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-harvard-dark">
            {userDetail.name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{userDetail.email}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {fields.map((f) => (
            <div
              key={f.label}
              className="flex items-center px-6 py-4"
            >
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide w-40 shrink-0">
                {f.label}
              </span>
              {f.badge ? (
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[f.value] || 'bg-slate-100 text-slate-600'}`}
                >
                  {f.value}
                </span>
              ) : (
                <span className="text-sm text-slate-800">
                  {f.value}
                </span>
              )}
            </div>
          ))}
          {userDetail.bio && (
            <div className="px-6 py-4">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1">
                Bio
              </span>
              <p className="text-sm text-slate-800 whitespace-pre-wrap">
                {userDetail.bio}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
