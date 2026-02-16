'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { apiClient } from '@/lib/api-client';
import { PageHeader } from '@/components/PageHeader';
import type { Complaint, ComplaintStatus } from '@/lib/complaint-types';

const FLOW_STEPS: {
  key: ComplaintStatus;
  label: string;
  description: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
}[] = [
  {
    key: 'open',
    label: 'Open',
    description: 'Submitted, awaiting review',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    description: 'Being investigated',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
  },
  {
    key: 'resolved',
    label: 'Resolved',
    description: 'Resolution applied',
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200',
    icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    key: 'closed',
    label: 'Closed',
    description: 'Finalized and archived',
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    icon: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    description: 'Dismissed before review',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: 'M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const endpoint =
      (user.role === 'admin' || user.role === 'complaint_director') ? '/complaints' : '/complaints/mine';
    apiClient
      .get<Complaint[]>(endpoint)
      .then(setComplaints)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const counts = {
    total: complaints.length,
    open: complaints.filter((c) => c.status === 'open').length,
    in_progress: complaints.filter((c) => c.status === 'in_progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
    closed: complaints.filter((c) => c.status === 'closed').length,
    rejected: complaints.filter((c) => c.status === 'rejected').length,
  };

  const canManageComplaints = user?.role === 'admin' || user?.role === 'complaint_director';

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse"
            >
              <div className="h-3 bg-slate-200 rounded w-16 mb-3" />
              <div className="h-10 bg-slate-200 rounded w-14" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={
          canManageComplaints
            ? 'Overview of all complaints'
            : 'Overview of your complaints'
        }
        action={
          !canManageComplaints ? (
            <Link
              href="/dashboard/complaints/new"
              className="bg-crimson hover:bg-crimson-dark text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              + New Complaint
            </Link>
          ) : undefined
        }
      />

      {/* Hero stat + two outcome cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
        <Link
          href={canManageComplaints ? '/dashboard/admin' : '/dashboard/complaints'}
          className="bg-crimson rounded-2xl p-8 text-center hover:shadow-lg transition-shadow"
        >
          <p className="text-white/70 text-sm font-medium">Total Submitted</p>
          <p className="text-6xl font-extrabold text-white mt-2">
            {counts.total}
          </p>
          <p className="text-white/50 text-xs mt-2">
            complaint{counts.total !== 1 ? 's' : ''}
          </p>
        </Link>

        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 flex flex-col items-center justify-center">
          <p className="text-green-600 text-sm font-medium">Resolved</p>
          <p className="text-4xl font-extrabold text-green-700 mt-1">
            {counts.resolved}
          </p>
          <div className="mt-3 w-full bg-green-100 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{
                width: counts.total
                  ? `${(counts.resolved / counts.total) * 100}%`
                  : '0%',
              }}
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center">
          <p className="text-slate-500 text-sm font-medium">Closed</p>
          <p className="text-4xl font-extrabold text-slate-700 mt-1">
            {counts.closed}
          </p>
          <div className="mt-3 w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-slate-500 h-2 rounded-full transition-all"
              style={{
                width: counts.total
                  ? `${(counts.closed / counts.total) * 100}%`
                  : '0%',
              }}
            />
          </div>
        </div>
      </div>

      {/* Full-width flow chart */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8">
        <div className="px-8 pt-6 pb-2">
          <h2 className="text-lg font-bold text-harvard-dark">
            Complaint Status Flow
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            See how complaints move through each stage
          </p>
        </div>

        <div className="px-8 py-8">
          <div className="grid grid-cols-5 gap-0 relative">
            {/* Connecting line */}
            <div className="absolute top-12 left-[10%] right-[10%] h-1 bg-slate-200 rounded-full z-0" />

            {FLOW_STEPS.map((step) => {
              const count = counts[step.key];
              const hasItems = count > 0;
              return (
                <div
                  key={step.key}
                  className="flex flex-col items-center relative z-10"
                >
                  <div
                    className={`w-24 h-24 rounded-full flex flex-col items-center justify-center border-4 transition-all ${
                      hasItems
                        ? `${step.bg} ${step.border}`
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <svg
                      className={`w-6 h-6 mb-0.5 ${hasItems ? step.color : 'text-slate-400'}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={step.icon}
                      />
                    </svg>
                    <span
                      className={`text-xl font-extrabold ${
                        hasItems ? step.color : 'text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <p
                    className={`mt-3 text-sm font-bold ${
                      hasItems ? step.color : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 text-center max-w-[120px]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {complaints.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-slate-500 text-sm">No complaints yet.</p>
          {!canManageComplaints && (
            <Link
              href="/dashboard/complaints/new"
              className="text-crimson hover:underline text-sm font-medium mt-2 inline-block"
            >
              Submit your first complaint
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
