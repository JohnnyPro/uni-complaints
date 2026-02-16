'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { ACTION_CONFIG, type ActionConfig } from '@/lib/status-transitions';
import type { Complaint, ComplaintStatus, AttachmentMeta } from '@/lib/complaint-types';

// ─── Attachment preview helpers ───────────────────────────────────────────────

function isImage(type: string) {
  return type.startsWith('image/');
}

function AttachmentList({
  attachments,
  label,
}: {
  attachments: AttachmentMeta[];
  label: string;
}) {
  const [preview, setPreview] = useState<AttachmentMeta | null>(null);

  if (!attachments.length) return null;

  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {attachments.map((a, i) => (
          <button
            key={i}
            onClick={() => setPreview(a)}
            className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors border border-slate-200"
          >
            {isImage(a.type) ? (
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            )}
            <span className="max-w-[120px] truncate">{a.name}</span>
          </button>
        ))}
      </div>

      {/* Lightbox / PDF viewer */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
              <p className="text-sm font-medium text-slate-700 truncate">{preview.name}</p>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-crimson hover:underline"
                >
                  Open original
                </a>
                <button
                  onClick={() => setPreview(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg leading-none"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="overflow-auto flex-1 flex items-center justify-center p-4 bg-slate-50">
              {isImage(preview.type) ? (
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              ) : (
                <iframe
                  src={preview.url}
                  title={preview.name}
                  className="w-full h-[70vh] rounded-lg border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── File picker sub-component ────────────────────────────────────────────────

function FilePicker({
  files,
  onChange,
}: {
  files: File[];
  onChange: (f: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const added = Array.from(e.target.files ?? []);
    onChange([...files, ...added].slice(0, 5));
    e.target.value = '';
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {files.map((f, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200"
          >
            <span className="max-w-[100px] truncate">{f.name}</span>
            <button
              type="button"
              onClick={() => onChange(files.filter((_, j) => j !== i))}
              className="text-slate-400 hover:text-red-500 leading-none"
            >
              ×
            </button>
          </div>
        ))}
        {files.length < 5 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1 text-xs text-crimson hover:bg-crimson/10 px-3 py-1.5 rounded-lg border border-crimson/30 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Attach file
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
        onChange={handleAdd}
        className="hidden"
      />
      <p className="text-[11px] text-slate-400">
        Up to 5 files · Images or PDF · Max 10 MB each
      </p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Action panel state
  const [pendingAction, setPendingAction] = useState<ComplaintStatus | null>(null);
  const [remark, setRemark] = useState('');
  const [actionFiles, setActionFiles] = useState<File[]>([]);
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetch(`/api/complaints/${id}`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : r.json().then((e) => Promise.reject(e)))
      .then(setComplaint)
      .catch(() => setError('Complaint not found or you do not have access.'))
      .finally(() => setLoading(false));
  }, [id]);

  const canManageComplaints = user?.role === 'admin' || user?.role === 'complaint_director';
  const backHref = canManageComplaints ? '/dashboard/admin' : '/dashboard/complaints';

  async function handleAction(targetStatus: ComplaintStatus, cfg: ActionConfig) {
    if (cfg.needsPanel) {
      setPendingAction(targetStatus);
      return;
    }
    await submitStatusChange(targetStatus, '', []);
  }

  async function submitStatusChange(
    targetStatus: ComplaintStatus,
    remarkText: string,
    files: File[],
  ) {
    setUpdating(true);
    setActionError('');
    try {
      const form = new FormData();
      form.append('status', targetStatus);
      if (remarkText) form.append('remark', remarkText);
      for (const f of files) form.append('files', f);

      const res = await fetch(`/api/complaints/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        body: form,
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({ message: 'Failed' }));
        throw new Error(e.message || 'Failed to update status');
      }
      const updated: Complaint = await res.json();
      setComplaint(updated);
      setPendingAction(null);
      setRemark('');
      setActionFiles([]);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  }

  function cancelPanel() {
    setPendingAction(null);
    setRemark('');
    setActionFiles([]);
    setActionError('');
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Complaint" />
        <div className="max-w-2xl bg-white rounded-xl border border-slate-200 p-8 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-2/3" />
          <div className="h-4 bg-slate-100 rounded w-full" />
          <div className="h-4 bg-slate-100 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div>
        <PageHeader title="Complaint" />
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-sm max-w-2xl">
          {error || 'Complaint could not be loaded.'}
        </div>
        <Link href={backHref} className="inline-block mt-4 text-crimson hover:underline text-sm">
          ← Back to list
        </Link>
      </div>
    );
  }

  const createdDate = new Date(complaint.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const updatedDate = new Date(complaint.updatedAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const currentActions = canManageComplaints
    ? (ACTION_CONFIG[complaint.status] ?? {})
    : {};
  const actionEntries = Object.entries(currentActions) as [ComplaintStatus, ActionConfig][];

  const panelCfg = pendingAction ? (currentActions[pendingAction] ?? null) : null;

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <button
          onClick={() => router.push(backHref)}
          className="text-slate-400 hover:text-slate-600 text-sm transition-colors"
        >
          ← Back
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-bold text-harvard-dark leading-snug">
              {complaint.subject}
            </h1>
            <StatusBadge status={complaint.status} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
            <span>
              Submitted by{' '}
              <span className="font-medium text-slate-600">{complaint.createdBy?.name}</span>
            </span>
            <span>Opened {createdDate}</span>
            {updatedDate !== createdDate && <span>Updated {updatedDate}</span>}
          </div>
        </div>

        {/* Description */}
        <div className="px-8 py-6 border-b border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-2">Description</p>
          <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
            {complaint.description}
          </p>
        </div>

        {/* Submission attachments */}
        {complaint.attachments.length > 0 && (
          <div className="px-8 py-4 border-b border-slate-100">
            <AttachmentList
              attachments={complaint.attachments}
              label="Attachments"
            />
          </div>
        )}

        {/* Submitter info */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 text-xs text-slate-500 flex flex-wrap gap-6">
          <span>
            Email:{' '}
            <span className="text-slate-700">{complaint.createdBy?.email}</span>
          </span>
          <span>
            Role:{' '}
            <span className="text-slate-700">
              {complaint.createdBy?.role === 'complaint_director'
                ? 'Complaint Director'
                : complaint.createdBy?.role
                  ? complaint.createdBy.role.charAt(0).toUpperCase() + complaint.createdBy.role.slice(1)
                  : ''}
            </span>
          </span>
        </div>

        {/* Remark + action attachments (close / reject) */}
        {(complaint.remark || complaint.actionAttachments.length > 0) && (
          <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 space-y-3">
            {complaint.remark && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                  {complaint.status === 'rejected' ? 'Rejection remark' : 'Closing remark'}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {complaint.remark}
                </p>
              </div>
            )}
            {complaint.actionAttachments.length > 0 && (
              <AttachmentList
                attachments={complaint.actionAttachments}
                label={complaint.status === 'rejected' ? 'Rejection attachments' : 'Closing attachments'}
              />
            )}
          </div>
        )}

        {/* Action buttons — right-aligned, primary style */}
        {canManageComplaints && actionEntries.length > 0 && !pendingAction && (
          <div className="px-8 py-5 flex items-center justify-end gap-2 flex-wrap">
            {actionEntries.map(([target, cfg]) => (
              <button
                key={target}
                onClick={() => handleAction(target, cfg)}
                disabled={updating}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  cfg.danger
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-crimson hover:bg-crimson-dark text-white'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        )}

        {/* Remark + file panel (shown when a panel-requiring action is pending) */}
        {pendingAction && panelCfg && (
          <div className="px-8 py-6 border-t border-slate-100 space-y-4">
            <p className="text-sm font-semibold text-slate-700">
              {panelCfg.label}
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Remark{' '}
                <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.currentTarget.value)}
                rows={3}
                placeholder={
                  pendingAction === 'rejected'
                    ? 'Explain why this complaint is being rejected…'
                    : 'Add a closing note…'
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Attachments{' '}
                <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <FilePicker files={actionFiles} onChange={setActionFiles} />
            </div>

            {actionError && (
              <p className="text-red-600 text-xs">{actionError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={cancelPanel}
                disabled={updating}
                className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => submitStatusChange(pendingAction, remark, actionFiles)}
                disabled={updating}
                className={`px-5 py-2 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                  panelCfg.danger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-crimson hover:bg-crimson-dark'
                }`}
              >
                {updating ? 'Saving…' : `Confirm ${panelCfg.label}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
