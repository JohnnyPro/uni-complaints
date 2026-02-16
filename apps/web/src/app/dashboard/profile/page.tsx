'use client';

import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import { apiClient } from '@/lib/api-client';
import { PageHeader } from '@/components/PageHeader';

const AVATAR_COLORS = [
  'bg-rose-600',
  'bg-amber-600',
  'bg-emerald-600',
  'bg-cyan-600',
  'bg-violet-600',
  'bg-pink-600',
  'bg-teal-600',
  'bg-orange-600',
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

interface Profile {
  id: string;
  email: string;
  name: string;
  role: string;
  bio: string | null;
  phone: string | null;
  department: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');

  useEffect(() => {
    apiClient
      .get<Profile>('/profile')
      .then((p) => {
        setProfile(p);
        setBio(p.bio || '');
        setPhone(p.phone || '');
        setDepartment(p.department || '');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setMessage('');
    setSaving(true);
    try {
      const updated = await apiClient.patch<Profile>('/profile', {
        bio,
        phone,
        department,
      });
      setProfile(updated);
      setMessage('Profile updated successfully');
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Failed to update profile',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Upload failed');
      }
      const updated = await res.json();
      setProfile(updated);
      setMessage('Avatar updated');
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Failed to upload avatar',
      );
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Profile" />
        <div className="bg-white rounded-xl border border-slate-200 p-8 animate-pulse">
          <div className="h-20 w-20 bg-slate-200 rounded-full mx-auto mb-4" />
          <div className="h-4 bg-slate-200 rounded w-1/3 mx-auto" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div>
      <PageHeader title="Profile" subtitle="Manage your personal information" />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Avatar card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="relative inline-block">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover mx-auto"
              />
            ) : (
              <div
                className={`w-24 h-24 ${getAvatarColor(profile.name)} rounded-full flex items-center justify-center mx-auto`}
              >
                <span className="text-white text-2xl font-bold">
                  {getInitials(profile.name)}
                </span>
              </div>
            )}
          </div>

          <h2 className="text-lg font-bold text-harvard-dark mt-4">
            {profile.name}
          </h2>
          <p className="text-sm text-slate-500">{profile.email}</p>
          <p className="text-xs text-slate-400 mt-1">
            {profile.role === 'complaint_director' ? 'Complaint Director' : profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Member since{' '}
            {new Date(profile.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
            })}
          </p>

          <label
            className={`inline-block mt-5 px-4 py-2 bg-crimson hover:bg-crimson-dark text-white text-xs font-medium rounded-lg cursor-pointer transition-colors ${
              uploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {uploading ? 'Uploading...' : 'Change Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* Profile form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-8">
          <h3 className="text-sm font-semibold text-harvard-dark mb-5">
            Personal Information
          </h3>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  disabled
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.currentTarget.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.currentTarget.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent"
                  placeholder="e.g. Computer Science"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.currentTarget.value)}
                rows={4}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-crimson focus:border-transparent resize-none"
                placeholder="Tell us a bit about yourself..."
              />
            </div>

            {message && (
              <p
                className={`text-xs font-medium ${
                  message.includes('success') || message.includes('updated')
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="bg-crimson hover:bg-crimson-dark disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
