import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNTS } from '../lib/api';
import { BrandMark } from '../components/StatusBadges';

export function AuthPage() {
  const { signIn, signUpResident, mode, t } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const profile =
        tab === 'signin'
          ? await signIn(email, password)
          : await signUpResident({ email, password, fullName, phone });
      navigate(profile.role === 'officer' ? '/officer' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const profile = await signIn(demoEmail, demoPassword);
      navigate(profile.role === 'officer' ? '/officer' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 py-2 lg:grid-cols-12 lg:py-8">
      {/* Editorial overview column */}
      <section className="space-y-6 lg:col-span-6 lg:pr-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Community Alert &amp; Accountability Prototype</span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandMark />
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              SafeStep
            </h1>
          </div>
          <p className="text-lg font-medium leading-relaxed text-ink-muted">
            {t.appTagline}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <BellRing className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">One-tap resident action</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Clear flood and landslide steps in English, Sinhala, or Tamil with offline-saved replies.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Users className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Privacy-first buddy check</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                If a reply window passes, accepted neighbours see only the household name to phone first.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-safe-soft text-safe">
              <ClipboardCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Live priority ranking</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Officers immediately see who needs help, who has not replied, and transparent priority reasons.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sign in / Sign up card */}
      <section className="space-y-5 lg:col-span-6">
        <div className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7">
          <div className="mb-5 grid grid-cols-2 rounded-xl border border-line bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`min-h-[42px] rounded-lg text-sm font-bold transition-colors ${
                tab === 'signin' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.signIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
              }}
              className={`min-h-[42px] rounded-lg text-sm font-bold transition-colors ${
                tab === 'signup' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-fullname" className="mb-1.5 block text-sm font-semibold text-ink">
                    {t.fullName}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                    {t.phoneOptional}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-ink">
                {t.email}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-ink">
                {t.password}
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="press-scale flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm hover:bg-brand-hover disabled:opacity-60"
            >
              <span>{submitting ? t.loading : tab === 'signin' ? t.signIn : t.signUp}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-ink-subtle">
            Public sign-up creates resident accounts only. Officer accounts are provisioned by the seed script.
          </p>
        </div>

        {/* Quick Demo Access panel (shown only when running in Local Demo Mode) */}
        {mode === 'demo' && (
          <div className="rounded-3xl border border-brand-border bg-brand-soft/60 p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-brand">Quick Demo Access</h2>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-brand border border-brand-border">
                One-click sign in
              </span>
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleDemoLogin(acct.email, acct.password)}
                  className="press-scale flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-border bg-surface p-3 text-left transition-colors hover:border-brand disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink">{acct.label}</span>
                      <span className="rounded-md bg-surface-subtle px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                        {acct.role}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">{acct.note}</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
