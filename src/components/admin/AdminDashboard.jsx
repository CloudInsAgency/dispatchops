import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification,
  sendPasswordResetEmail, signOut,
} from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { FiRefreshCw, FiLogOut, FiDownload, FiSearch } from 'react-icons/fi';

/* Platform owner dashboard. Access is decided by the server (api/admin-overview.js):
   only emails in ADMIN_EMAILS, and only once the address is verified. This page
   holds no data of its own and shows nothing until the server says yes. */

const STATUS = {
  active: { label: 'Paying', cls: 'bg-green-100 text-green-800' },
  trialing: { label: 'On trial', cls: 'bg-blue-100 text-blue-800' },
  trial_expired: { label: 'Trial expired', cls: 'bg-gray-200 text-gray-700' },
  demo: { label: 'Demo account', cls: 'bg-indigo-100 text-indigo-800' },
  active_unpaid: { label: 'Free access (no payment)', cls: 'bg-purple-100 text-purple-800' },
  past_due: { label: 'Payment failed', cls: 'bg-red-100 text-red-800' },
  unpaid: { label: 'Unpaid', cls: 'bg-red-100 text-red-800' },
  cancelled: { label: 'Cancelled', cls: 'bg-amber-100 text-amber-800' },
  canceled: { label: 'Cancelled', cls: 'bg-amber-100 text-amber-800' },
};
const statusOf = (s) => STATUS[s] || { label: s || 'Unknown', cls: 'bg-gray-100 text-gray-600' };
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—');
const daysFromNow = (v) => (v ? Math.ceil((new Date(v).getTime() - Date.now()) / 864e5) : null);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');

const Card = ({ label, value, sub }) => (
  <div className="bg-white rounded-xl ring-1 ring-gray-200 p-4">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
    <p className="mt-1 text-2xl font-extrabold text-gray-900">{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
  </div>
);

function SignIn() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      if (mode === 'create') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(cred.user);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      const code = err?.code || '';
      setMsg(
        code.includes('email-already-in-use') ? 'That email already has a login. Use "Sign in" instead, or "Forgot password?" if you don\'t know the password.'
          : code.includes('weak-password') ? 'Use a password of at least 8 characters.'
            : code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') ? 'Email or password is incorrect.'
              : 'Something went wrong. Please try again.',
      );
    } finally { setBusy(false); }
  };

  const reset = async () => {
    if (!email) { setMsg('Enter your email first.'); return; }
    try { await sendPasswordResetEmail(auth, email); setMsg('Password reset email sent. Check your inbox (and spam), set a new password, then sign in here.'); } catch { setMsg('Could not send the reset email.'); }
  };

  return (
    <div className="min-h-screen bg-[#EEF3F9] flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 p-7">
        <img src="/logo.png" alt="" width="44" height="44" className="h-11 w-11 rounded-lg mx-auto" />
        <h1 className="mt-4 text-xl font-extrabold text-center text-gray-900">Admin dashboard</h1>
        <p className="mt-1 text-sm text-center text-gray-500">{mode === 'create' ? 'Create your admin login' : 'Sign in'}</p>
        <label className="block mt-6 text-sm font-medium text-gray-700">Email</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username"
          className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-lg" />
        <label className="block mt-4 text-sm font-medium text-gray-700">Password</label>
        <input type="password" required minLength={mode === 'create' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === 'create' ? 'new-password' : 'current-password'} className="mt-1 w-full px-3 py-2.5 border border-gray-300 rounded-lg" />
        {msg && <p className={`mt-3 text-sm ${msg.startsWith('Password reset email sent') ? 'text-green-700' : 'text-red-600'}`}>{msg}</p>}
        <button disabled={busy} className="mt-5 w-full bg-brand-navy text-white py-2.5 rounded-lg font-bold hover:bg-brand-navyDark disabled:opacity-50">
          {busy ? 'Please wait…' : mode === 'create' ? 'Create login' : 'Sign in'}
        </button>
        <div className="mt-4 flex justify-between text-sm">
          <button type="button" onClick={() => { setMode(mode === 'create' ? 'signin' : 'create'); setMsg(''); }} className="text-brand-navy font-semibold">
            {mode === 'create' ? 'I already have a login' : 'First time? Create login'}
          </button>
          {mode === 'signin' && <button type="button" onClick={reset} className="text-gray-500">Forgot password?</button>}
        </div>
      </form>
    </div>
  );
}

