import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Mountain,
  PhoneCall,
  Plus,
  Search,
  UserPlus,
  Users,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { computeAlertSummary, rankResponses } from '../lib/priority';
import { Modal } from '../components/Modal';
import { HazardPill, ResponseStatusBadge, SourceBadge } from '../components/StatusBadges';
import type {
  Alert,
  AlertLevel,
  AppLanguage,
  HazardType,
  NeedType,
  RankedHouseholdItem,
  ResponseStatus,
  ResponseWithHousehold,
} from '../types/domain';

type FilterTab = 'all' | 'need_help' | 'none' | 'safe' | 'buddy';
const INITIAL_VISIBLE = 50;

export function OfficerDashboardPage() {
  const { profile, officerAreas, dataVersion, bumpData } = useApp();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string>('');
  const [responses, setResponses] = useState<ResponseWithHousehold[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  // Modals
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [showAssistedReg, setShowAssistedReg] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [replyModalItem, setReplyModalItem] = useState<RankedHouseholdItem | null>(null);
  const [closingAlert, setClosingAlert] = useState(false);

  const areaIds = useMemo(() => officerAreas.map((a) => a.id), [officerAreas]);
  const areaMap = useMemo(() => new Map(officerAreas.map((a) => [a.id, a])), [officerAreas]);
  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId) ?? alerts[0] ?? null,
    [alerts, selectedAlertId],
  );

  const loadAlerts = useCallback(async () => {
    if (areaIds.length === 0) {
      setLoading(false);
      return;
    }
    try {
      const list = await api.listAlertsForAreas(areaIds);
      setAlerts(list);
      setSelectedAlertId((prev) => {
        if (prev && list.some((a) => a.id === prev)) return prev;
        return list.find((a) => a.status === 'open')?.id ?? list[0]?.id ?? '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load alerts.');
    } finally {
      setLoading(false);
    }
  }, [areaIds]);

  const loadResponses = useCallback(async () => {
    if (!selectedAlert) {
      setResponses([]);
      return;
    }
    setLoadingList(true);
    try {
      const list = await api.listResponsesForAlert(selectedAlert.id);
      setResponses(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load household responses.');
    } finally {
      setLoadingList(false);
    }
  }, [selectedAlert]);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts, dataVersion]);

  useEffect(() => {
    void loadResponses();
  }, [loadResponses, dataVersion]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [selectedAlertId, filter, search]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const ranked = useMemo(() => {
    if (!selectedAlert) return [];
    return rankResponses(
      responses.map((r) => ({ response: r, household: r.household })),
      selectedAlert.level,
    );
  }, [responses, selectedAlert]);

  const summary = useMemo(() => {
    if (!selectedAlert) return null;
    return computeAlertSummary(selectedAlert, responses);
  }, [selectedAlert, responses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ranked.filter((item) => {
      if (filter === 'need_help' && item.response.status !== 'need_help') return false;
      if (filter === 'none' && item.response.status !== 'none') return false;
      if (filter === 'safe' && item.response.status !== 'safe') return false;
      if (filter === 'buddy' && item.response.reported_by !== 'buddy') return false;
      if (q) {
        const hay = `${item.household.name} ${item.household.address ?? ''} ${item.household.contact_phone ?? ''} ${item.reasons.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [ranked, filter, search]);

  const visibleRows = filtered.slice(0, visibleCount);
  const remainingRows = Math.max(0, filtered.length - visibleRows.length);

  const handleCloseAlert = async () => {
    if (!selectedAlert) return;
    setClosingAlert(true);
    try {
      await api.closeAlert(selectedAlert.id);
      setShowCloseConfirm(false);
      setToast('Alert closed. Response summary is now available.');
      bumpData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not close alert.');
    } finally {
      setClosingAlert(false);
    }
  };

  const handleToggleFollowUp = async (item: RankedHouseholdItem) => {
    try {
      await api.toggleFollowUp(item.response.id, !item.response.followed_up);
      bumpData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update follow-up status.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-32 rounded-[28px]" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
        <div className="skeleton h-64 rounded-[28px]" />
      </div>
    );
  }

  const totalForBar = summary && summary.total > 0 ? summary.total : 1;
  const needPct = summary ? Math.round((summary.needHelpCount / totalForBar) * 100) : 0;
  const nonePct = summary ? Math.round((summary.noResponseCount / totalForBar) * 100) : 0;
  const safePct = summary ? Math.max(0, 100 - needPct - nonePct) : 0;

  return (
    <div className="space-y-5">
      {/* Dark Ocean Command Deck Header */}
      <header className="hero-surface relative overflow-hidden rounded-[28px] p-5 text-white shadow-[var(--shadow-hero)] sm:p-7">
        <div className="mesh-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-teal-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-emerald-200 uppercase">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                Live Command
              </span>
              <span className="font-mono text-[11px] text-teal-200/85">
                {officerAreas.length} assigned {officerAreas.length === 1 ? 'area' : 'areas'}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Officer Dashboard
            </h1>
            <p className="text-sm text-teal-50/80">
              {officerAreas.map((a) => a.name).join(' · ') || 'No assigned areas'}
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
            <button
              type="button"
              onClick={() => setShowAssistedReg(true)}
              className="press-scale inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/18"
            >
              <UserPlus className="h-4 w-4 shrink-0 text-teal-200" aria-hidden="true" />
              <span>Register household</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateAlert(true)}
              className="press-scale inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-extrabold text-obsidian shadow-sm hover:bg-teal-50"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Create alert</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div role="status" className="animate-slide-up flex items-center gap-2 rounded-2xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-bold text-safe shadow-[var(--shadow-xs)]">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Alert selector strip — swipeable snap carousel on mobile */}
      {alerts.length > 0 ? (
        <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
          {alerts.map((al) => {
            const area = areaMap.get(al.area_id);
            const active = selectedAlert?.id === al.id;
            return (
              <button
                key={al.id}
                type="button"
                onClick={() => setSelectedAlertId(al.id)}
                className={`press-scale flex w-[82vw] max-w-[268px] shrink-0 snap-start flex-col gap-2 rounded-2xl border p-4 text-left transition-all sm:w-auto sm:min-w-[248px] ${
                  active
                    ? 'border-obsidian bg-obsidian text-white shadow-[var(--shadow-card-hover)]'
                    : 'border-line bg-surface text-ink hover:border-line-strong hover:shadow-[var(--shadow-xs)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <HazardPill hazard={al.hazard} level={al.level} inverse={active} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      al.status === 'open'
                        ? active
                          ? 'bg-red-500/25 text-red-100'
                          : 'bg-danger-soft text-danger'
                        : active
                          ? 'bg-white/15 text-slate-200'
                          : 'bg-surface-subtle text-ink-subtle'
                    }`}
                  >
                    {al.status}
                  </span>
                </div>
                <div>
                  <p className={`font-display truncate text-sm font-extrabold ${active ? 'text-white' : 'text-obsidian'}`}>
                    {area?.name ?? 'Assigned area'}
                  </p>
                  <p className={`truncate text-xs ${active ? 'text-teal-100/80' : 'text-ink-subtle'}`}>
                    {al.safe_location}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[28px] border border-line bg-surface p-10 text-center shadow-[var(--shadow-xs)]">
          <p className="font-display text-lg font-extrabold text-obsidian">No alerts yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            Create an alert to dispatch response rows and localized SMS previews atomically.
          </p>
        </div>
      )}

      {selectedAlert && summary && (
        <>
          {/* Selected Alert Detail & Close action */}
          <section className="flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-5 shadow-[var(--shadow-xs)] sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <HazardPill hazard={selectedAlert.hazard} level={selectedAlert.level} />
                <span className="font-display text-base font-extrabold text-obsidian">
                  {areaMap.get(selectedAlert.area_id)?.name}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${
                    selectedAlert.status === 'open'
                      ? 'border-danger-border bg-danger-soft text-danger'
                      : 'border-line bg-surface-subtle text-ink-muted'
                  }`}
                >
                  {selectedAlert.status === 'open' ? 'Open alert' : 'Closed alert'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {selectedAlert.safe_location}
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Reply window: {selectedAlert.reply_minutes}m
                </span>
                <span className="font-mono text-ink-subtle tabular-nums">
                  Issued{' '}
                  {new Date(selectedAlert.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {selectedAlert.status === 'open' && (
              <button
                type="button"
                onClick={() => setShowCloseConfirm(true)}
                className="press-scale inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface px-4.5 text-xs font-bold text-obsidian hover:bg-surface-subtle sm:min-h-[42px] sm:w-auto"
              >
                Close alert &amp; view summary
              </button>
            )}
          </section>

          {/* KPI Strip + Proportional Bar */}
          <section className="space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setFilter('need_help')}
                className={`press-scale card-interactive rounded-[22px] border bg-surface p-4.5 text-left ${
                  filter === 'need_help'
                    ? 'border-danger ring-2 ring-danger/20'
                    : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-danger">
                    Need help
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-danger-soft text-danger">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-display mt-2 text-4xl font-extrabold text-obsidian tabular-nums">
                  {summary.needHelpCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-subtle tabular-nums">
                  {needPct}% of households
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFilter('none')}
                className={`press-scale card-interactive rounded-[22px] border bg-surface p-4.5 text-left ${
                  filter === 'none'
                    ? 'border-warn ring-2 ring-warn/20'
                    : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-warn">
                    No response
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-warn-soft text-warn">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-display mt-2 text-4xl font-extrabold text-obsidian tabular-nums">
                  {summary.noResponseCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-subtle tabular-nums">
                  {nonePct}% awaiting reply
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFilter('safe')}
                className={`press-scale card-interactive rounded-[22px] border bg-surface p-4.5 text-left ${
                  filter === 'safe'
                    ? 'border-safe ring-2 ring-safe/20'
                    : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-safe">
                    Safe
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-safe-soft text-safe">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-display mt-2 text-4xl font-extrabold text-obsidian tabular-nums">
                  {summary.safeCount}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink-subtle tabular-nums">
                  {safePct}% confirmed safe
                </p>
              </button>

              <div className="hero-surface relative overflow-hidden rounded-[22px] p-4.5 text-white shadow-[var(--shadow-card)]">
                <div className="mesh-grid pointer-events-none absolute inset-0" aria-hidden="true" />
                <div className="relative">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    Accounted for
                  </span>
                  <p className="font-display mt-2 text-4xl font-extrabold text-white tabular-nums">
                    {summary.accountedPercent}%
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-teal-100/80 tabular-nums">
                    {summary.accountedCount} of {summary.total} households
                  </p>
                </div>
              </div>
            </div>

            {summary.total > 0 && (
              <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-xs)]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-ink-muted tabular-nums">
                  <span>Distribution across {summary.total} households</span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-danger">
                      <span className="h-2 w-2 rounded-full bg-danger" />
                      Need help {needPct}%
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-warn">
                      <span className="h-2 w-2 rounded-full bg-warn" />
                      No response {nonePct}%
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-safe">
                      <span className="h-2 w-2 rounded-full bg-safe" />
                      Safe {safePct}%
                    </span>
                  </div>
                </div>
                <div
                  className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
                  role="img"
                  aria-label={`Need help ${needPct} percent, No response ${nonePct} percent, Safe ${safePct} percent`}
                >
                  {summary.needHelpCount > 0 && (
                    <div
                      className="h-full bg-danger transition-all duration-500"
                      style={{ width: `${(summary.needHelpCount / totalForBar) * 100}%` }}
                    />
                  )}
                  {summary.noResponseCount > 0 && (
                    <div
                      className="h-full bg-warn/85 transition-all duration-500"
                      style={{ width: `${(summary.noResponseCount / totalForBar) * 100}%` }}
                    />
                  )}
                  {summary.safeCount > 0 && (
                    <div
                      className="h-full bg-safe transition-all duration-500"
                      style={{ width: `${(summary.safeCount / totalForBar) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Closed Alert Response Summary */}
          {selectedAlert.status === 'closed' && (
            <section className="rounded-[28px] border border-brand-border bg-brand-soft/65 p-5 shadow-[var(--shadow-xs)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-obsidian">
                    Closed Alert Response Summary
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Final accountability report for {areaMap.get(selectedAlert.area_id)?.name}
                  </p>
                </div>
                {selectedAlert.closed_at && (
                  <span className="rounded-full border border-brand-border bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand tabular-nums">
                    Closed {new Date(selectedAlert.closed_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-brand-border bg-surface p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                    Accounted
                  </p>
                  <p className="font-display mt-1 text-3xl font-extrabold text-brand tabular-nums">
                    {summary.accountedPercent}%
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                    Median reply
                  </p>
                  <p className="font-display mt-1 text-3xl font-extrabold text-obsidian tabular-nums">
                    {summary.medianReplyMinutes !== null ? `${summary.medianReplyMinutes}m` : '—'}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                    Buddy reports
                  </p>
                  <p className="font-display mt-1 text-3xl font-extrabold text-indigo-700 tabular-nums">
                    {summary.buddyReportsCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                    Never reached
                  </p>
                  <p className="font-display mt-1 text-3xl font-extrabold text-warn tabular-nums">
                    {summary.neverReachedCount}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Filter bar + Ranked Household Queue */}
          <section className="space-y-4 rounded-[24px] border border-line bg-surface p-3.5 shadow-[var(--shadow-card)] sm:rounded-[28px] sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div
                className="no-scrollbar -mx-1 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
                role="tablist"
                aria-label="Filter households"
              >
                {(
                  [
                    { key: 'all', label: 'All', count: summary.total },
                    { key: 'need_help', label: 'Need help', count: summary.needHelpCount },
                    { key: 'none', label: 'No response', count: summary.noResponseCount },
                    { key: 'safe', label: 'Safe', count: summary.safeCount },
                    { key: 'buddy', label: 'Buddy', count: summary.buddyReportsCount },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === chip.key}
                    onClick={() => setFilter(chip.key)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold whitespace-nowrap transition-all tabular-nums ${
                      filter === chip.key
                        ? 'border-obsidian bg-obsidian text-white shadow-xs'
                        : 'border-line bg-canvas text-ink-muted hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-extrabold ${
                        filter === chip.key
                          ? 'bg-white/20 text-white'
                          : 'bg-surface text-ink-subtle'
                      }`}
                    >
                      {chip.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search household, phone or reason…"
                  className="input-modern h-10 w-full rounded-full pl-9 pr-4 text-sm placeholder:text-ink-subtle"
                />
              </div>
            </div>

            {loadingList ? (
              <div className="space-y-2.5 py-2">
                <div className="skeleton h-18 rounded-2xl" />
                <div className="skeleton h-18 rounded-2xl" />
                <div className="skeleton h-18 rounded-2xl" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="space-y-3 py-12 text-center">
                <p className="font-display text-base font-bold text-obsidian">
                  No households match this filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setSearch('');
                  }}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-line bg-canvas px-4 text-xs font-bold text-ink hover:border-line-strong"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {visibleRows.map((item, idx) => {
                    const isSafe = item.response.status === 'safe';
                    const isHelp = item.response.status === 'need_help';
                    const stripeCls = isHelp
                      ? 'border-l-4 border-l-danger bg-danger-soft/25'
                      : isSafe
                        ? 'border-l-4 border-l-safe/70 bg-canvas/60 opacity-90'
                        : 'border-l-4 border-l-warn bg-surface';

                    return (
                      <div
                        key={item.response.id}
                        className={`flex flex-col gap-3 rounded-2xl border border-line p-3.5 transition-all hover:border-line-strong sm:flex-row sm:items-center sm:justify-between sm:p-4 ${stripeCls}`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex shrink-0 flex-col items-center gap-1">
                            <div
                              className={`flex h-11 w-12 flex-col items-center justify-center rounded-xl border font-mono leading-none tabular-nums ${
                                isHelp
                                  ? 'border-danger-border bg-danger-soft text-danger'
                                  : isSafe
                                    ? 'border-line bg-surface-subtle text-ink-subtle'
                                    : 'border-warn-border bg-warn-soft text-warn'
                              }`}
                              title={`Priority score: ${item.score}`}
                            >
                              <span className="text-sm font-extrabold">{item.score}</span>
                              <span className="mt-0.5 text-[8.5px] font-bold uppercase tracking-wider">
                                pts
                              </span>
                            </div>
                            <span className="font-mono text-[10px] font-semibold text-ink-subtle tabular-nums">
                              #{idx + 1}
                            </span>
                          </div>

                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-display truncate text-[15px] font-extrabold text-obsidian">
                                {item.household.name}
                              </span>
                              <ResponseStatusBadge
                                status={item.response.status}
                                needType={item.response.need_type}
                                compact
                              />
                              <SourceBadge
                                source={item.response.reported_by}
                                status={item.response.status}
                              />
                              {item.response.followed_up && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-safe-border bg-safe-soft px-2 py-0.5 text-[10.5px] font-bold text-safe">
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  Followed up
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-semibold text-ink-muted">
                              {item.reasons.join(', ')}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-subtle">
                              {item.household.contact_phone && (
                                <a
                                  href={`tel:${item.household.contact_phone.replace(/\s+/g, '')}`}
                                  className="inline-flex items-center gap-1 font-mono font-semibold text-brand hover:underline"
                                >
                                  <PhoneCall className="h-3 w-3" aria-hidden="true" />
                                  {item.household.contact_phone}
                                </a>
                              )}
                              {item.household.address && <span>{item.household.address}</span>}
                              <span className="font-mono tabular-nums">
                                Updated{' '}
                                {new Date(item.response.updated_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
                          <button
                            type="button"
                            onClick={() => setReplyModalItem(item)}
                            className="press-scale inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-bold text-ink hover:border-brand hover:text-brand sm:min-h-[38px] sm:px-3.5"
                          >
                            <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Record reply</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleFollowUp(item)}
                            className={`press-scale inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors sm:min-h-[38px] sm:px-3.5 ${
                              item.response.followed_up
                                ? 'border-safe-border bg-safe-soft text-safe'
                                : 'border-line bg-surface-subtle text-ink-muted hover:text-ink'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.response.followed_up ? 'Done' : 'Follow up'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {remainingRows > 0 && (
                  <div className="flex items-center justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 100)}
                      className="press-scale inline-flex min-h-[42px] items-center rounded-full border border-line bg-canvas px-6 text-xs font-bold text-obsidian hover:border-line-strong tabular-nums"
                    >
                      Show more households ({remainingRows} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}

      {/* Modal: Close Alert confirmation */}
      {showCloseConfirm && selectedAlert && (
        <Modal
          title="Close this alert?"
          subtitle={areaMap.get(selectedAlert.area_id)?.name}
          maxWidth="max-w-md"
          onClose={() => !closingAlert && setShowCloseConfirm(false)}
        >
          <p className="text-sm leading-relaxed text-ink-muted">
            Residents will no longer be able to change their replies, and the final Response Summary (accounted %, median reply time, buddy reports, and never reached) will be displayed.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={closingAlert}
              onClick={() => setShowCloseConfirm(false)}
              className="min-h-[44px] rounded-full border border-line px-5 text-sm font-bold text-ink hover:bg-surface-subtle"
            >
              Keep open
            </button>
            <button
              type="button"
              disabled={closingAlert}
              onClick={() => void handleCloseAlert()}
              className="press-scale min-h-[44px] rounded-full bg-obsidian px-5 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
            >
              {closingAlert ? 'Closing…' : 'Close alert now'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal: Create Alert */}
      {showCreateAlert && profile && (
        <CreateAlertModal
          officerId={profile.id}
          areas={officerAreas}
          onClose={() => setShowCreateAlert(false)}
          onCreated={(created) => {
            setShowCreateAlert(false);
            setSelectedAlertId(created.id);
            setToast('Alert issued! Responses and simulated SMS log created in one transaction.');
            bumpData();
          }}
        />
      )}

      {/* Modal: Record Phone/Visit Reply */}
      {replyModalItem && selectedAlert && (
        <OfficerReplyModal
          alertId={selectedAlert.id}
          item={replyModalItem}
          onClose={() => setReplyModalItem(null)}
          onSaved={() => {
            setReplyModalItem(null);
            setToast('Phone/visit reply recorded as Officer entry.');
            bumpData();
          }}
        />
      )}

      {/* Modal: Assisted Household Registration */}
      {showAssistedReg && profile && (
        <AssistedRegistrationModal
          officerId={profile.id}
          areas={officerAreas}
          onClose={() => setShowAssistedReg(false)}
          onCreated={() => {
            setShowAssistedReg(false);
            setToast('Household registered with recorded consent.');
            bumpData();
          }}
        />
      )}
    </div>
  );
}

function CreateAlertModal({
  officerId,
  areas,
  onClose,
  onCreated,
}: {
  officerId: string;
  areas: Array<{ id: string; name: string; district: string }>;
  onClose: () => void;
  onCreated: (alert: Alert) => void;
}) {
  const [areaId, setAreaId] = useState(areas[0]?.id ?? '');
  const [hazard, setHazard] = useState<HazardType>('flood');
  const [level, setLevel] = useState<AlertLevel>('high');
  const [safeLocation, setSafeLocation] = useState('');
  const [replyMinutes, setReplyMinutes] = useState(15);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      const created = await api.createAlert(officerId, {
        area_id: areaId,
        hazard,
        level,
        safe_location: safeLocation,
        reply_minutes: replyMinutes,
      });
      onCreated(created);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to create alert.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Issue Alert" subtitle="Creates response rows and SMS log atomically" onClose={onClose}>
      <p className="mb-4 rounded-2xl border border-warn-border bg-warn-soft px-3.5 py-2.5 text-xs font-semibold text-warn">
        Simulated alert, not an official warning.
      </p>

      {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ca-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Area
          </label>
          <select
            id="ca-area"
            required
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
          >
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.district})
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Hazard type
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'flood' as const, label: 'Flood', icon: Waves },
              { id: 'landslide' as const, label: 'Landslide', icon: Mountain },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={hazard === id}
                onClick={() => setHazard(id)}
                className={`press-scale flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold transition-all ${
                  hazard === id
                    ? 'border-obsidian bg-obsidian text-white shadow-xs'
                    : 'border-line bg-canvas text-ink-muted hover:border-line-strong'
                }`}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Alert level
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'high' as const, label: 'High', pts: '+30 pts', active: 'border-danger bg-danger-soft text-danger' },
              { id: 'medium' as const, label: 'Medium', pts: '+20 pts', active: 'border-warn bg-warn-soft text-warn' },
              { id: 'low' as const, label: 'Low', pts: '+10 pts', active: 'border-brand bg-brand-soft text-brand' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={level === item.id}
                onClick={() => setLevel(item.id)}
                className={`press-scale flex min-h-[56px] flex-col items-center justify-center rounded-xl border-2 px-2 transition-all ${
                  level === item.id
                    ? item.active
                    : 'border-line bg-canvas text-ink-muted hover:border-line-strong'
                }`}
              >
                <span className="text-sm font-extrabold">{item.label}</span>
                <span className="font-mono text-[10px] font-bold">{item.pts}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="ca-loc" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Safe location
          </label>
          <input
            id="ca-loc"
            type="text"
            required
            value={safeLocation}
            onChange={(e) => setSafeLocation(e.target.value)}
            placeholder="e.g. Kalutara Town School Hall"
            className="input-modern h-11 w-full rounded-xl px-4 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ca-min" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Reply window (minutes)
          </label>
          <input
            id="ca-min"
            type="number"
            min={1}
            max={180}
            required
            value={replyMinutes}
            onChange={(e) => setReplyMinutes(Number(e.target.value))}
            className="input-modern h-11 w-full rounded-xl px-4 font-mono text-sm tabular-nums"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-full border border-line px-5 text-sm font-bold text-ink-muted hover:text-ink">
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="press-scale min-h-[44px] rounded-full bg-obsidian px-6 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Issue alert'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function OfficerReplyModal({
  alertId,
  item,
  onClose,
  onSaved,
}: {
  alertId: string;
  item: RankedHouseholdItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState<Exclude<ResponseStatus, 'none'>>(
    item.response.status === 'need_help' ? 'need_help' : 'safe',
  );
  const [needType, setNeedType] = useState<NeedType | ''>(item.response.need_type ?? '');
  const [notes, setNotes] = useState(item.response.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await api.recordOfficerReply({
        alertId,
        householdId: item.household.id,
        status,
        needType: status === 'need_help' && needType ? needType : null,
        notes,
      });
      onSaved();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save reply.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Record phone / visit reply"
      subtitle={item.household.name}
      maxWidth="max-w-md"
      onClose={onClose}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand-border">
          <PhoneCall className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      }
    >
      {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setStatus('safe')}
            className={`press-scale flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold ${
              status === 'safe'
                ? 'border-safe bg-safe text-white shadow-xs'
                : 'border-line bg-canvas text-ink hover:border-safe-border'
            }`}
          >
            <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Safe</span>
          </button>
          <button
            type="button"
            onClick={() => setStatus('need_help')}
            className={`press-scale flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold ${
              status === 'need_help'
                ? 'border-danger bg-danger text-white shadow-xs'
                : 'border-line bg-canvas text-ink hover:border-danger-border'
            }`}
          >
            <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Need help</span>
          </button>
        </div>

        {status === 'need_help' && (
          <div>
            <label htmlFor="or-need" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              Help type (optional)
            </label>
            <select
              id="or-need"
              value={needType}
              onChange={(e) => setNeedType(e.target.value as NeedType | '')}
              className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
            >
              <option value="">Not specified</option>
              <option value="medical">Medical (+20 pts)</option>
              <option value="transport">Transport</option>
              <option value="supplies">Supplies</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor="or-notes" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Officer note (optional)
          </label>
          <input
            id="or-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Spoke by phone at 10:15"
            className="input-modern h-11 w-full rounded-xl px-4 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-full border border-line px-5 text-sm font-bold text-ink-muted hover:text-ink">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="press-scale min-h-[44px] rounded-full bg-obsidian px-6 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save reply'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AssistedRegistrationModal({
  officerId,
  areas,
  onClose,
  onCreated,
}: {
  officerId: string;
  areas: Array<{ id: string; name: string; district: string }>;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [areaId, setAreaId] = useState(areas[0]?.id ?? '');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [hasElderly, setHasElderly] = useState(false);
  const [hasInfant, setHasInfant] = useState(false);
  const [needsMobilityHelp, setNeedsMobilityHelp] = useState(false);
  const [consentTicked, setConsentTicked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentTicked) {
      setErr('Please confirm that the household gave consent before registering.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await api.registerAssistedHousehold(officerId, {
        name,
        area_id: areaId,
        address: address || null,
        contact_phone: phone || null,
        language,
        has_elderly: hasElderly,
        has_infant: hasInfant,
        needs_mobility_help: needsMobilityHelp,
        consent_at: new Date().toISOString(),
      });
      onCreated();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Registration failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Assisted Registration"
      subtitle="For households without a smartphone"
      onClose={onClose}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand-border">
          <Users className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      }
    >
      {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ar-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Household name
          </label>
          <input id="ar-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jayawardena Household" className="input-modern h-11 w-full rounded-xl px-4 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ar-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              Area
            </label>
            <select id="ar-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className="input-modern h-11 w-full rounded-xl px-3.5 text-sm">
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ar-lang" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              Language
            </label>
            <select id="ar-lang" value={language} onChange={(e) => setLanguage(e.target.value as AppLanguage)} className="input-modern h-11 w-full rounded-xl px-3.5 text-sm">
              <option value="en">English</option>
              <option value="si">Sinhala</option>
              <option value="ta">Tamil</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ar-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              Phone (optional)
            </label>
            <input id="ar-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 ..." className="input-modern h-11 w-full rounded-xl px-4 text-sm" />
          </div>
          <div>
            <label htmlFor="ar-addr" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              Address (optional)
            </label>
            <input id="ar-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street / lane" className="input-modern h-11 w-full rounded-xl px-4 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { id: 'ar-eld', label: 'Elderly', val: hasElderly, set: setHasElderly },
            { id: 'ar-inf', label: 'Infant', val: hasInfant, set: setHasInfant },
            { id: 'ar-mob', label: 'Mobility', val: needsMobilityHelp, set: setNeedsMobilityHelp },
          ].map((item) => (
            <label key={item.id} htmlFor={item.id} className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-xs font-bold has-[:checked]:border-brand has-[:checked]:bg-brand-soft has-[:checked]:text-brand">
              <input id={item.id} type="checkbox" checked={item.val} onChange={(e) => item.set(e.target.checked)} className="h-4 w-4 accent-brand" />
              {item.label}
            </label>
          ))}
        </div>

        <label htmlFor="ar-consent" className="flex cursor-pointer items-start gap-2.5 rounded-2xl border-2 border-warn-border bg-warn-soft/75 p-3.5 text-xs font-semibold text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft/60">
          <input
            id="ar-consent"
            type="checkbox"
            checked={consentTicked}
            onChange={(e) => setConsentTicked(e.target.checked)}
            className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-brand"
          />
          <span>The household gave explicit consent to store their details for simulated alerts.</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-full border border-line px-5 text-sm font-bold text-ink-muted hover:text-ink">Cancel</button>
          <button type="submit" disabled={saving} className="press-scale min-h-[44px] rounded-full bg-obsidian px-6 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60">
            {saving ? 'Saving…' : 'Register household'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
