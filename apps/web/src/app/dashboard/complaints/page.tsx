'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { PageHeader } from '@/components/PageHeader';
import { ComplaintCard } from '@/components/ComplaintCard';
import type { Complaint } from '@/lib/complaint-types';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<Complaint[]>('/complaints/mine')
      .then(setComplaints)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="My Complaints"
        subtitle="All complaints you have submitted"
        action={
          <Link
            href="/dashboard/complaints/new"
            className="bg-crimson hover:bg-crimson-dark text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            + New Complaint
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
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
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📋</span>
          </div>
          <p className="text-slate-700 font-medium">No complaints yet</p>
          <p className="text-slate-500 text-sm mt-1 mb-4">
            Submit a complaint to get started
          </p>
          <Link
            href="/dashboard/complaints/new"
            className="inline-block bg-crimson hover:bg-crimson-dark text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
          >
            Submit First Complaint
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </div>
      )}
    </div>
  );
}
