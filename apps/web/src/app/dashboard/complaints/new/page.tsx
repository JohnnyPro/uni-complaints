'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';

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
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {f.type.startsWith('image/') ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              )}
            </svg>
            <span className="max-w-[140px] truncate">{f.name}</span>
            <span className="text-slate-400 shrink-0">
              {(f.size / 1024).toFixed(0)} KB
            </span>
            <button
              type="button"
              onClick={() => onChange(files.filter((_, j) => j !== i))}
              className="text-slate-400 hover:text-red-500 leading-none ml-0.5"
            >
              ×
            </button>
          </div>
        ))}
        {files.length < 5 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-crimson hover:bg-crimson/10 px-3 py-1.5 rounded-lg border border-dashed border-crimson/40 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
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
      <p className="text-[11px] text-slate-400 mt-1">
        Up to 5 files · JPEG, PNG, WebP, GIF, or PDF · Max 10 MB each
      </p>
    </div>
  );
}

export default function NewComplaintPage() {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('subject', subject);
      form.append('description', description);
      for (const f of files) form.append('files', f);

      const res = await fetch('/api/complaints', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({ message: 'Failed to submit' }));
        throw new Error(e.message || 'Failed to submit complaint');
      }
      router.push('/dashboard/complaints');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Submit a Complaint"
        subtitle="Describe your issue clearly so it can be addressed promptly"
      />

      <div className="max-w-2xl bg-white rounded-xl border border-slate-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Subject{' '}
              <span className="text-slate-400 font-normal">(minimum 5 characters)</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.currentTarget.value)}
              required
              minLength={5}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent transition-shadow"
              placeholder="e.g. Library closing times, Lab equipment issue…"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description{' '}
              <span className="text-slate-400 font-normal">(minimum 20 characters)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.currentTarget.value)}
              required
              minLength={20}
              rows={7}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent resize-none transition-shadow"
              placeholder="Please describe the issue in detail — when it happened, who was involved, and what outcome you expect…"
            />
            <p className="text-xs text-slate-400 mt-1 text-right">
              {description.length} chars
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Attachments{' '}
              <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <FilePicker files={files} onChange={setFiles} />
          </div>

          {error && (
            <div className="flex items-start gap-2 text-red-700 text-sm bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              <span className="mt-0.5 shrink-0">⚠</span>
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="bg-crimson hover:bg-crimson-dark disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
            >
              {submitting ? 'Submitting…' : 'Submit Complaint'}
            </button>
            <Link
              href="/dashboard/complaints"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors inline-block"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
