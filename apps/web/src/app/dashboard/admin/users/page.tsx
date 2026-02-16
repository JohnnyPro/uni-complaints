'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useAuth, type UserRole } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { PageHeader } from '@/components/PageHeader';

interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: string;
  accountStatus: string;
  createdAt: string;
}

const ROLE_OPTIONS: UserRole[] = ['student', 'staff', 'complaint_director', 'admin'];

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  staff: 'Staff',
  complaint_director: 'Complaint Director',
  admin: 'Admin',
};

const STATUS_STYLES: Record<string, string> = {
  approved: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function UserManagementPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add user form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('student');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [authLoading, user, router]);

  function loadUsers() {
    if (user?.role !== 'admin') return;
    apiClient
      .get<ManagedUser[]>('/users')
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleApprove(id: string) {
    setProcessing(id);
    try {
      const updated = await apiClient.patch<ManagedUser>(
        `/users/${id}/approve`,
        {},
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...updated } : u)),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  }

  async function handleReject(id: string) {
    setProcessing(id);
    try {
      const updated = await apiClient.patch<ManagedUser>(
        `/users/${id}/reject`,
        {},
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...updated } : u)),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  }

  async function handleRoleChange(id: string, role: UserRole) {
    setProcessing(id);
    try {
      const updated = await apiClient.patch<ManagedUser>(
        `/users/${id}/role`,
        { role },
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...updated } : u)),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  }

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      return;
    }
    setProcessing(id);
    try {
      await apiClient.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
      setConfirmDelete(null);
    }
  }

  const passwordRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;

  async function handleAddUser(e: FormEvent) {
    e.preventDefault();
    setFormError('');

    if (newPassword.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }
    if (!passwordRegex.test(newPassword)) {
      setFormError(
        'Password must contain uppercase, lowercase, number, and special character (@$!%*?&)',
      );
      return;
    }

    setFormSubmitting(true);
    try {
      await apiClient.post('/users', {
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
      });
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('student');
      setShowAddForm(false);
      loadUsers();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to add user');
    } finally {
      setFormSubmitting(false);
    }
  }

  const pendingUsers = users.filter((u) => u.accountStatus === 'pending');
  const activeUsers = users.filter((u) => u.accountStatus !== 'pending');

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={`${users.length} user${users.length !== 1 ? 's' : ''}`}
        action={
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-crimson hover:bg-crimson-dark text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            {showAddForm ? 'Cancel' : '+ Add User'}
          </button>
        }
      />

      {/* Add user form */}
      {showAddForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <h3 className="text-sm font-semibold text-harvard-dark mb-4">
            Add New User
          </h3>
          <form onSubmit={handleAddUser} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.currentTarget.value)}
                required
                minLength={2}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent"
                placeholder="Jane Smith"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.currentTarget.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent"
                placeholder="user@university.edu"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.currentTarget.value)}
                required
                minLength={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent"
                placeholder="Min. 8 chars, mixed case, number, special"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Role
              </label>
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.currentTarget.value as UserRole)
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent bg-white"
              >
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                <option value="complaint_director">Complaint Director</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              {formError && (
                <p className="text-red-600 text-xs mb-2">{formError}</p>
              )}
              <button
                type="submit"
                disabled={formSubmitting}
                className="bg-crimson hover:bg-crimson-dark disabled:opacity-50 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                {formSubmitting ? 'Adding...' : 'Add User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse"
            >
              <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Pending approvals */}
          {pendingUsers.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-amber-700 mb-3">
                Pending Approvals ({pendingUsers.length})
              </h3>
              <div className="space-y-2">
                {pendingUsers.map((u) => (
                  <div
                    key={u.id}
                    className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-harvard-dark truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {u.email}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Requested role:{' '}
                        <span className="font-medium text-slate-600">
                          {ROLE_LABELS[u.role as UserRole] || u.role}
                        </span>{' '}
                        &middot;{' '}
                        {new Date(u.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleApprove(u.id)}
                        disabled={processing === u.id}
                        className="px-4 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(u.id)}
                        disabled={processing === u.id}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All users table */}
          <h3 className="text-sm font-semibold text-harvard-dark mb-3">
            All Users ({activeUsers.length})
          </h3>
          {activeUsers.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
              <p className="text-slate-500 text-sm">No users yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      User
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Role
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Joined
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-harvard-dark">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[u.accountStatus] || 'bg-slate-100 text-slate-600'}`}
                        >
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(
                              u.id,
                              e.currentTarget.value as UserRole,
                            )
                          }
                          disabled={processing === u.id}
                          className="px-2 py-1 border border-slate-200 rounded-md text-xs bg-white disabled:opacity-50"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/dashboard/admin/users/${u.id}`}
                            className="px-3 py-1 text-xs font-medium text-crimson hover:bg-crimson/10 rounded-md transition-colors"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => handleDelete(u.id)}
                            onBlur={() => {
                              if (confirmDelete === u.id) setConfirmDelete(null);
                            }}
                            disabled={processing === u.id}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors disabled:opacity-50 ${
                              confirmDelete === u.id
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'text-red-600 hover:bg-red-50'
                            }`}
                          >
                            {confirmDelete === u.id ? 'Confirm' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
