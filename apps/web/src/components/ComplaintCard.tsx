import Link from 'next/link';
import { StatusBadge } from './StatusBadge';
import type { Complaint } from '@/lib/complaint-types';

export function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const date = new Date(complaint.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Link
      href={`/dashboard/complaints/${complaint.id}`}
      className="block bg-white rounded-xl border border-slate-200 p-5 hover:border-crimson hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-harvard-dark truncate group-hover:text-crimson transition-colors">
            {complaint.subject}
          </p>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2">
            {complaint.description}
          </p>
        </div>
        <StatusBadge status={complaint.status} />
      </div>
      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-slate-400">{date}</p>
        {complaint.createdBy && (
          <p className="text-xs text-slate-400">{complaint.createdBy.name}</p>
        )}
      </div>
    </Link>
  );
}
