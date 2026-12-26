import { useFeedback } from './Feedback';
import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BellRing,
  ChevronRight,
  ClipboardList,
  Home,
  LogOut,
  MessageSquareText,
  RotateCcw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resetDemoDatabase } from '../lib/api';
import { BrandMark } from './StatusBadges';
import type { AppLanguage } from '../types/domain';

const LANG_OPTIONS: Array<{ code: AppLanguage; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'si', short: 'සි', label: 'Sinhala' },
  { code: 'ta', short: 'த', label: 'Tamil' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { notify, confirm } = useFeedback();
  const {
    profile,
    mode,
    t,
    language,
    setLanguage,
    signOut,
    refreshSession,
    bumpData,
    simulatedOffline,
    setSimulatedOffline,
    isEffectivelyOnline,
  } = useApp();
  const [signingOut, setSigningOut] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const titles: Record<string, string> = {
      '/auth': `${t.signIn} | SafeStep`,
      '/officer': `${t.officerTitle} | SafeStep`,
      '/household': `${t.navHousehold} | SafeStep`,
      '/sms-log': `${t.smsLogTitle} | SafeStep`,
      '/': `${t.pageResidentAlerts} | SafeStep`,
    };
    document.title = titles[location.pathname] ?? `SafeStep | ${t.brandSubtitle}`;
  }, [location.pathname, t]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  // Full-bleed split-screen template for unauthenticated /auth
  if (!profile && location.pathname === '/auth') {
    return (
      <div className="flex min-h-dvh flex-col bg-surface text-ink">
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  const isOfficer = profile?.role === 'officer';

  const navItems = isOfficer
    ? [
        { to: '/officer', label: t.navOfficer, icon: ClipboardList },
        { to: '/sms-log', label: t.navSmsLog, icon: MessageSquareText },
      ]
    : [
        { to: '/', label: t.navHome, icon: BellRing },
        { to: '/household', label: t.navHousehold, icon: Home },
        { to: '/sms-log', label: t.navSmsLog, icon: MessageSquareText },
      ];

  const pageTitle = (() => {
    if (location.pathname === '/officer') return t.pageCommandDashboard;
    if (location.pathname === '/household') return t.registrationTitle;
    if (location.pathname === '/sms-log') return t.pageSmsDispatchLog;
    return t.pageResidentAlerts;
  })();

  const handleSignOut = async () => {
    if (signingOut || !(await confirm({
      title: t.signOut,
      body: t.signOutPrompt,
      action: t.signOut,
    }))) return;
    setSigningOut(true);
    try {
      await signOut();
      notify(t.signedOut);
    } catch {
      notify(t.actionFailed, 'error');
    } finally {
      setSigningOut(false);
    }
  };

  const handleResetDemo = async () => {
    if (!(await confirm({
      title: t.resetData,
      body: t.resetPrompt,
      action: t.resetData,
      destructive: true,
    }))) return;
    try {
      resetDemoDatabase();
      await refreshSession();
      bumpData();
      notify(t.dataResetDone);
    } catch {
      notify(t.actionFailed, 'error');
    }
  };

  const initials = (profile?.full_name || profile?.email || 'SS')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      {/* Desktop persistent left sidebar (modern SaaS workspace shell) */}
      {profile && (
        <aside className="hidden bg-[#073b42] w-[242px] shrink-0 flex-col lg:flex sticky top-0 h-dvh">
          <div className="flex h-20 items-center gap-2.5 border-b border-white/15 px-5">
            <BrandMark size="lg" />
            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold tracking-tight text-white leading-none">
                SafeStep
              </p>
              <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-wider text-teal-100/80">
                {isOfficer ? t.officerConsole : t.residentPortal}
              </p>
            </div>
          </div>

          <div className="workspace-nav flex-1 overflow-y-auto px-3 py-5">
            <p className="mb-2 px-2.5 text-[10.5px] font-bold uppercase tracking-widest text-teal-100/80">
              {t.workspaceLabel}
            </p>
            <nav aria-label="Sidebar Navigation" className="space-y-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-xl px-3 py-3.5 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-teal-100 text-teal-950 shadow-xs'
                        : 'text-teal-50 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${isActive ? 'text-teal-800' : 'text-teal-100/80 group-hover:text-white'}`}
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </span>
                      {isActive && <ChevronRight className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Quick preferences inside sidebar */}
            <div className="mt-6 space-y-3 border-t border-white/15 pt-5">
              <p className="px-2.5 text-[10.5px] font-bold uppercase tracking-widest text-teal-100/80">
                {t.preferencesLabel}
              </p>

              <div className="px-2">
                <div
                  className="grid grid-cols-3 rounded-lg border border-white/15 bg-black/15 p-0.5"
                  role="group"
                  aria-label="Language"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLanguage(opt.code)}
                      aria-label={opt.label}
                      aria-pressed={language === opt.code}
                      className={`min-h-10 rounded-md text-xs font-bold transition-all ${
                        language === opt.code
                          ? 'bg-teal-100 text-teal-950 shadow-xs'
                          : 'text-teal-100/80 hover:text-white'
                      }`}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
              </div>

              {!isOfficer && (
                <div className="px-2">
                  <button
                    type="button"
                    onClick={() => setSimulatedOffline(!simulatedOffline)}
                    aria-pressed={simulatedOffline}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                      simulatedOffline
                        ? 'border-danger-border bg-danger-soft text-danger'
                        : 'border-white/15 bg-black/15 text-teal-50 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {simulatedOffline ? (
                        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Wifi className="h-3.5 w-3.5 text-teal-200" aria-hidden="true" />
                      )}
                      <span>{simulatedOffline ? t.offlineTestOn : t.connectionLive}</span>
                    </span>
                  </button>
                </div>
              )}

              {mode === 'demo' && (
                <div className="px-2">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="flex w-full items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-teal-50 hover:border-white/40 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.resetData}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Account footer card */}
          <div className="bg-[#062e34] p-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/15 p-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-[11px] font-bold text-white">
                  {initials || 'U'}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-xs font-bold text-white">
                    {profile.full_name || 'SafeStep User'}
                  </p>
                  <p className="truncate text-[11px] text-teal-100/80">{profile.email}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                aria-label={t.signOut}
                title={t.signOut}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-teal-100/80 transition-colors hover:bg-white/10 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sleek Top Utility Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-line bg-white/88 px-3 backdrop-blur-xl sm:px-6 lg:h-15">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile brand mark */}
            <NavLink
              to={isOfficer ? '/officer' : '/'}
              className="flex items-center gap-2 text-ink no-underline lg:hidden"
            >
              <BrandMark size="sm" />
              <span className="font-display text-[16px] font-extrabold tracking-tight text-obsidian">
                SafeStep
              </span>
            </NavLink>

            {/* Desktop breadcrumb */}
            <div className="hidden items-center gap-2 text-sm lg:flex">
              <span className="font-medium text-ink-subtle">SafeStep</span>
              <span className="text-line-strong">/</span>
              <span className="font-display font-bold text-obsidian">{pageTitle}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Live status chip */}
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
                isEffectivelyOnline
                  ? 'border-safe-border bg-safe-soft text-safe'
                  : 'border-danger-border bg-danger-soft text-danger'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isEffectivelyOnline ? 'live-dot bg-safe' : 'bg-danger'}`}
                aria-hidden="true"
              />
              {isEffectivelyOnline ? t.syncedLabel : t.offlineStatus}
            </span>

            {/* Mobile language switcher */}
            <div
              className="inline-flex rounded-lg border border-line bg-canvas p-0.5 lg:hidden"
              role="group"
              aria-label="Language"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  aria-label={opt.label}
                  aria-pressed={language === opt.code}
                  className={`min-h-10 min-w-9 rounded-md px-1.5 text-[11px] font-bold transition-all ${
                    language === opt.code
                      ? 'bg-surface text-obsidian shadow-xs'
                      : 'text-ink-subtle hover:text-ink'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>

            {profile && (
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                aria-label={t.signOut}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <main
          className={`mx-auto w-full max-w-[1320px] flex-1 px-3 pt-4 sm:px-6 sm:pt-6 ${
            profile ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10' : 'pb-10'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation */}
      {profile && (
        <nav
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur-xl lg:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="grid min-h-17 py-1" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                    isActive ? 'text-obsidian' : 'text-ink-subtle hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-8 w-16 items-center justify-center rounded-full transition-all ${
                        isActive ? 'bg-teal-100 text-teal-900 shadow-xs' : 'bg-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="px-1 text-center leading-tight">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
