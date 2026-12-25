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
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ACCOUNTS } from '../lib/api';
import { BrandMark } from '../components/StatusBadges';

const ROLE_STYLES = {
  officer: {
    pill: 'border-brand-border bg-brand-soft text-brand-hover',
    iconBg: 'bg-brand-soft text-brand-hover',
    badge: 'Officer',
  },
  resident: {
    pill: 'border-sky-200 bg-sky-50 text-sky-700',
    iconBg: 'bg-sky-50 text-sky-700',
    badge: 'Resident',
  },
  buddy: {
    pill: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    iconBg: 'bg-indigo-50 text-indigo-700',
    badge: 'Buddy',
  },
} as const;

export function AuthPage() {
  const { signIn, signUpResident, mode, language, setLanguage, t } = useApp();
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
    <div className="grid min-h-[calc(100dvh-28px)] w-full grid-cols-1 lg:grid-cols-12">
      {/* Right on mobile (sign-in first), Right column on desktop */}
      <section className="order-1 flex flex-col justify-between bg-surface px-5 py-7 sm:px-10 lg:order-2 lg:col-span-5 lg:px-12 lg:py-10">
        {/* Top micro-bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-extrabold tracking-tight text-obsidian">
              SafeStep
            </span>
          </div>
          <span className="hidden text-xs font-semibold text-ink-subtle lg:inline-block">
            SafeStep Platform
          </span>

          <div
            className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
            role="group"
            aria-label="Language"
          >
            {(
              [
                { code: 'en', short: 'EN', label: 'English' },
                { code: 'si', short: 'සි', label: 'Sinhala' },
                { code: 'ta', short: 'த', label: 'Tamil' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                aria-label={opt.label}
                aria-pressed={language === opt.code}
                className={`min-h-[28px] min-w-[30px] rounded-md px-2 text-[11px] font-bold transition-all ${
                  language === opt.code
                    ? 'bg-surface text-obsidian shadow-xs'
                    : 'text-ink-subtle hover:text-ink'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>

        {/* Auth Form Container */}
        <div className="mx-auto my-8 w-full max-w-[400px] lg:my-auto">
          <div className="mb-7 space-y-1.5">
            <h1 className="font-display text-[28px] font-extrabold tracking-tight text-obsidian sm:text-3xl">
              {tab === 'signin' ? 'Sign in to SafeStep' : 'Create resident account'}
            </h1>
            <p className="text-sm text-ink-muted">
              {tab === 'signin'
                ? 'Access live alerts for your area or manage household responses.'
                : 'Register once to receive alerts and protect your household.'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl border border-line bg-canvas p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className={`min-h-[38px] rounded-lg text-[13px] font-bold transition-all ${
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
              className={`min-h-[38px] rounded-lg text-[13px] font-bold transition-all ${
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
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-fullname" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    {t.fullName}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Kasun Perera"
                    className="input-modern h-11 w-full rounded-xl px-3.5 text-sm placeholder:text-ink-subtle"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="mb-1.5 block text-[13px] font-semibold text-ink">
                    {t.phoneOptional}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="input-modern h-11 w-full rounded-xl px-3.5 text-sm placeholder:text-ink-subtle"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-[13px] font-semibold text-ink">
                {t.email}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-modern h-11 w-full rounded-xl px-3.5 text-sm placeholder:text-ink-subtle"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-[13px] font-semibold text-ink">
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
                  className="input-modern h-11 w-full rounded-xl pl-3.5 pr-10 text-sm placeholder:text-ink-subtle"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-subtle hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="press-scale mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-obsidian px-4 text-sm font-bold text-white shadow-sm hover:bg-obsidian-soft disabled:opacity-60"
            >
              <span>{submitting ? t.loading : tab === 'signin' ? t.signIn : t.signUp}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Local Demo Quick Access (shown only when Supabase env vars are unset) */}
          {mode === 'demo' && (
            <div className="mt-7 space-y-2.5 border-t border-line pt-6">
              <p className="text-[11px] font-bold uppercase tracking-widest text-ink-subtle">
                Quick Access Accounts
              </p>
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
                    className="press-scale flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-3 text-left transition-all hover:border-line-strong hover:bg-surface disabled:opacity-60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-bold text-ink">{acct.label}</span>
                          <span className={`rounded-md border px-1.5 py-0.2 text-[9.5px] font-bold uppercase ${style.pill}`}>
                            {style.badge}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-ink-subtle">
          <Lock className="h-3 w-3 shrink-0 text-brand" aria-hidden="true" />
          <span>Public sign-up creates resident accounts only. Protected by Row Level Security.</span>
        </p>
      </section>

      {/* Left Architectural Product Showcase Stage */}
      <section className="stage-dark relative order-2 flex flex-col justify-between overflow-hidden px-6 py-10 text-white sm:px-10 lg:order-1 lg:col-span-7 lg:px-14 lg:py-12">
        <div className="dot-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* Desktop Brand Lockup */}
        <div className="relative flex items-center gap-3">
          <BrandMark size="md" />
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight text-white leading-none">
              SafeStep
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-400">
              Community Alert &amp; Accountability
            </p>
          </div>
        </div>

        {/* Hero Headline & Floating Product Bento */}
        <div className="relative my-10 max-w-xl space-y-8 lg:my-auto">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-1 text-[11px] font-semibold text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Real-time household triage
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
              Turn every alert into a verified response.
            </h2>
            <p className="text-[15px] leading-relaxed text-slate-300 sm:text-base">
              Clear flood and landslide actions for residents in English, Sinhala, and Tamil.
              Transparent priority ranking and accountability for duty officers.
            </p>
          </div>

          {/* Floating Modern Bento Preview Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md sm:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-teal-300">
                  Live Priority Queue
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Synced
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-rose-400/20 bg-rose-500/15 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-rose-100">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-300" />
                    Need help · Medical · Elderly
                  </span>
                  <span className="font-mono font-bold text-rose-200 tabular-nums">180 pts</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-500/15 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-amber-100">
                    <Clock className="h-3.5 w-3.5 text-amber-300" />
                    No response · High · Mobility
                  </span>
                  <span className="font-mono font-bold text-amber-200 tabular-nums">100 pts</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/12 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-emerald-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                    Safe · Confirmed
                  </span>
                  <span className="font-mono text-[10.5px] font-bold uppercase text-emerald-200">Last</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <Users className="mb-2 h-4.5 w-4.5 text-indigo-300" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-white">Privacy-first Buddy Check</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Neighbours see only the household name once the reply window expires.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <WifiOff className="mb-2 h-4.5 w-4.5 text-amber-300" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-white">Offline Saved Reply</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Failed replies stay queued locally and auto-send on reconnect without duplicates.
              </p>
            </div>
          </div>
        </div>

        {/* Footer metadata */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>English · සිංහල · தமிழ்</span>
          <span>PostgreSQL · Auth · RLS · Realtime</span>
        </div>
      </section>
    </div>
  );
}
