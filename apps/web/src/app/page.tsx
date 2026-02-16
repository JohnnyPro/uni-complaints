import Link from 'next/link';

const FEATURES = [
  {
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    title: 'Easy Submission',
    desc: 'Students and staff submit complaints with rich descriptions, categorized automatically for faster routing.',
  },
  {
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    title: 'Live Tracking',
    desc: 'Follow every complaint from open through in-progress to resolved. No more wondering about the status.',
  },
  {
    icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
    title: 'Role-based Access',
    desc: 'Students, staff, and admins each get a tailored experience with appropriate permissions and views.',
  },
  {
    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    title: 'Admin Control',
    desc: 'Administrators review, triage, and resolve complaints efficiently with a structured workflow.',
  },
];

const STEPS = [
  { num: '01', title: 'Register', desc: 'Create your account and pick your role.' },
  { num: '02', title: 'Get Approved', desc: 'An administrator reviews and approves your account.' },
  { num: '03', title: 'Submit', desc: 'Describe your issue with a clear subject and details.' },
  { num: '04', title: 'Track', desc: 'Watch the status flow from open to resolved to closed.' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-harvard-dark rounded-lg flex items-center justify-center">
              <span className="text-crimson font-bold text-sm">U</span>
            </div>
            <span className="text-harvard-dark font-bold text-base tracking-tight">
              UniComplaints
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-slate-600 hover:text-crimson text-sm font-medium transition-colors px-4 py-2 rounded-lg hover:bg-slate-50"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="bg-crimson hover:bg-crimson-dark text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-harvard-dark via-harvard-medium to-harvard-dark opacity-[0.03]" />
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-28 text-center relative">
          <div className="inline-flex items-center gap-2 bg-crimson/10 text-crimson text-xs font-semibold px-4 py-1.5 rounded-full mb-8 border border-crimson/20">
            <span className="w-1.5 h-1.5 rounded-full bg-crimson inline-block animate-pulse" />
            Transparent &middot; Trackable &middot; Fair
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-harvard-dark max-w-3xl mx-auto leading-[1.1] tracking-tight">
            University Complaint{' '}
            <span className="text-crimson">
              Management
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Submit, track, and resolve complaints through a single unified
            platform. Students and staff get transparency; administration gets
            control.
          </p>

          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <Link
              href="/register"
              className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-8 py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-crimson/20 hover:shadow-xl hover:shadow-crimson/30"
            >
              Submit a Complaint
            </Link>
            <Link
              href="/login"
              className="bg-white hover:bg-slate-50 text-harvard-dark font-semibold px-8 py-3.5 rounded-xl transition-colors border border-slate-200 text-sm"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-8 max-w-md mx-auto">
            {[
              { val: '100%', label: 'Transparent' },
              { val: '4-Step', label: 'Workflow' },
              { val: 'Real-time', label: 'Tracking' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-extrabold text-harvard-dark">{s.val}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-crimson text-sm font-semibold tracking-wide uppercase">
              Features
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-harvard-dark">
              Everything you need
            </h2>
            <p className="mt-3 text-slate-500 max-w-lg mx-auto">
              A complete complaint management system designed for university
              environments.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-slate-200 p-8 hover:border-crimson/40 hover:shadow-lg hover:shadow-crimson/5 transition-all"
              >
                <div className="w-12 h-12 bg-crimson/10 rounded-xl flex items-center justify-center mb-5">
                  <svg
                    className="w-6 h-6 text-crimson"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={f.icon}
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-harvard-dark">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-crimson text-sm font-semibold tracking-wide uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-harvard-dark">
              Four simple steps
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.num} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-4rem)] h-px bg-slate-200" />
                )}
                <div className="text-center">
                  <div className="w-16 h-16 bg-harvard-dark text-white rounded-2xl flex items-center justify-center mx-auto text-xl font-extrabold mb-4">
                    {s.num}
                  </div>
                  <h3 className="text-base font-bold text-harvard-dark">{s.title}</h3>
                  <p className="text-sm text-slate-500 mt-1.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-harvard-dark py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Ready to get started?
          </h2>
          <p className="mt-4 text-slate-400 text-lg">
            Create your account and submit your first complaint in under a
            minute.
          </p>
          <Link
            href="/register"
            className="inline-block mt-8 bg-crimson hover:bg-crimson-dark text-white font-semibold px-10 py-4 rounded-xl transition-colors text-sm shadow-lg shadow-crimson/30"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-harvard-darker py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-crimson rounded flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">U</span>
            </div>
            <span className="text-slate-400 text-sm font-medium">
              UniComplaints
            </span>
          </div>
          <p className="text-slate-500 text-xs">
            University Complaint Management Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