const AdminDashboard = () => {
  const { currentUser, loading } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hideTests, setHideTests] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [q, setQ] = useState('');
  const [verifySent, setVerifySent] = useState(false);

  const load = useCallback(async () => {
    if (!currentUser) return;
    setBusy(true); setError('');
    try {
      await currentUser.reload();
      const idToken = await currentUser.getIdToken(true);
      const res = await fetch('/api/admin-overview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
      const body = await res.json();
      if (!res.ok) { setData(null); setError(body.error || 'Could not load.'); } else setData(body);
    } catch { setError('Could not load the dashboard. Check your connection.'); } finally { setBusy(false); }
  }, [currentUser]);

  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    const list = (data?.companies || []).filter((r) => !(hideTests && r.isTest));
    const needle = q.trim().toLowerCase();
    return list.filter((r) =>
      (statusFilter === 'all' || r.status === statusFilter || (statusFilter === 'cancelled' && r.status === 'canceled'))
      && (!needle || [r.company, r.ownerName, r.ownerEmail, r.phone, r.promoCode].join(' ').toLowerCase().includes(needle)));
  }, [data, hideTests, statusFilter, q]);

  const stats = useMemo(() => {
    const all = (data?.companies || []).filter((r) => !r.isDemo && !(hideTests && r.isTest));
    const by = (s) => all.filter((r) => r.status === s).length;
    const week = all.filter((r) => r.signedUpAt && Date.now() - new Date(r.signedUpAt).getTime() < 7 * 864e5).length;
    const mrr = all.filter((r) => r.status === 'active').reduce((sum, r) => sum + (r.monthlyPrice || 0), 0);
    const codes = data?.promoCodes || [];
    return { total: all.length, paying: by('active'), trial: by('trialing'), expired: by('trial_expired'), lost: by('cancelled') + by('canceled') + by('past_due') + by('unpaid'), week, mrr, codesUsed: codes.filter((c) => c.used).length, codesTotal: codes.length };
  }, [data, hideTests]);

  const exportCsv = () => {
    const cols = ['company', 'ownerName', 'ownerEmail', 'phone', 'signedUpAt', 'plan', 'status', 'trialEndsAt', 'currentPeriodEnd', 'technicians', 'jobs', 'lastJobAt', 'promoCode'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `cloud-dispatch-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  if (!currentUser) return <SignIn />;

  if (error === 'verify-email') {
    return (
      <div className="min-h-screen bg-[#EEF3F9] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl ring-1 ring-gray-200 p-7 text-center">
          <h1 className="text-xl font-extrabold text-gray-900">Confirm your email</h1>
          <p className="mt-2 text-gray-600">We sent a link to <strong>{currentUser.email}</strong>. Tap it, then come back and press the button below. This keeps anyone else from using your address to get in.</p>
          <div className="mt-5 flex flex-col gap-2">
            <button onClick={load} className="bg-brand-navy text-white py-2.5 rounded-lg font-bold">I've confirmed it</button>
            <button onClick={async () => { await sendEmailVerification(currentUser); setVerifySent(true); }} className="text-brand-navy font-semibold py-2">
              {verifySent ? 'Sent again. Check your inbox (and spam).' : 'Resend the email'}
            </button>
            <button onClick={() => signOut(auth)} className="text-gray-500 text-sm">Sign out</button>
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-[#EEF3F9] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl ring-1 ring-gray-200 p-7 text-center">
          <h1 className="text-xl font-extrabold text-gray-900">No access</h1>
          <p className="mt-2 text-gray-600">{error}</p>
          <p className="mt-1 text-sm text-gray-500">Signed in as {currentUser.email}</p>
          <button onClick={() => signOut(auth)} className="mt-5 bg-brand-navy text-white px-5 py-2.5 rounded-lg font-bold">Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF3F9]">
      <header className="bg-brand-navyDark text-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <img src="/logo.png" alt="" width="32" height="32" className="h-8 w-8 rounded-md bg-white" />
            <span className="font-extrabold truncate">Cloud Dispatch Ops · Admin</span>
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={load} disabled={busy} className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-sm font-semibold">
              <FiRefreshCw className={busy ? 'animate-spin' : ''} /> <span className="hidden sm:inline">Refresh</span>
            </button>
            <button onClick={() => signOut(auth)} className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-sm font-semibold">
              <FiLogOut /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {!data ? <p className="text-gray-500">Loading…</p> : (
          <>
            <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              <Card label="Companies" value={stats.total} />
              <Card label="Paying" value={stats.paying} />
              <Card label="On trial" value={stats.trial} />
              <Card label="Trial expired" value={stats.expired} />
              <Card label="Cancelled / failed" value={stats.lost} />
              <Card label="New this week" value={stats.week} />
              <Card label="Monthly revenue" value={`$${stats.mrr.toLocaleString()}`} sub="from paying plans" />
              <Card label="Promo codes used" value={`${stats.codesUsed} / ${stats.codesTotal}`} />
            </section>

            <section className="bg-white rounded-xl ring-1 ring-gray-200">
              <div className="p-4 flex flex-col md:flex-row md:items-center gap-3 border-b border-gray-200">
                <h2 className="font-extrabold text-gray-900 mr-auto">Customers <span className="text-gray-400 font-semibold">({rows.length})</span></h2>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone…" className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-full md:w-64" />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="all">All statuses</option>
                  <option value="active">Paying</option>
                  <option value="trialing">On trial</option>
                  <option value="trial_expired">Trial expired</option>
                  <option value="active_unpaid">Free access (no payment)</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="past_due">Payment failed</option>
                </select>
                <label className="inline-flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" checked={hideTests} onChange={(e) => setHideTests(e.target.checked)} /> Hide test accounts
                </label>
                <button onClick={exportCsv} className="inline-flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50">
                  <FiDownload /> Export
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Company / owner</th>
                      <th className="px-4 py-3">Signed up</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Trial ends / renews</th>
                      <th className="px-4 py-3 text-right">Techs</th>
                      <th className="px-4 py-3 text-right">Jobs</th>
                      <th className="px-4 py-3">Last job</th>
                      <th className="px-4 py-3">Promo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rows.length === 0 && (
                      <tr><td colSpan={9} className="px-4 py-10 text-center text-gray-500">No customers match.</td></tr>
                    )}
                    {rows.map((r) => {
                      const st = statusOf(r.status);
                      const end = r.status === 'active' ? r.currentPeriodEnd : r.trialEndsAt;
                      const left = r.status === 'trialing' ? daysFromNow(r.trialEndsAt) : null;
                      return (
                        <tr key={r.companyId} className="align-top hover:bg-gray-50">
                          <td className="px-4 py-3 min-w-[14rem]">
                            <p className="font-semibold text-gray-900">{r.company}{r.isTest && <span className="ml-2 text-xs text-gray-400">TEST</span>}</p>
                            <p className="text-gray-600">{r.ownerName}</p>
                            <p className="text-gray-500">{r.ownerEmail && <a href={`mailto:${r.ownerEmail}`} className="hover:underline">{r.ownerEmail}</a>}</p>
                            {r.phone && <p className="text-gray-500"><a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a></p>}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">{fmtDate(r.signedUpAt)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{cap(r.plan)}{r.monthlyPrice ? <span className="text-gray-500"> · ${r.monthlyPrice}</span> : ''}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${st.cls}`}>{st.label}</span>
                            {r.trialBlocked && <p className="text-xs text-red-600 mt-1">Repeat phone number</p>}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {fmtDate(end)}
                            {left !== null && <p className="text-xs text-gray-500">{left > 0 ? `${left} day${left === 1 ? '' : 's'} left` : 'ends today'}</p>}
                          </td>
                          <td className="px-4 py-3 text-right">{r.technicians}</td>
                          <td className="px-4 py-3 text-right">{r.jobs ?? '—'}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{fmtDate(r.lastJobAt)}</td>
                          <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">{r.promoCode || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-white rounded-xl ring-1 ring-gray-200 p-4">
              <h2 className="font-extrabold text-gray-900">One-time promo codes</h2>
              <p className="text-sm text-gray-500">30 days free each. Used codes show who redeemed them.</p>
              <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {(data.promoCodes || []).map((c) => (
                  <div key={c.code} className={`rounded-lg px-3 py-2 text-sm ring-1 ${c.used ? 'bg-gray-50 ring-gray-200' : 'bg-green-50 ring-green-200'}`}>
                    <span className="font-mono font-semibold">{c.code}</span>
                    <span className={`ml-2 text-xs font-semibold ${c.used ? 'text-gray-500' : 'text-green-700'}`}>{c.used ? 'Used' : 'Available'}</span>
                    {c.used && <p className="text-xs text-gray-500 truncate">{c.email} · {fmtDate(c.usedAt)}</p>}
                  </div>
                ))}
              </div>
            </section>
            <p className="text-xs text-gray-400">Updated {new Date(data.generatedAt).toLocaleString()}</p>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
