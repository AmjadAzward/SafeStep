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
  Globe,
  Lock,
  Mail,
  Phone,
  User,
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
    <div className="grid min-h-dvh w-full grid-cols-1 lg:grid-cols-12">
      {/* Right on mobile (sign-in first), Right column on desktop */}
      <section className="relative order-1 flex flex-col justify-between gap-5 overflow-hidden bg-canvas px-5 py-6 sm:px-10 lg:order-2 lg:col-span-5 lg:px-10 lg:py-7">
        {/* Subtle ambient backdrop matching dark stage */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-400/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-400/8 blur-3xl"
          aria-hidden="true"
        />
        <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

        {/* Top micro-bar */}
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-extrabold tracking-tight text-obsidian">
              SafeStep
            </span>
          </div>
          <span className="hidden items-center gap-2 rounded-full border border-line bg-white/85 px-3 py-1.5 text-[11.5px] font-semibold text-ink-muted shadow-[var(--shadow-xs)] backdrop-blur-sm lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            {t.authPlatformLabel}
          </span>

          <div
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white/85 p-1 shadow-[var(--shadow-xs)] backdrop-blur-sm"
            role="group"
            aria-label="Language"
          >
            <Globe className="ml-1.5 h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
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
                className={`min-h-[26px] min-w-[28px] rounded-full px-2 text-[11px] font-bold transition-all ${
                  language === opt.code
                    ? 'bg-obsidian text-white shadow-xs'
                    : 'text-ink-subtle hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>

        {/* Auth Card Container */}
        <div className="relative mx-auto w-full max-w-[420px]">
          <div className="rounded-[26px] border border-line/90 bg-white/95 p-6 shadow-[0_24px_60px_-28px_rgba(10,15,28,0.18),0_2px_8px_rgba(10,15,28,0.03)] backdrop-blur-md sm:p-7">
            <div className="mb-6 space-y-1.5">
              <h1 className="font-display text-[26px] font-extrabold tracking-tight text-obsidian sm:text-[28px] sm:leading-tight">
                {tab === 'signin' ? t.authWelcomeTitle : t.authSignupTitle}
              </h1>
              <p className="text-[13.5px] leading-relaxed text-ink-muted">
                {tab === 'signin' ? t.authWelcomeSubtitle : t.authSignupSubtitle}
              </p>
            </div>

            {/* Smooth Sliding Segmented Control */}
            <div className="relative mb-6 grid grid-cols-2 rounded-xl border border-line bg-canvas p-1">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-surface shadow-[0_1px_3px_rgba(10,15,28,0.08),0_1px_2px_rgba(10,15,28,0.04)] ring-1 ring-black/[0.04] transition-transform duration-200 ease-out ${
                  tab === 'signup' ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setError(null);
                }}
                className={`relative z-10 min-h-[38px] rounded-lg text-[13px] font-bold transition-colors focus-visible:outline-offset-[-2px] ${
                  tab === 'signin' ? 'text-obsidian' : 'text-ink-muted hover:text-ink'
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
                className={`relative z-10 min-h-[38px] rounded-lg text-[13px] font-bold transition-colors focus-visible:outline-offset-[-2px] ${
                  tab === 'signup' ? 'text-obsidian' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.signUpTab}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-3 text-[13px] font-medium text-danger"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'signup' && (
                <>
                  <div className="group">
                    <label htmlFor="auth-fullname" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
                      {t.fullName}
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Kasun Perera"
                        className="input-modern h-11.5 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                      />
                    </div>
                  </div>
                  <div className="group">
                    <label htmlFor="auth-phone" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
                      {t.phoneOptional}
                    </label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="input-modern h-11.5 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="group">
                <label htmlFor="auth-email" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
                  {t.email}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="input-modern h-11.5 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                  />
                </div>
              </div>

              <div className="group">
                <label htmlFor="auth-password" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
                  {t.password}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="input-modern h-11.5 w-full rounded-xl pl-10 pr-10 text-sm placeholder:text-ink-subtle/80"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.authHidePassword : t.authShowPassword}
                    className="absolute right-1.5 top-1/2 flex h-8.5 w-8.5 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-subtle hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="group press-scale mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#172235] to-obsidian px-4 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(10,15,28,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all hover:from-[#1d2b42] hover:to-[#0d1424] hover:shadow-[0_12px_24px_-6px_rgba(10,15,28,0.52),inset_0_1px_0_rgba(255,255,255,0.18)] disabled:opacity-60"
              >
                <span>{submitting ? t.loading : tab === 'signin' ? t.signIn : t.signUp}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </form>

            {/* Local Demo Quick Access (shown only when Supabase env vars are unset) */}
            {mode === 'demo' && (
              <div className="mt-6 space-y-2.5 border-t border-line pt-5">
                <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                  {t.authQuickAccess}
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
                      className="group press-scale flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas/80 p-2.5 text-left transition-all hover:border-line-strong hover:bg-surface hover:shadow-[var(--shadow-card)] disabled:opacity-60"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}>
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-bold text-ink">{acct.label}</span>
                          <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${style.pill}`}>
                            {style.badge}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="relative flex justify-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-line/90 bg-white/80 px-3.5 py-1.5 text-center text-[11px] font-medium text-ink-subtle shadow-[var(--shadow-xs)] backdrop-blur-sm">
            <Lock className="h-3 w-3 shrink-0 text-brand" aria-hidden="true" />
            <span>{t.authSecurityNote}</span>
          </p>
        </div>
      </section>

      {/* Left Architectural Product Showcase Stage */}
      <section className="stage-dark relative order-2 flex flex-col gap-10 overflow-hidden px-6 py-10 text-white sm:px-10 lg:order-1 lg:col-span-7 lg:gap-12 lg:px-14 lg:py-12">
        <div className="dot-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* Brand Lockup */}
        <div className="relative flex shrink-0 items-center gap-3.5">
          <BrandMark size="md" />
          <div className="leading-tight">
            <p className="font-display text-xl font-extrabold tracking-tight text-white">
              SafeStep
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-400">
              {t.brandSubtitle}
            </p>
          </div>
        </div>

        {/* Hero Headline & Floating Product Bento */}
        <div className="relative flex flex-1 flex-col justify-center max-w-xl space-y-8">
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
              {t.authHeroTitle}
            </h2>
            <p className="text-[15px] leading-relaxed text-slate-300 sm:text-base">
              {t.authHeroBody}
            </p>
          </div>

          {/* Floating Modern Bento Preview Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md sm:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-teal-300">
                  {t.authPreviewQueueTitle}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {t.authPreviewSynced}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-rose-400/20 bg-rose-500/15 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-rose-100">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-300" />
                    {t.authPreviewNeedHelp}
                  </span>
                  <span className="font-mono font-bold text-rose-200 tabular-nums">{t.authPreviewNeedHelpSub}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-500/15 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-amber-100">
                    <Clock className="h-3.5 w-3.5 text-amber-300" />
                    {t.authPreviewNoResponse}
                  </span>
                  <span className="font-mono font-bold text-amber-200 tabular-nums">{t.authPreviewNoResponseSub}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/12 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-emerald-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                    {t.authPreviewSafe}
                  </span>
                  <span className="font-mono text-[10.5px] font-bold uppercase text-emerald-200">{t.authPreviewLast}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <Users className="mb-2 h-4.5 w-4.5 text-indigo-300" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-white">{t.authFeatureBuddyTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {t.authFeatureBuddyBody}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <WifiOff className="mb-2 h-4.5 w-4.5 text-amber-300" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-white">{t.authFeatureOfflineTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {t.authFeatureOfflineBody}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
