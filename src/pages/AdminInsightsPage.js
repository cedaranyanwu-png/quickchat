import React, { useEffect, useState } from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { adminRequest } from '../api';
import TrafficVisitsPanel from '../components/admin/TrafficVisitsPanel';
import GoogleSearchConsolePanel from '../components/admin/GoogleSearchConsolePanel';

export default function AdminInsightsPage() {
  const location = useLocation();
  const isTraffic = location.pathname.replace(/\\/+$/, '') === '/admin/traffic';
  const [identity, setIdentity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminRequest('/admin/me')
      .then((data) => { if (active) setIdentity(data); })
      .catch((err) => { if (active) setError(err.message || 'Administrator access is required.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50"><p className="text-sm font-semibold text-slate-500">Checking administrator access…</p></div>;
  if (!identity) return <Navigate to="/admin" replace />;
  const permissions = new Set(identity.permissions || []);
  const allowed = permissions.has('*') || permissions.has(isTraffic ? 'analytics.view' : 'settings.manage');
  if (!allowed) return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><div className="max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center"><h1 className="text-lg font-black text-slate-900">Access restricted</h1><p className="mt-2 text-sm text-slate-500">Your administrator role does not have permission to view this page.</p><Link to="/admin" className="mt-5 inline-flex rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white no-underline">Return to console</Link></div></main>;

  return <main className="min-h-screen bg-[#f5f7fb] text-slate-800">
    <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
      <div className="flex items-center gap-3"><Link to="/admin" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 no-underline hover:border-blue-300 hover:text-blue-700" aria-label="Back to admin console"><i className="fa-solid fa-arrow-left" /></Link><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-blue-600">QuickChat administration</p><h1 className="mt-1 text-lg font-black text-slate-900">{isTraffic ? 'Traffic & bot security' : 'Google Search Console'}</h1></div></div>
      <Link to="/admin" className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 no-underline hover:bg-slate-50">Console home</Link>
    </header>
    <div className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-7">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {isTraffic ? <TrafficVisitsPanel /> : <GoogleSearchConsolePanel />}
    </div>
  </main>;
}
