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
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-5 py-1 sm:gap-6 lg:grid-cols-12 lg:gap-8 lg:py-6">
      {/* Dramatic Deep Ocean Editorial Showcase (appears below sign-in on mobile) */}
      <section className="hero-surface relative order-2 flex flex-col justify-between overflow-hidden rounded-[24px] p-5 text-white shadow-[var(--shadow-hero)] sm:rounded-[28px] sm:p-8 lg:order-1 lg:col-span-6">
        <div className="mesh-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-200 backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Community Alert &amp; Accountability</span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <BrandMark size="lg" />
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-[46px] sm:leading-[1.02]">
                SafeStep
              </h1>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-teal-50/85 sm:text-base">
              {t.appTagline}
            </p>
          </div>

          {/* Glassmorphic Live Priority Preview */}
          <div className="rounded-2xl border border-white/14 bg-white/[0.07] p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-semibold tracking-widest text-teal-200 uppercase">
                Priority Queue Logic
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-bold text-emerald-200">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                Live Triage
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-gradient-to-r from-red-600/85 to-red-700/75 px-3.5 py-2.5 text-sm shadow-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-100" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-bold leading-tight text-white">Need help · Medical</p>
                    <p className="truncate text-[11px] text-red-100/90">High, Mobility help, Elderly</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-extrabold text-white tabular-nums">180</span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-gradient-to-r from-amber-600/85 to-amber-700/75 px-3.5 py-2.5 text-sm shadow-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-amber-100" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-bold leading-tight text-white">No response</p>
                    <p className="truncate text-[11px] text-amber-100/90">High, Elderly</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-extrabold text-white tabular-nums">90</span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-gradient-to-r from-emerald-600/75 to-emerald-700/65 px-3.5 py-2.5 text-sm shadow-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-100" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-bold leading-tight text-white">Safe · Accounted</p>
                    <p className="truncate text-[11px] text-emerald-100/90">Listed after all others</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] font-bold tracking-wider uppercase text-emerald-100">
                  Last
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom capability pills */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 border-t border-white/12 pt-4 text-[12px] font-semibold text-teal-50/90 sm:mt-7 sm:grid-cols-3 sm:gap-2 sm:pt-5 sm:text-[11.5px]">
          <div className="flex items-center gap-2.5 sm:block sm:space-y-1">
            <BellRing className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
            <p className="leading-snug">EN · සිංහල · தமிழ்</p>
          </div>
          <div className="flex items-center gap-2.5 sm:block sm:space-y-1">
            <Users className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
            <p className="leading-snug">Private Buddy Check</p>
          </div>
          <div className="flex items-center gap-2.5 sm:block sm:space-y-1">
            <ClipboardCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <p className="leading-snug">Offline Saved Reply</p>
          </div>
        </div>
      </section>

      {/* Clean Elevated Auth Column (first on mobile for immediate sign-in) */}
      <section className="order-1 flex flex-col justify-center space-y-5 lg:order-2 lg:col-span-6">
        <div className="rounded-[24px] border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:rounded-[28px] sm:p-8">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-obsidian">
              {tab === 'signin' ? 'Welcome back' : 'Create resident account'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {tab === 'signin'
                ? 'Sign in to check your area alerts or manage responses.'
                : 'Register your household in under a minute.'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-2xl border border-line bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`min-h-[42px] rounded-xl text-sm font-bold transition-all ${
                tab === 'signin'
                  ? 'bg-surface text-obsidian shadow-xs'
                  : 'text-ink-muted hover:text-ink'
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
              className={`min-h-[42px] rounded-xl text-sm font-bold transition-all ${
                tab === 'signup'
                  ? 'bg-surface text-obsidian shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-fullname" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {t.fullName}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="input-modern h-12 w-full rounded-xl px-4 text-sm placeholder:text-ink-subtle"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {t.phoneOptional}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="input-modern h-12 w-full rounded-xl px-4 text-sm placeholder:text-ink-subtle"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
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
                className="input-modern h-12 w-full rounded-xl px-4 text-sm placeholder:text-ink-subtle"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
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
                  className="input-modern h-12 w-full rounded-xl pl-4 pr-11 text-sm placeholder:text-ink-subtle"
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
              className="press-scale mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-obsidian px-5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(11,31,36,0.55)] hover:bg-obsidian-soft disabled:opacity-60"
            >
              <span>{submitting ? t.loading : tab === 'signin' ? t.signIn : t.signUp}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 border-t border-line pt-4 text-center text-xs text-ink-subtle">
            <Lock className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
            <span>Public sign-up creates resident accounts only. Protected by RLS.</span>
          </p>
        </div>

        {/* Quick Demo Access panel (Local Demo Mode only) */}
        {mode === 'demo' && (
          <div className="rounded-3xl border border-brand-border bg-brand-soft/65 p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-extrabold text-brand">Quick Access</h3>
              <span className="rounded-full border border-brand-border bg-white px-2.5 py-0.5 text-[11px] font-bold text-brand">
                One-click sign in
              </span>
            </div>
            <div className="space-y-2">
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
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-obsidian">{acct.label}</span>
                          <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.pill}`}>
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
