import type { ComplaintStatus } from '@/lib/complaint-types';

const config: Record<ComplaintStatus, { label: string; className: string }> = {
  open: {
    label: 'Open',
    className: 'bg-blue-100 text-blue-800 border border-blue-200',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-amber-100 text-amber-800 border border-amber-200',
  },
  resolved: {
    label: 'Resolved',
    className: 'bg-green-100 text-green-800 border border-green-200',
  },
  closed: {
    label: 'Closed',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-700 border border-red-200',
  },
};

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const { label, className } = config[status] ?? config.open;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  );
}
