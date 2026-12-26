import { useFeedback } from '../components/Feedback';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  ClipboardCheck,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Phone,
  User,
  Users,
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
  const { notify } = useFeedback();
  const { signIn, signUpResident, mode, language, setLanguage, t } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isIndic = language === 'si' || language === 'ta';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setVerifyEmail(false);
    setSubmitting(true);
    try {
      const profile =
        tab === 'signin'
          ? await signIn(email, password)
          : await signUpResident({ email, password, fullName, phone });
      if (!profile) {
        setPassword('');
        setShowPassword(false);
        setTab('signin');
        setVerifyEmail(true);
        return;
      }
      notify(tab === 'signup' ? t.registered : t.signedIn);
      navigate(profile.role === 'officer' ? '/officer' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setVerifyEmail(false);
    setSubmitting(true);
    try {
      const profile = await signIn(demoEmail, demoPassword);
      notify(t.signedIn);
      navigate(profile.role === 'officer' ? '/officer' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-2">
      <section className="flex min-w-0 flex-col gap-8 px-5 py-6 sm:px-12 lg:order-2">
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <div className="flex items-center gap-2 lg:hidden">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-extrabold tracking-tight text-obsidian">
              SafeStep
            </span>
          </div>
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
                className={`min-h-9 min-w-9 rounded-full px-2 text-[11px] font-bold transition-all ${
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

        <div className="mx-auto my-auto w-full max-w-[420px]">
          <div>
            <div className="mb-6 space-y-1">
              <h1
                className={`font-display font-extrabold tracking-tight text-obsidian ${
                  isIndic
                    ? 'text-2xl leading-snug'
                    : 'text-3xl leading-tight sm:text-4xl'
                }`}
              >
                {tab === 'signin' ? t.authWelcomeTitle : t.authSignupTitle}
              </h1>
              <p
                className={`text-ink-muted ${
                  isIndic ? 'text-[13px] leading-snug' : 'text-sm leading-relaxed'
                }`}
              >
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
                aria-pressed={tab === 'signin'}
                disabled={submitting}
                onClick={() => {
                  setShowPassword(false);
                  setVerifyEmail(false);
                  setTab('signin');
                  setError(null);
                }}
                className={`relative z-10 min-h-10 rounded-lg font-bold transition-colors focus-visible:outline-offset-[-2px] ${
                  isIndic ? 'text-[13px]' : 'text-sm'
                } ${tab === 'signin' ? 'text-obsidian' : 'text-ink-muted hover:text-ink'}`}
              >
                {t.signIn}
              </button>
              <button
                type="button"
                aria-pressed={tab === 'signup'}
                disabled={submitting}
                onClick={() => {
                  setShowPassword(false);
                  setVerifyEmail(false);
                  setTab('signup');
                  setError(null);
                }}
                className={`relative z-10 min-h-10 rounded-lg font-bold transition-colors focus-visible:outline-offset-[-2px] ${
                  isIndic ? 'text-[13px]' : 'text-sm'
                } ${tab === 'signup' ? 'text-obsidian' : 'text-ink-muted hover:text-ink'}`}
              >
                {t.signUpTab}
              </button>
            </div>

            {verifyEmail && (
              <p role="status" className="mb-4 rounded-xl bg-brand-soft p-4 text-sm text-brand-hover">{t.verifyEmail}</p>
            )}
            {error && (
              <div
                role="alert"
                className="mb-3 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-[12.5px] font-medium text-danger"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'signup' && (
                <>
                  <div className="group">
                    <label
                      htmlFor="auth-fullname"
                      className={`mb-2 block font-semibold text-ink ${isIndic ? 'text-[13px]' : 'text-[13px]'}`}
                    >
                      {t.fullName}
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-fullname"
                        type="text" autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Kasun Perera"
                        className="input-modern h-12 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                      />
                    </div>
                  </div>
                  <div className="group">
                    <label
                      htmlFor="auth-phone"
                      className={`mb-2 block font-semibold text-ink ${isIndic ? 'text-[13px]' : 'text-[13px]'}`}
                    >
                      {t.phoneOptional}
                    </label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle transition-colors group-focus-within:text-brand"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-phone"
                        type="tel" autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="input-modern h-12 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="group">
                <label
                  htmlFor="auth-email"
                  className={`mb-2 block font-semibold text-ink ${isIndic ? 'text-[13px]' : 'text-[13px]'}`}
                >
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
                    className="input-modern h-12 w-full rounded-xl pl-10 pr-3.5 text-sm placeholder:text-ink-subtle/80"
                  />
                </div>
              </div>

              <div className="group">
                <label
                  htmlFor="auth-password"
                  className={`mb-2 block font-semibold text-ink ${isIndic ? 'text-[13px]' : 'text-[13px]'}`}
                >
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
                    className="input-modern h-12 w-full rounded-xl pl-10 pr-12 text-sm placeholder:text-ink-subtle/80"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.authHidePassword : t.authShowPassword}
                    className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-subtle hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`group press-scale mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-hover px-4 font-bold text-white shadow-sm transition-colors hover:bg-teal-900 disabled:opacity-60 ${
                  isIndic ? 'text-sm' : 'text-sm'
                }`}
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
              <div className="mt-6 space-y-2 border-t border-line pt-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-ink-subtle">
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
                      className="group press-scale flex w-full items-center justify-between gap-2.5 rounded-xl border border-line bg-canvas/80 px-2.5 py-1.5 text-left transition-all hover:border-line-strong hover:bg-surface hover:shadow-[var(--shadow-card)] disabled:opacity-60"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}>
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-ink">{acct.label}</span>
                          <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase ${style.pill}`}>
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

        <p className="mx-auto flex max-w-sm items-center gap-2 text-xs leading-relaxed text-ink-muted">
          <Lock className="size-4 shrink-0 text-brand-hover" aria-hidden="true" />
          {t.authSecurityNote}
        </p>
      </section>

      <section className="flex min-w-0 flex-col bg-[#073b42] text-white">
        <div className="flex flex-1 flex-col px-6 pt-10 sm:px-12 xl:px-18">
          <div className="hidden items-center gap-3 font-display text-2xl font-extrabold tracking-tight lg:flex">
            <BrandMark /> SafeStep
          </div>
          <div className="my-auto max-w-xl pt-10">
            <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-teal-200">
              <BellRing className="size-4" aria-hidden="true" />
              {t.authPlatformLabel}
            </p>
            <h2 className={isIndic
              ? 'text-3xl font-bold leading-snug xl:text-4xl'
              : 'text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] lg:text-[clamp(2.5rem,4vw,4.5rem)]'}>
              {t.authHeroTitle}
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-teal-50/85">{t.authHeroBody}</p>
          </div>
        </div>
        <img src="/valley.svg" alt="" width="800" height="460" className="w-full" />
      </section>
    </div>
  );
}
