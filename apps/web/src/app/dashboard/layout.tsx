'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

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

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-crimson/20 text-crimson-light'
          : 'text-white/60 hover:bg-harvard-medium hover:text-white'
      }`}
    >
      {label}
    </Link>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-crimson border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const isComplaintDirector = user.role === 'complaint_director';
  const canManageComplaints = isAdmin || isComplaintDirector;

  async function handleLogout() {
    await logout();
    router.push('/login');
  }

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="w-56 bg-harvard-dark flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-crimson rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-xs">U</span>
            </div>
            <span className="text-white font-semibold text-sm tracking-tight">
              UniComplaints
            </span>
          </Link>
        </div>

        {/* Role badge */}
        <div className="px-5 py-3 border-b border-white/10">
          <span className="inline-block text-xs font-medium bg-crimson/20 text-crimson-light px-2 py-0.5 rounded">
            {user.role === 'complaint_director' ? 'Complaint Director' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          <NavLink
            href="/dashboard"
            label="Dashboard"
            active={pathname === '/dashboard'}
          />
          {canManageComplaints ? (
            <>
              <NavLink
                href="/dashboard/admin"
                label="All Complaints"
                active={pathname === '/dashboard/admin'}
              />
              {isAdmin && (
                <NavLink
                  href="/dashboard/admin/users"
                  label="Manage Users"
                  active={pathname.startsWith('/dashboard/admin/users')}
                />
              )}
            </>
          ) : (
            <NavLink
              href="/dashboard/complaints"
              label="My Complaints"
              active={pathname.startsWith('/dashboard/complaints')}
            />
          )}
          <NavLink
            href="/dashboard/profile"
            label="Profile"
            active={pathname === '/dashboard/profile'}
          />
        </nav>

        {/* User footer with avatar */}
        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 ${getAvatarColor(user.name)} rounded-full flex items-center justify-center shrink-0`}
            >
              <span className="text-white text-xs font-bold">
                {getInitials(user.name)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-medium truncate">
                {user.name}
              </p>
              <p className="text-white/40 text-xs truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 text-white/40 hover:text-crimson-light text-xs transition-colors w-full text-left"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-8 py-3.5 flex items-center justify-between">
          <p className="text-slate-500 text-sm">
            Welcome back,{' '}
            <span className="font-semibold text-harvard-dark">{user.name}</span>
          </p>
          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
            {user.role === 'complaint_director' ? 'Complaint Director' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </span>
        </header>

        <main className="flex-1 px-8 py-6">{children}</main>
      </div>
    </div>
  );
}
