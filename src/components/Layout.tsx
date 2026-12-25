import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BellRing,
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
import { DisclaimerBanner } from './DisclaimerBanner';
import { BrandMark } from './StatusBadges';
import type { AppLanguage } from '../types/domain';

const LANG_OPTIONS: Array<{ code: AppLanguage; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'si', short: 'සි', label: 'Sinhala' },
  { code: 'ta', short: 'த', label: 'Tamil' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    profile,
    mode,
    t,
    language,
    setLanguage,
    signOut,
    bumpData,
    simulatedOffline,
    setSimulatedOffline,
  } = useApp();
  const [resetDone, setResetDone] = useState(false);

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

  const handleResetDemo = () => {
    resetDemoDatabase();
    bumpData();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2600);
  };

  return (
    <div className="flex min-h-dvh flex-col text-ink">
      <DisclaimerBanner />

      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1.5 px-3 sm:h-16 sm:gap-2 sm:px-4">
          <NavLink
            to={isOfficer ? '/officer' : '/'}
            className="flex min-w-0 items-center gap-2 text-ink no-underline sm:gap-2.5"
          >
            <BrandMark size="sm" />
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-display truncate text-[16px] font-extrabold tracking-tight text-obsidian sm:text-[18px]">
                  SafeStep
                </span>
                {profile && (
                  <span
                    className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline-block ${
                      isOfficer
                        ? 'border-brand-border bg-brand-soft text-brand'
                        : 'border-sky-200 bg-sky-50 text-sky-800'
                    }`}
                  >
                    {isOfficer ? 'Officer' : 'Resident'}
                  </span>
                )}
              </div>
              <p className="hidden truncate text-[11px] font-medium text-ink-subtle md:block">
                {profile?.full_name || t.appTagline}
              </p>
            </div>
          </NavLink>

          {/* Desktop pill navigation */}
          {profile && (
            <nav
              aria-label="Primary"
              className="hidden items-center gap-0.5 rounded-full border border-line bg-surface-subtle/80 p-1 shadow-[inset_0_1px_2px_rgba(11,31,36,0.03)] md:flex"
            >
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-all ${
                      isActive
                        ? 'bg-obsidian text-white shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          )}

          {/* Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {profile && !isOfficer && (
              <button
                type="button"
                onClick={() => setSimulatedOffline(!simulatedOffline)}
                title={t.simulateOfflineLabel}
                aria-pressed={simulatedOffline}
                className={`hidden h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-all sm:inline-flex ${
                  simulatedOffline
                    ? 'border-danger-border bg-danger-soft text-danger'
                    : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                {simulatedOffline ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.offlineStatus}</span>
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-safe" aria-hidden="true" />
                    <span>{t.onlineStatus}</span>
                  </>
                )}
              </button>
            )}

            <div
              className="inline-flex rounded-full border border-line bg-surface-subtle/90 p-0.5"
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
                  className={`min-h-[30px] min-w-[28px] rounded-full px-1.5 text-[11px] font-bold transition-all sm:min-w-[32px] sm:px-2 sm:text-xs ${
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
                onClick={() => void signOut()}
                aria-label={t.signOut}
                className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-line bg-surface text-xs font-bold text-ink-muted transition-all hover:border-line-strong hover:bg-surface-subtle hover:text-ink sm:w-auto sm:px-3"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t.signOut}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-3 pt-4 sm:px-4 sm:pt-7 md:pb-10 ${
          profile ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'pb-8'
        }`}
      >
        {children}
      </main>

      <footer className="hidden border-t border-line/70 bg-white/55 backdrop-blur-sm md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-ink-subtle">
          <p className="flex items-center gap-2">
            <span className="font-display font-bold text-obsidian">SafeStep</span>
            <span className="text-line-strong">·</span>
            <span>{t.disclaimer}</span>
          </p>
          {mode === 'demo' && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-bold text-ink-muted hover:border-line-strong hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{resetDone ? 'Data reset' : 'Reset data'}</span>
            </button>
          )}
        </div>
      </footer>

      {/* Mobile bottom tab bar */}
      {profile && (
        <nav
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/92 backdrop-blur-xl md:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="grid h-16" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                    isActive ? 'text-obsidian' : 'text-ink-subtle hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-7 w-12 items-center justify-center rounded-full transition-all ${
                        isActive ? 'bg-obsidian text-white shadow-xs' : 'bg-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="max-w-[96px] truncate">{label}</span>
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
