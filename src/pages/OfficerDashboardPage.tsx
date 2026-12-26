import { useFeedback } from '../components/Feedback';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Mountain,
  PhoneCall,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  Users,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translatePriorityReason } from '../i18n/translations';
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

const ALERT_TEMPLATES: Array<{
  id: string;
  title: string;
  summary: string;
  hazard: HazardType;
  level: AlertLevel;
  replyMinutes: number;
  locationHint: string;
}> = [
  {
    id: 'flood-high',
    title: 'High Flood Evac',
    summary: 'Immediate move to high ground',
    hazard: 'flood',
    level: 'high',
    replyMinutes: 15,
    locationHint: 'Central School Hall',
  },
  {
    id: 'flood-med',
    title: 'Flood Watch',
    summary: 'Prepare essentials & stay ready',
    hazard: 'flood',
    level: 'medium',
    replyMinutes: 30,
    locationHint: 'Community Pavilion',
  },
  {
    id: 'landslide-high',
    title: 'Landslide Evac',
    summary: 'Clear steep slopes immediately',
    hazard: 'landslide',
    level: 'high',
    replyMinutes: 15,
    locationHint: 'Town Ground Shelter',
  },
  {
    id: 'rain-low',
    title: 'Advisory Notice',
    summary: 'Low-risk drainage monitoring',
    hazard: 'flood',
    level: 'low',
    replyMinutes: 45,
    locationHint: 'District Assembly Point',
  },
];

