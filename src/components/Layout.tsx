import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BellRing,
  ClipboardList,
  Home,
  LogOut,
  MessageSquareText,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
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
    t,
    language,
    setLanguage,
    signOut,
    simulatedOffline,
    setSimulatedOffline,
  } = useApp();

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

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <DisclaimerBanner />

      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
          <NavLink
            to={isOfficer ? '/officer' : '/'}
            className="flex min-w-0 items-center gap-2.5 text-ink no-underline"
          >
            <BrandMark size="sm" />
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight">SafeStep</span>
                {profile && (
                  <span className="hidden rounded-full border border-line bg-surface-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted sm:inline-block">
                    {isOfficer ? 'Officer' : 'Resident'}
                  </span>
                )}
              </div>
              <p className="hidden truncate text-[11px] text-ink-subtle md:block">
                {profile?.full_name || t.appTagline}
              </p>
            </div>
          </NavLink>

          {/* Desktop nav */}
          {profile && (
            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-soft text-brand'
                        : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          )}

          {/* Controls: Language, offline simulation toggle (resident demo), sign out */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {profile && !isOfficer && (
              <button
                type="button"
                onClick={() => setSimulatedOffline(!simulatedOffline)}
                title={t.simulateOfflineLabel}
                aria-pressed={simulatedOffline}
                className={`hidden h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:inline-flex ${
                  simulatedOffline
                    ? 'border-danger-border bg-danger-soft text-danger'
                    : 'border-line bg-surface text-ink-muted hover:bg-surface-subtle'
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
              className="inline-flex rounded-lg border border-line bg-surface-subtle p-0.5"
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
                  className={`min-h-[32px] min-w-[30px] rounded-md px-2 text-xs font-bold transition-colors ${
                    language === opt.code
                      ? 'bg-surface text-brand shadow-xs'
                      : 'text-ink-muted hover:text-ink'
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
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink-muted transition-colors hover:border-line-strong hover:bg-surface-subtle hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.signOut}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:pt-6 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom tab navigation (thumb-friendly at 360px) */}
      {profile && (
        <nav
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="grid h-16" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                    isActive ? 'text-brand' : 'text-ink-subtle hover:text-ink'
                  }`
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate max-w-[96px]">{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
