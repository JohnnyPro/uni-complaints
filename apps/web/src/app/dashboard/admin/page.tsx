'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { PageHeader } from '@/components/PageHeader';
import { ComplaintCard } from '@/components/ComplaintCard';
import type { Complaint, ComplaintStatus } from '@/lib/complaint-types';

type Filter = ComplaintStatus | 'all';

const STATUSES: {
  key: Filter;
  label: string;
  color: string;
  bg: string;
}[] = [
  { key: 'all', label: 'All', color: 'text-harvard-dark', bg: 'bg-slate-100' },
  { key: 'open', label: 'Open', color: 'text-blue-700', bg: 'bg-blue-50' },
  {
    key: 'in_progress',
    label: 'In Progress',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
  },
  {
    key: 'resolved',
    label: 'Resolved',
    color: 'text-green-700',
    bg: 'bg-green-50',
  },
  {
    key: 'closed',
    label: 'Closed',
    color: 'text-slate-600',
    bg: 'bg-slate-50',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);

  const canManageComplaints = user?.role === 'admin' || user?.role === 'complaint_director';

  useEffect(() => {
    if (!authLoading && !canManageComplaints) {
      router.push('/dashboard');
    }
  }, [authLoading, canManageComplaints, router]);

  useEffect(() => {
    if (!canManageComplaints) return;
    apiClient
      .get<Complaint[]>('/complaints')
      .then(setComplaints)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const counts: Record<string, number> = {
    all: complaints.length,
    open: complaints.filter((c) => c.status === 'open').length,
    in_progress: complaints.filter((c) => c.status === 'in_progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
    closed: complaints.filter((c) => c.status === 'closed').length,
  };

  const visible =
    filter === 'all'
      ? complaints
      : complaints.filter((c) => c.status === filter);

  return (
    <div>
      <PageHeader
        title="All Complaints"
        subtitle={`${complaints.length} total complaint${complaints.length !== 1 ? 's' : ''}`}
      />

      {/* Status summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        {STATUSES.map(({ key, label, color, bg }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-xl p-4 text-left transition-all border-2 ${
              filter === key
                ? 'border-crimson shadow-sm'
                : 'border-transparent hover:border-slate-200'
            } ${bg}`}
          >
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${color}`}>
              {counts[key]}
            </p>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse"
            >
              <div className="h-4 bg-slate-200 rounded w-2/3 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-full mb-1" />
              <div className="h-3 bg-slate-100 rounded w-4/5" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-500 text-sm">
            No complaints found
            {filter !== 'all' ? ` with status "${filter.replace('_', ' ')}"` : ''}.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </div>
      )}
    </div>
  );
}
