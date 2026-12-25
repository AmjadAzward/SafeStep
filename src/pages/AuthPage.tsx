import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNTS } from '../lib/api';
import { BrandMark } from '../components/StatusBadges';

const ROLE_STYLES = {
  officer: {
    pill: 'border-brand-border bg-brand-soft text-brand',
    hover: 'hover:border-brand',
    iconBg: 'bg-brand-soft text-brand',
    badge: 'Officer',
  },
  resident: {
    pill: 'border-sky-200 bg-sky-50 text-sky-800',
    hover: 'hover:border-sky-400',
    iconBg: 'bg-sky-50 text-sky-700',
    badge: 'Resident',
  },
  buddy: {
    pill: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    hover: 'hover:border-indigo-400',
    iconBg: 'bg-indigo-50 text-indigo-700',
    badge: 'Buddy',
  },
} as const;

export function AuthPage() {
  const { signIn, signUpResident, mode, t } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 py-2 lg:grid-cols-12 lg:py-6">
      {/* Editorial overview column */}
      <section className="space-y-6 lg:col-span-6 lg:pr-3">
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
          <p className="max-w-lg text-base font-medium leading-relaxed text-ink-muted sm:text-lg">
            {t.appTagline}
          </p>
        </div>

        {/* 3-step visual flow */}
        <ol className="flex flex-wrap items-center gap-2 text-xs font-bold text-ink-muted">
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 shadow-xs">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-danger-soft text-[10px] font-extrabold text-danger">1</span>
            Alert issued
          </li>
          <li aria-hidden="true" className="text-line-strong">&rarr;</li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 shadow-xs">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-soft text-[10px] font-extrabold text-brand">2</span>
            One-tap reply
          </li>
          <li aria-hidden="true" className="text-line-strong">&rarr;</li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 shadow-xs">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-safe-soft text-[10px] font-extrabold text-safe">3</span>
            Ranked triage
          </li>
        </ol>

        {/* Live Priority Queue preview card */}
        <div className="overflow-hidden rounded-3xl border border-brand-border/80 bg-[#0b3e40] p-5 text-white shadow-[var(--shadow-card)]">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-widest text-teal-200 uppercase">
              Example Priority Ranking
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
              Pure scoring
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-danger px-3.5 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-100" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate font-bold leading-tight">Need help · Medical</p>
                  <p className="truncate text-[11px] text-red-100">High, Mobility help, Elderly</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-extrabold tabular-nums">180 pts</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-warn px-3.5 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-amber-100" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate font-bold leading-tight">No response</p>
                  <p className="truncate text-[11px] text-amber-100">High, Elderly</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-extrabold tabular-nums">90 pts</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-safe px-3.5 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-100" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate font-bold leading-tight">Safe · Confirmed</p>
                  <p className="truncate text-[11px] text-emerald-100">Always listed after others</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold uppercase tracking-wide text-emerald-100">Last</span>
            </div>
          </div>
        </div>

        {/* Concise capability highlights */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-danger-soft text-danger">
              <BellRing className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">English, Sinhala &amp; Tamil</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Clear flood &amp; landslide actions with offline saved replies that auto-retry online.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Privacy-first buddy check</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                After the reply window passes, accepted neighbours see only the household name.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-safe-soft text-safe">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Accountability at scale</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Atomic alert dispatch, phone/visit entries, assisted registration &amp; closed summaries.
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
              className={`min-h-[42px] rounded-lg text-sm font-bold transition-all ${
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
              className={`min-h-[42px] rounded-lg text-sm font-bold transition-all ${
                tab === 'signup' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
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
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="h-12 w-full rounded-xl border border-line bg-surface pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-subtle hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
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

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-ink-subtle">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Public sign-up creates resident accounts only. Officers are seeded.</span>
          </p>
        </div>

        {/* Quick Demo Access panel (shown only when running in Local Demo Mode) */}
        {mode === 'demo' && (
          <div className="rounded-3xl border border-brand-border bg-brand-soft/65 p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-brand">Quick Demo Access</h2>
                <p className="text-[11px] text-ink-muted">Explore all 3 perspectives with one click</p>
              </div>
              <span className="rounded-full border border-brand-border bg-white px-2.5 py-0.5 text-[11px] font-bold text-brand">
                200 households
              </span>
            </div>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acct) => {
                const isBuddy = acct.email.startsWith('buddy@');
                const style = isBuddy
                  ? ROLE_STYLES.buddy
                  : acct.role === 'officer'
                    ? ROLE_STYLES.officer
                    : ROLE_STYLES.resident;
                const Icon = isBuddy ? Users : acct.role === 'officer' ? ClipboardCheck : BellRing;
                return (
                  <button
                    key={acct.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleDemoLogin(acct.email, acct.password)}
                    className={`press-scale flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-border/80 bg-surface p-3.5 text-left transition-all disabled:opacity-60 ${style.hover} hover:shadow-xs`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}>
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-ink">{acct.label}</span>
                          <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.pill}`}>
                            {style.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-ink-muted">{acct.note}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