export function OfficerDashboardPage() {
  const { notify } = useFeedback();
  const { profile, officerAreas, dataVersion, bumpData, t } = useApp();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string>('');
  const [responses, setResponses] = useState<ResponseWithHousehold[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);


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
      notify(t.alertClosedToast);
      bumpData();
    } catch (err) {
      notify(t.actionFailed, 'error');
    } finally {
      setClosingAlert(false);
    }
  };

  const handleToggleFollowUp = async (item: RankedHouseholdItem) => {
    try {
      await api.toggleFollowUp(item.response.id, !item.response.followed_up);
      notify(item.response.followed_up ? t.followUpReopened : t.followedUpLabel);
      bumpData();
    } catch (err) {
      notify(t.actionFailed, 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-16 rounded-2xl" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    );
  }

  function filterHouseholds(status: FilterTab) {
    setFilter(filter === status ? 'all' : status);
    if (window.matchMedia('(max-width: 767px)').matches) {
      const results = document.getElementById('household-results');
      results?.focus({ preventScroll: true });
      results?.scrollIntoView({ block: 'start' });
    }
  }

  const totalForBar = summary && summary.total > 0 ? summary.total : 1;
  const needPct = summary ? Math.round((summary.needHelpCount / totalForBar) * 100) : 0;
  const nonePct = summary ? Math.round((summary.noResponseCount / totalForBar) * 100) : 0;
  const safePct = summary ? Math.round((summary.safeCount / totalForBar) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Crisp Modern Page Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[28px]">
              {t.officerTitle}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-safe-border bg-safe-soft px-2.5 py-0.5 text-[11px] font-bold text-safe">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-safe" aria-hidden="true" />
              {t.liveLabel}
            </span>
          </div>
          <p className="text-sm text-ink-muted">
            {officerAreas.map((a) => a.name).join(' · ') || t.noAssignedAreas}
            <span className="mx-2 text-line-strong">·</span>
            <span className="text-xs text-ink-subtle">{t.disclaimerNoteShort}</span>
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          <button
            type="button"
            onClick={() => setShowAssistedReg(true)}
            className="press-scale inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-2 sm:px-4 text-[13px] font-bold text-ink shadow-[var(--shadow-xs)] hover:border-line-strong hover:bg-surface-subtle"
          >
            <UserPlus className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>{t.assistedRegisterBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateAlert(true)}
            className="press-scale inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obsidian px-2 sm:px-4 text-[13px] font-bold text-white shadow-sm hover:bg-obsidian-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.issueAlertBtn}</span>
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Alert Switcher Tabs */}
      {alerts.length > 0 ? (
        <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
          {alerts.map((al) => {
            const area = areaMap.get(al.area_id);
            const active = selectedAlert?.id === al.id;
            return (
              <button
                key={al.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedAlertId(al.id);
                  setFilter('all');
                  setSearch('');
                }}
                className={`press-scale flex w-[80vw] max-w-[268px] shrink-0 snap-start flex-col gap-2 rounded-2xl border p-3.5 text-left transition-all sm:w-auto sm:min-w-[244px] ${
                  active
                    ? 'border-obsidian bg-obsidian text-white shadow-sm'
                    : 'border-line bg-surface text-ink hover:border-line-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <HazardPill hazard={al.hazard} level={al.level} inverse={active} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      al.status === 'open'
                        ? active
                          ? 'bg-rose-500/25 text-rose-100'
                          : 'bg-danger-soft text-danger'
                        : active
                          ? 'bg-white/15 text-slate-200'
                          : 'bg-surface-subtle text-ink-subtle'
                    }`}
                  >
                    {al.status === 'open' ? t.statusOpen : t.statusClosed}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className={`font-display truncate text-sm font-extrabold ${active ? 'text-white' : 'text-obsidian'}`}>
                    {area?.name ?? t.areaLabel}
                  </p>
                  <p className={`break-words text-xs ${active ? 'text-slate-300' : 'text-ink-subtle'}`}>
                    {al.safe_location}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="panel-lg p-10 text-center">
          <p className="font-display text-lg font-extrabold text-obsidian">{t.noAlertsTitle}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {t.noAlertsBody}
          </p>
          <button
            type="button"
            onClick={() => setShowCreateAlert(true)}
            className="press-scale mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-obsidian px-4 text-sm font-bold text-white hover:bg-obsidian-soft"
          >
            <Plus className="h-4 w-4" />
            <span>{t.issueFirstAlertBtn}</span>
          </button>
        </div>
      )}

      {selectedAlert && summary && (
        <>
          {/* Modern Bento KPI Strip */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              aria-pressed={filter === 'need_help'}
              onClick={() => filterHouseholds('need_help')}
              className={`panel panel-interactive press-scale p-3 sm:p-4 text-left ${
                filter === 'need_help' ? 'ring-2 ring-danger border-danger' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink-muted">
                  {t.kpiNeedHelp}
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="font-display mt-2 text-3xl font-extrabold text-obsidian tabular-nums sm:text-4xl">
                {summary.needHelpCount}
              </p>
              <p className="mt-1 text-xs font-medium text-danger tabular-nums">
                {t.kpiNeedHelpSub(needPct)}
              </p>
              <div aria-hidden="true" className="mt-3 h-1 rounded-full bg-surface-subtle">
                <div className="h-full rounded-full bg-danger" style={{ width: `${needPct}%` }} />
              </div>
            </button>

            <button
              type="button"
              aria-pressed={filter === 'none'}
              onClick={() => filterHouseholds('none')}
              className={`panel panel-interactive press-scale p-3 sm:p-4 text-left ${
                filter === 'none' ? 'ring-2 ring-warn border-warn' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink-muted">
                  {t.kpiNoResponse}
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-warn-soft text-warn">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="font-display mt-2 text-3xl font-extrabold text-obsidian tabular-nums sm:text-4xl">
                {summary.noResponseCount}
              </p>
              <p className="mt-1 text-xs font-medium text-warn tabular-nums">
                {t.kpiNoResponseSub(nonePct)}
              </p>
              <div aria-hidden="true" className="mt-3 h-1 rounded-full bg-surface-subtle">
                <div className="h-full rounded-full bg-warn" style={{ width: `${nonePct}%` }} />
              </div>
            </button>

            <button
              type="button"
              aria-pressed={filter === 'safe'}
              onClick={() => filterHouseholds('safe')}
              className={`panel panel-interactive press-scale p-3 sm:p-4 text-left ${
                filter === 'safe' ? 'ring-2 ring-safe border-safe' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink-muted">
                  {t.kpiSafe}
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-safe-soft text-safe">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="font-display mt-2 text-3xl font-extrabold text-obsidian tabular-nums sm:text-4xl">
                {summary.safeCount}
              </p>
              <p className="mt-1 text-xs font-medium text-safe tabular-nums">
                {t.kpiSafeSub(safePct)}
              </p>
              <div aria-hidden="true" className="mt-3 h-1 rounded-full bg-surface-subtle">
                <div className="h-full rounded-full bg-safe" style={{ width: `${safePct}%` }} />
              </div>
            </button>

            <div className="stage-dark relative overflow-hidden rounded-2xl border border-obsidian-border p-4 text-white shadow-[var(--shadow-card)]">
              <div className="dot-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                    {t.kpiAccounted}
                  </span>
                  <span className="font-mono text-[10.5px] font-bold text-slate-300 tabular-nums">
                    {summary.accountedCount}/{summary.total}
                  </span>
                </div>
                <p className="font-display mt-2 text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
                  {summary.accountedPercent}%
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${summary.accountedPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Active Alert Context Bar */}
          <section className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <HazardPill hazard={selectedAlert.hazard} level={selectedAlert.level} />
                <span className="font-display text-sm font-extrabold text-obsidian">
                  {areaMap.get(selectedAlert.area_id)?.name}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {selectedAlert.safe_location}
                </span>
                <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                  {t.windowShort(selectedAlert.reply_minutes)}
                </span>
              </div>

              {/* Thin stacked distribution strip */}
              <div className="flex h-2 w-full max-w-md overflow-hidden rounded-full bg-surface-subtle" role="img" aria-label={`Need help ${needPct} percent, No response ${nonePct} percent, Safe ${safePct} percent`}>
                {summary.needHelpCount > 0 && (
                  <div className="h-full bg-danger transition-all duration-500" style={{ width: `${(summary.needHelpCount / totalForBar) * 100}%` }} />
                )}
                {summary.noResponseCount > 0 && (
                  <div className="h-full bg-warn transition-all duration-500" style={{ width: `${(summary.noResponseCount / totalForBar) * 100}%` }} />
                )}
                {summary.safeCount > 0 && (
                  <div className="h-full bg-safe transition-all duration-500" style={{ width: `${(summary.safeCount / totalForBar) * 100}%` }} />
                )}
              </div>
            </div>

            {selectedAlert.status === 'open' ? (
              <button
                type="button"
                onClick={() => setShowCloseConfirm(true)}
                className="press-scale inline-flex h-10 w-full shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-obsidian hover:bg-surface-subtle sm:w-auto"
              >
                {t.closeAlertBtn}
              </button>
            ) : (
              <span className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft px-3.5 text-xs font-bold text-brand-hover">
                {t.closedSummaryBadge}
              </span>
            )}
          </section>

          {/* Closed Alert Response Summary Bento */}
          {selectedAlert.status === 'closed' && (
            <section className="panel border-brand-border bg-brand-soft/60 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-hover" aria-hidden="true" />
                  <h2 className="font-display text-sm font-extrabold text-obsidian">
                    {t.closedSummaryTitle}
                  </h2>
                </div>
                {selectedAlert.closed_at && (
                  <span className="font-mono text-[11px] font-semibold text-brand-hover tabular-nums">
                    {t.closedAtLabel} {new Date(selectedAlert.closed_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-brand-border/80 bg-surface p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">{t.kpiAccounted}</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-brand-hover tabular-nums">
                    {summary.accountedPercent}%
                  </p>
                </div>
                <div className="rounded-xl border border-brand-border/80 bg-surface p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">{t.medianReplyLabel}</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-obsidian tabular-nums">
                    {summary.medianReplyMinutes !== null ? `${summary.medianReplyMinutes}m` : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-brand-border/80 bg-surface p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">{t.buddyReportsLabel}</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-indigo-700 tabular-nums">
                    {summary.buddyReportsCount}
                  </p>
                </div>
                <div className="rounded-xl border border-brand-border/80 bg-surface p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">{t.neverReachedLabel}</p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-warn tabular-nums">
                    {summary.neverReachedCount}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Ranked Household Table / Mobile Cards */}
          <section id="household-results" tabIndex={-1} className="panel scroll-mt-20 overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-center md:justify-between">
              <div
                className="no-scrollbar flex flex-nowrap gap-1 overflow-x-auto rounded-xl border border-line bg-canvas p-1 sm:w-fit"
                role="tablist"
                aria-label="Filter households"
              >
                {(
                  [
                    { key: 'all', label: t.filterAll, count: summary.total },
                    { key: 'need_help', label: t.kpiNeedHelp, count: summary.needHelpCount },
                    { key: 'none', label: t.filterSilent, count: summary.noResponseCount },
                    { key: 'safe', label: t.kpiSafe, count: summary.safeCount },
                    { key: 'buddy', label: t.filterBuddy, count: summary.buddyReportsCount },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === chip.key}
                    onClick={() => setFilter(chip.key)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-all tabular-nums ${
                      filter === chip.key
                        ? 'bg-obsidian text-white shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span className={`font-mono text-[10.5px] ${filter === chip.key ? 'text-teal-200' : 'text-ink-subtle'}`}>
                      {chip.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={t.searchHouseholdsPlaceholder}
                  placeholder={t.searchHouseholdsPlaceholder}
                  className="input-modern h-11 w-full rounded-xl pl-9 pr-3 text-xs sm:text-sm"
                />
              </div>
            </div>

            {loadingList ? (
              <div className="space-y-2 p-4">
                <div className="skeleton h-14 rounded-xl" />
                <div className="skeleton h-14 rounded-xl" />
                <div className="skeleton h-14 rounded-xl" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="space-y-3 py-14 text-center">
                <p className="font-display text-base font-bold text-obsidian">
                  {t.noMatchesFilter}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setSearch('');
                  }}
                  className="inline-flex h-9 items-center rounded-lg border border-line bg-canvas px-4 text-xs font-bold text-ink hover:border-line-strong"
                >
                  {t.clearFilters}
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Modern SaaS Data Table */}
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-line bg-canvas/80 text-xs font-bold text-ink-muted">
                        <th className="w-16 py-2.5 pl-4 pr-2">{t.colRank}</th>
                        <th className="w-20 px-2 py-2.5">{t.colScore}</th>
                        <th className="px-3 py-2.5">{t.colHousehold}</th>
                        <th className="px-3 py-2.5">{t.colStatus}</th>
                        <th className="px-3 py-2.5">{t.colReasons}</th>
                        <th className="px-3 py-2.5">{t.colUpdated}</th>
                        <th className="py-2.5 pl-3 pr-4 text-right">{t.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {visibleRows.map((item, idx) => {
                        const isSafe = item.response.status === 'safe';
                        const isHelp = item.response.status === 'need_help';
                        return (
                          <tr
                            key={item.response.id}
                            className={`transition-colors hover:bg-canvas/70 ${
                              isHelp ? 'bg-danger-soft/20' : isSafe ? 'opacity-80' : ''
                            }`}
                          >
                            <td className="py-3 pl-4 pr-2 font-mono text-xs font-semibold text-ink-subtle tabular-nums">
                              #{idx + 1}
                            </td>
                            <td className="px-2 py-3">
                              <span
                                className={`inline-flex min-w-[44px] items-center justify-center rounded-md border px-2 py-0.5 font-mono text-xs font-extrabold tabular-nums ${
                                  isHelp
                                    ? 'border-danger-border bg-danger-soft text-danger'
                                    : isSafe
                                      ? 'border-line bg-surface-subtle text-ink-subtle'
                                      : 'border-warn-border bg-warn-soft text-warn'
                                }`}
                              >
                                {item.score}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-bold text-obsidian">
                                    {item.household.name}
                                  </span>
                                  <SourceBadge
                                    source={item.response.reported_by}
                                    status={item.response.status}
                                  />
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-subtle">
                                  {item.household.contact_phone && (
                                    <a
                                      href={`tel:${item.household.contact_phone.replace(/\s+/g, '')}`}
                                      className="font-mono font-medium text-brand-hover hover:underline"
                                    >
                                      {item.household.contact_phone}
                                    </a>
                                  )}
                                  {item.household.address && (
                                    <span className="truncate max-w-[190px]">{item.household.address}</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="flex flex-col items-start gap-1">
                                <ResponseStatusBadge
                                  status={item.response.status}
                                  needType={item.response.need_type}
                                  compact
                                />
                                {item.response.followed_up && (
                                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-safe">
                                    <Check className="h-3 w-3" />
                                    {t.followedUpLabel}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-3 text-xs font-medium text-ink-muted">
                              {item.reasons.map((r) => translatePriorityReason(r, t)).join(', ')}
                            </td>
                            <td className="px-3 py-3 font-mono text-[11px] text-ink-subtle tabular-nums whitespace-nowrap">
                              {new Date(item.response.updated_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="py-3 pl-3 pr-4">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setReplyModalItem(item)}
                                  className="press-scale inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand-hover"
                                >
                                  <PhoneCall className="h-3 w-3" aria-hidden="true" />
                                  {t.actionReply}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleToggleFollowUp(item)}
                                  className={`press-scale inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                                    item.response.followed_up
                                      ? 'border-safe-border bg-safe-soft text-safe'
                                      : 'border-line bg-canvas text-ink-muted hover:text-ink'
                                  }`}
                                >
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  {item.response.followed_up ? t.actionDone : t.actionFollowUp}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile & Tablet Clean Card Rows */}
                <div className="divide-y divide-line xl:hidden">
                  {visibleRows.map((item, idx) => {
                    const isSafe = item.response.status === 'safe';
                    const isHelp = item.response.status === 'need_help';
                    return (
                      <div
                        key={item.response.id}
                        className={`space-y-3 p-4 ${
                          isHelp ? 'bg-danger-soft/25' : isSafe ? 'opacity-85' : 'bg-surface'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex shrink-0 flex-col items-center gap-1">
                            <span
                              className={`flex h-10 w-11 items-center justify-center rounded-lg border font-mono text-sm font-extrabold tabular-nums ${
                                isHelp
                                  ? 'border-danger-border bg-danger-soft text-danger'
                                  : isSafe
                                    ? 'border-line bg-surface-subtle text-ink-subtle'
                                    : 'border-warn-border bg-warn-soft text-warn'
                              }`}
                            >
                              {item.score}
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-ink-subtle tabular-nums">
                              #{idx + 1}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-display text-sm font-extrabold text-obsidian">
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
                            </div>
                            <p className="text-xs font-medium text-ink-muted">
                              {item.reasons.map((r) => translatePriorityReason(r, t)).join(', ')}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-ink-subtle">
                              {item.household.contact_phone && (
                                <a
                                  href={`tel:${item.household.contact_phone.replace(/\s+/g, '')}`}
                                  className="font-mono font-semibold text-brand-hover"
                                >
                                  {item.household.contact_phone}
                                </a>
                              )}
                              {item.household.address && <span>{item.household.address}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setReplyModalItem(item)}
                            className="press-scale inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-bold text-ink"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            {t.actionRecordReply}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleFollowUp(item)}
                            className={`press-scale inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-bold ${
                              item.response.followed_up
                                ? 'border-safe-border bg-safe-soft text-safe'
                                : 'border-line bg-canvas text-ink-muted'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                            {item.response.followed_up ? t.actionDone : t.actionFollowUp}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {remainingRows > 0 && (
                  <div className="border-t border-line bg-canvas/50 p-3 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 100)}
                      className="press-scale inline-flex h-9 items-center rounded-lg border border-line bg-surface px-5 text-xs font-bold text-obsidian hover:border-line-strong tabular-nums"
                    >
                      {t.loadMoreBtn(remainingRows)}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}

      {/* Modal: Close Alert */}
      {showCloseConfirm && selectedAlert && (
        <Modal
          title={t.closeModalTitle}
          subtitle={areaMap.get(selectedAlert.area_id)?.name}
          maxWidth="max-w-md"
          onClose={() => !closingAlert && setShowCloseConfirm(false)}
        >
          <p className="text-sm leading-relaxed text-ink-muted">
            {t.closeModalBody}
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={closingAlert}
              onClick={() => setShowCloseConfirm(false)}
              className="min-h-[42px] rounded-xl border border-line px-4 text-sm font-bold text-ink hover:bg-surface-subtle"
            >
              {t.keepOpenBtn}
            </button>
            <button
              type="button"
              disabled={closingAlert}
              onClick={() => void handleCloseAlert()}
              className="press-scale min-h-[42px] rounded-xl bg-obsidian px-5 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
            >
              {closingAlert ? t.closingLabel : t.closeAlertConfirmBtn}
            </button>
          </div>
        </Modal>
      )}

      {showCreateAlert && profile && (
        <CreateAlertModal
          officerId={profile.id}
          areas={officerAreas}
          onClose={() => setShowCreateAlert(false)}
          onCreated={(created) => {
            setShowCreateAlert(false);
            setSelectedAlertId(created.id);
            notify(t.alertIssuedToast);
            bumpData();
          }}
        />
      )}

      {replyModalItem && selectedAlert && (
        <OfficerReplyModal
          alertId={selectedAlert.id}
          item={replyModalItem}
          onClose={() => setReplyModalItem(null)}
          onSaved={() => {
            setReplyModalItem(null);
            notify(t.officerReplySavedToast);
            bumpData();
          }}
        />
      )}

      {showAssistedReg && profile && (
        <AssistedRegistrationModal
          officerId={profile.id}
          areas={officerAreas}
          onClose={() => setShowAssistedReg(false)}
          onCreated={() => {
            setShowAssistedReg(false);
            notify(t.assistedRegSavedToast);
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
  const { t } = useApp();
  const { confirm } = useFeedback();
  const [areaId, setAreaId] = useState(areas[0]?.id ?? '');
  const [hazard, setHazard] = useState<HazardType>('flood');
  const [level, setLevel] = useState<AlertLevel>('high');
  const [safeLocation, setSafeLocation] = useState('');
  const [replyMinutes, setReplyMinutes] = useState(15);
  const [activeTemplateId, setActiveTemplateId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const selectedArea = areas.find((a) => a.id === areaId);

  const tplLabels: Record<string, { title: string; summary: string }> = {
    'flood-high': { title: t.tplFloodHighTitle, summary: t.tplFloodHighDesc },
    'flood-med': { title: t.tplFloodMedTitle, summary: t.tplFloodMedDesc },
    'landslide-high': { title: t.tplLandslideHighTitle, summary: t.tplLandslideHighDesc },
    'rain-low': { title: t.tplAdvisoryTitle, summary: t.tplAdvisoryDesc },
  };

  const applyTemplate = (tpl: (typeof ALERT_TEMPLATES)[number]) => {
    setActiveTemplateId(tpl.id);
    setHazard(tpl.hazard);
    setLevel(tpl.level);
    setReplyMinutes(tpl.replyMinutes);
    const prefix = selectedArea?.district ? `${selectedArea.district} ` : '';
    setSafeLocation(`${prefix}${tpl.locationHint}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const areaName = areas.find((area) => area.id === areaId)?.name;
    if (!(await confirm({
      title: t.dispatchAlertBtn,
      body: [t.dispatchPrompt, areaName, t.alertTitle(hazard, level), safeLocation, t.windowShort(replyMinutes)].join('\n'),
      action: t.dispatchAlertBtn,
    }))) return;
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
    <Modal
      title={t.createAlertTitle}
      subtitle={t.createAlertSubtitle}
      onClose={() => !submitting && onClose()}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-obsidian text-teal-300">
          <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      }
    >
      {/* Quick-start Alert Templates */}
      <div className="mb-4 space-y-2">
        <p className="text-xs font-bold text-ink-muted">
          {t.quickTemplatesLabel}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {ALERT_TEMPLATES.map((tpl) => {
            const active = activeTemplateId === tpl.id;
            const meta = tplLabels[tpl.id] ?? { title: tpl.title, summary: tpl.summary };
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`press-scale rounded-xl border p-2.5 text-left transition-all ${
                  active
                    ? 'border-obsidian bg-obsidian text-white'
                    : 'border-line bg-canvas text-ink hover:border-line-strong'
                }`}
              >
                <p className="text-xs font-bold leading-tight">{meta.title}</p>
                <p className={`mt-0.5 text-[10.5px] ${active ? 'text-slate-300' : 'text-ink-subtle'}`}>
                  {meta.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-4 rounded-xl border border-warn-border bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">
        {t.disclaimer}.
      </p>

      {err && <p role="alert" className="sticky top-0 z-10 mb-3 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger-hover">{err}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ca-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            {t.areaLabel}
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
            {t.hazardTypeLabel}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'flood' as const, label: t.hazardFlood, icon: Waves },
              { id: 'landslide' as const, label: t.hazardLandslide, icon: Mountain },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={hazard === id}
                onClick={() => setHazard(id)}
                className={`press-scale flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all ${
                  hazard === id
                    ? 'border-obsidian bg-obsidian text-white'
                    : 'border-line bg-canvas text-ink-muted hover:border-line-strong'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            {t.alertLevelLabel}
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'high' as const, label: t.levelHigh, pts: `+30 ${t.ptsShort}`, active: 'border-danger bg-danger-soft text-danger' },
              { id: 'medium' as const, label: t.levelMedium, pts: `+20 ${t.ptsShort}`, active: 'border-warn bg-warn-soft text-warn' },
              { id: 'low' as const, label: t.levelLow, pts: `+10 ${t.ptsShort}`, active: 'border-brand bg-brand-soft text-brand-hover' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={level === item.id}
                onClick={() => setLevel(item.id)}
                className={`press-scale flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 transition-all ${
                  level === item.id
                    ? `${item.active} ring-1 ring-current`
                    : 'border-line bg-canvas text-ink-muted hover:border-line-strong'
                }`}
              >
                <span className="text-xs font-extrabold">{item.label}</span>
                <span className="font-mono text-[10px] font-bold">{item.pts}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="ca-loc" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.safeLocationInputLabel}
            </label>
            <input
              id="ca-loc"
              type="text"
              required
              value={safeLocation}
              onChange={(e) => setSafeLocation(e.target.value)}
              placeholder="e.g. Kalutara School Hall"
              className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ca-min" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.replyWindowInputLabel}
            </label>
            <input
              id="ca-min"
              type="number"
              min={1}
              max={180}
              required
              value={replyMinutes}
              onChange={(e) => setReplyMinutes(Number(e.target.value))}
              className="input-modern h-11 w-full rounded-xl px-3.5 font-mono text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" disabled={submitting} onClick={onClose} className="min-h-[42px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted hover:text-ink">
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="press-scale min-h-[42px] rounded-xl bg-obsidian px-5 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
          >
            {submitting ? t.dispatchingLabel : t.dispatchAlertBtn}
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
  const { t } = useApp();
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
      title={t.recordReplyTitle}
      subtitle={item.household.name}
      maxWidth="max-w-md"
      onClose={() => !saving && onClose()}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-hover ring-1 ring-brand-border">
          <PhoneCall className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      }
    >
      {err && <p role="alert" className="sticky top-0 z-10 mb-3 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger-hover">{err}</p>}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStatus('safe')}
            className={`press-scale flex min-h-[50px] items-center justify-center gap-2 rounded-xl border text-sm font-bold ${
              status === 'safe'
                ? 'border-safe bg-safe text-white'
                : 'border-line bg-canvas text-ink hover:border-safe-border'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.statusSafe}</span>
          </button>
          <button
            type="button"
            onClick={() => setStatus('need_help')}
            className={`press-scale flex min-h-[50px] items-center justify-center gap-2 rounded-xl border text-sm font-bold ${
              status === 'need_help'
                ? 'border-danger bg-danger text-white'
                : 'border-line bg-canvas text-ink hover:border-danger-border'
            }`}
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>{t.statusNeedHelp}</span>
          </button>
        </div>

        {status === 'need_help' && (
          <div>
            <label htmlFor="or-need" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.helpTypeOptionalLabel}
            </label>
            <select
              id="or-need"
              value={needType}
              onChange={(e) => setNeedType(e.target.value as NeedType | '')}
              className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
            >
              <option value="">{t.notSpecifiedOption}</option>
              <option value="medical">{t.needMedical} (+20 {t.ptsShort})</option>
              <option value="transport">{t.needTransport}</option>
              <option value="supplies">{t.needSupplies}</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor="or-notes" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            {t.officerNoteLabel}
          </label>
          <input
            id="or-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.officerNotePlaceholder}
            className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" disabled={saving} onClick={onClose} className="min-h-[42px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted hover:text-ink">
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="press-scale min-h-[42px] rounded-xl bg-obsidian px-5 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60"
          >
            {saving ? t.savingLabel : t.saveReplyBtn}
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
  const { t } = useApp();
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
      setErr(t.assistedConsentError);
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
      title={t.assistedRegTitle}
      subtitle={t.assistedRegSubtitle}
      onClose={() => !saving && onClose()}
      icon={
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-hover ring-1 ring-brand-border">
          <Users className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      }
    >
      {err && <p role="alert" className="sticky top-0 z-10 mb-3 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger-hover">{err}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ar-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            {t.householdName}
          </label>
          <input id="ar-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jayawardena Household" className="input-modern h-11 w-full rounded-xl px-3.5 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ar-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.areaLabel}
            </label>
            <select id="ar-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className="input-modern h-11 w-full rounded-xl px-3.5 text-sm">
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ar-lang" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.preferredLanguage}
            </label>
            <select id="ar-lang" value={language} onChange={(e) => setLanguage(e.target.value as AppLanguage)} className="input-modern h-11 w-full rounded-xl px-3.5 text-sm">
              <option value="en">{t.langEnglish}</option>
              <option value="si">{t.langSinhala}</option>
              <option value="ta">{t.langTamil}</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ar-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.phoneOptional}
            </label>
            <input id="ar-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 ..." className="input-modern h-11 w-full rounded-xl px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ar-addr" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t.addressLabel}
            </label>
            <input id="ar-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street / lane" className="input-modern h-11 w-full rounded-xl px-3.5 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { id: 'ar-eld', label: t.assistedElderlyShort, val: hasElderly, set: setHasElderly },
            { id: 'ar-inf', label: t.assistedInfantShort, val: hasInfant, set: setHasInfant },
            { id: 'ar-mob', label: t.assistedMobilityShort, val: needsMobilityHelp, set: setNeedsMobilityHelp },
          ].map((item) => (
            <label key={item.id} htmlFor={item.id} className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-xs font-bold has-[:checked]:border-brand has-[:checked]:bg-brand-soft has-[:checked]:text-brand-hover">
              <input id={item.id} type="checkbox" checked={item.val} onChange={(e) => item.set(e.target.checked)} className="h-4 w-4 accent-brand" />
              {item.label}
            </label>
          ))}
        </div>

        <label htmlFor="ar-consent" className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-warn-border bg-warn-soft/75 p-3 text-xs font-semibold text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft/60">
          <input
            id="ar-consent"
            type="checkbox"
            checked={consentTicked}
            onChange={(e) => setConsentTicked(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
          />
          <span>{t.assistedConsentText}</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" disabled={saving} onClick={onClose} className="min-h-[42px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted hover:text-ink">{t.cancel}</button>
          <button type="submit" disabled={saving} className="press-scale min-h-[42px] rounded-xl bg-obsidian px-5 text-sm font-bold text-white hover:bg-obsidian-soft disabled:opacity-60">
            {saving ? t.savingLabel : t.assistedRegisterBtn}
          </button>
        </div>
      </form>
    </Modal>
  );
}
