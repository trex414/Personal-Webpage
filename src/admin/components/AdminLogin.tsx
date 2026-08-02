import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { sendAdminPasswordReset, signInAdmin, signInWithGoogle } from '../../lib/supabase';

const AdminLogin = ({ error, onError, onSignedIn }: { error: string | null; onError: (message: string | null) => void; onSignedIn: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    onError(null);
    try {
      const session = await signInAdmin(email, password);
      onSignedIn(session.email);
    } catch (loginError) {
      onError(loginError instanceof Error ? loginError.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-950 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-8 lg:p-12">
          <div className="inline-flex rounded-xl bg-slate-950 p-3 text-amber-400"><ShieldCheck size={28} /></div>
          <h1 className="mt-8 text-4xl font-black tracking-tight text-slate-950">Your portfolio command center.</h1>
          <p className="mt-4 max-w-md text-lg text-slate-900">Edit content, manage media and messages, preview drafts, publish confidently, and restore earlier versions.</p>
          <div className="mt-9 rounded-2xl bg-white/75 p-5 backdrop-blur">
            <p className="flex items-center font-bold"><Sparkles className="mr-2" size={19} /> Want to explore first?</p>
            <p className="mt-2 text-sm text-slate-700">The interactive demo uses public sample content and cannot read or change private portfolio data.</p>
            <Link to="/admin/demo" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-slate-950 px-5 py-3 font-bold text-white hover:bg-slate-800">
              Try the admin demo <ArrowRight className="ml-2" size={18} />
            </Link>
          </div>
        </div>
        <form onSubmit={submit} className="p-7 sm:p-10 lg:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-700">Owner access</p>
          <h2 className="mt-2 text-3xl font-black">Sign in securely</h2>
          <p className="mt-2 text-sm text-slate-600">Only the authorized owner account can access private data or publish changes.</p>
          {error && <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}
          {notice && <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">{notice}</div>}
          <div className="mt-7 space-y-4">
            <label className="block"><span className="text-sm font-semibold">Email</span><input className="admin-input mt-1.5" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
            <label className="block"><span className="text-sm font-semibold">Password</span><input className="admin-input mt-1.5" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>
          </div>
          <button className="admin-primary-button mt-5 w-full justify-center" disabled={busy}>{busy ? 'Signing in…' : 'Sign in with password'}</button>
          <button type="button" className="admin-secondary-button mt-3 w-full justify-center" disabled={busy} onClick={async () => {
            setBusy(true); onError(null);
            try { await signInWithGoogle(); } catch (loginError) { onError(loginError instanceof Error ? loginError.message : 'Unable to start Google sign-in.'); setBusy(false); }
          }}>Continue with Google</button>
          <div className="mt-7 border-t border-slate-200 pt-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Account help</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button type="button" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-50" disabled={busy || resetBusy} onClick={async () => {
                onError(null); setNotice(null);
                if (!email.trim()) {
                  onError('Enter your owner email above before requesting a reset.');
                  return;
                }
                setResetBusy(true);
                try { await sendAdminPasswordReset(email); setNotice('Recovery email sent. Open the secure link in that email to choose a new password.'); } catch (resetError) { onError(resetError instanceof Error ? resetError.message : 'Unable to send password recovery.'); } finally { setResetBusy(false); }
              }}><KeyRound className="mr-2 shrink-0" size={17} /> {resetBusy ? 'Sending…' : 'Reset password'}</button>
              <Link to="/" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-amber-500"><ArrowLeft className="mr-2 shrink-0" size={17} /> Back to portfolio</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
