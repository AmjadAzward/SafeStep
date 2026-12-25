import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { computeAlertSummary, rankResponses } from '../lib/priority';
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

export function OfficerDashboardPage() {
  const { profile, officerAreas, dataVersion, bumpData, t } = useApp();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string>('');
  const [responses, setResponses] = useState<ResponseWithHousehold[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  // Modals
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [showAssistedReg, setShowAssistedReg] = useState(false);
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

  const handleCloseAlert = async () => {
    if (!selectedAlert) return;
    setClosingAlert(true);
    try {
      await api.closeAlert(selectedAlert.id);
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
        <div className="h-24 animate-pulse rounded-3xl bg-surface-subtle" />
        <div className="h-64 animate-pulse rounded-3xl bg-surface-subtle" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & primary officer actions */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Officer Dashboard</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-safe-border bg-safe-soft px-2.5 py-0.5 text-[11px] font-bold text-safe">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-safe" aria-hidden="true" />
              Live
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Assigned areas: {officerAreas.map((a) => a.name).join(', ') || 'None'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAssistedReg(true)}
            className="press-scale inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink shadow-xs hover:border-line-strong hover:bg-surface-subtle"
          >
            <UserPlus className="h-4 w-4 text-brand" aria-hidden="true" />
            <span>Register household</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateAlert(true)}
            className="press-scale inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create alert</span>
          </button>
        </div>
      </header>

      {toast && (
        <div role="status" className="animate-slide-up flex items-center gap-2 rounded-2xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-semibold text-safe">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {error}
        </div>
      )}

      {/* Alert selector strip */}
      {alerts.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {alerts.map((al) => {
            const area = areaMap.get(al.area_id);
            const active = selectedAlert?.id === al.id;
            return (
              <button
                key={al.id}
                type="button"
                onClick={() => setSelectedAlertId(al.id)}
                className={`press-scale flex min-w-[230px] shrink-0 flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-brand bg-surface shadow-[var(--shadow-card)] ring-1 ring-brand/20'
                    : 'border-line bg-surface/70 hover:bg-surface'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <HazardPill hazard={al.hazard} level={al.level} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      al.status === 'open'
                        ? 'bg-danger-soft text-danger'
                        : 'bg-surface-subtle text-ink-subtle'
                    }`}
                  >
                    {al.status}
                  </span>
                </div>
                <p className="truncate text-sm font-bold text-ink">{area?.name ?? 'Assigned area'}</p>
                <p className="truncate text-xs text-ink-subtle">{al.safe_location}</p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-line bg-surface p-8 text-center shadow-xs">
          <p className="text-base font-bold text-ink">No alerts yet</p>
          <p className="mt-1 text-sm text-ink-muted">Create a simulated alert to notify all households in an area.</p>
        </div>
      )}

      {selectedAlert && summary && (
        <>
          {/* Selected Alert Detail & Close action */}
          <section className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <HazardPill hazard={selectedAlert.hazard} level={selectedAlert.level} />
                <span className="text-sm font-bold text-ink">
                  {areaMap.get(selectedAlert.area_id)?.name}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase ${
                    selectedAlert.status === 'open'
                      ? 'border-danger-border bg-danger-soft text-danger'
                      : 'border-line bg-surface-subtle text-ink-muted'
                  }`}
                >
                  {selectedAlert.status === 'open' ? 'Open alert' : 'Closed alert'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1 font-medium text-ink">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {selectedAlert.safe_location}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Reply window: {selectedAlert.reply_minutes}m
                </span>
              </div>
            </div>

            {selectedAlert.status === 'open' && (
              <button
                type="button"
                disabled={closingAlert}
                onClick={() => void handleCloseAlert()}
                className="press-scale inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-subtle disabled:opacity-60"
              >
                {closingAlert ? 'Closing…' : 'Close alert & view summary'}
              </button>
            )}
          </section>

          {/* KPI Counts Strip */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-danger-border bg-danger-soft/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-danger">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Need help
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-danger">{summary.needHelpCount}</p>
            </div>
            <div className="rounded-2xl border border-warn-border bg-warn-soft/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-warn">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                No response
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-warn">{summary.noResponseCount}</p>
            </div>
            <div className="rounded-2xl border border-safe-border bg-safe-soft/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-safe">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Safe
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-safe">{summary.safeCount}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                Accounted for
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-brand">
                {summary.accountedPercent}%
              </p>
              <p className="text-[11px] font-medium text-ink-subtle">
                {summary.accountedCount} of {summary.total} households
              </p>
            </div>
          </section>

          {/* Closed Alert Response Summary (Standout feature) */}
          {selectedAlert.status === 'closed' && (
            <section className="rounded-3xl border border-brand-border bg-brand-soft/60 p-5 sm:p-6">
              <h2 className="text-base font-extrabold text-brand">Closed Alert Response Summary</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-brand-border bg-surface p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">Accounted for</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-brand">{summary.accountedPercent}%</p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">Median reply</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                    {summary.medianReplyMinutes !== null ? `${summary.medianReplyMinutes}m` : '—'}
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">Buddy reports</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-indigo-700">{summary.buddyReportsCount}</p>
                </div>
                <div className="rounded-2xl border border-brand-border bg-surface p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">Never reached</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-warn">{summary.neverReachedCount}</p>
                </div>
              </div>
            </section>
          )}

          {/* Filter bar + Search */}
          <section className="space-y-3 rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter households">
                {(
                  [
                    { key: 'all', label: `All (${summary.total})` },
                    { key: 'need_help', label: `Need help (${summary.needHelpCount})` },
                    { key: 'none', label: `No response (${summary.noResponseCount})` },
                    { key: 'safe', label: `Safe (${summary.safeCount})` },
                    { key: 'buddy', label: `Buddy (${summary.buddyReportsCount})` },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === chip.key}
                    onClick={() => setFilter(chip.key)}
                    className={`min-h-[38px] rounded-full border px-3 text-xs font-bold transition-colors ${
                      filter === chip.key
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-surface-subtle text-ink-muted hover:text-ink'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search household or reason…"
                  className="h-10 w-full rounded-xl border border-line bg-surface-subtle pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:bg-surface"
                />
              </div>
            </div>

            {/* Live ranked list */}
            {loadingList ? (
              <div className="py-10 text-center text-sm text-ink-subtle">{t.loading}</div>
            ) : filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-ink-subtle">
                No households match this filter.
              </div>
            ) : (
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
                {filtered.map((item) => {
                  const isSafe = item.response.status === 'safe';
                  return (
                    <div
                      key={item.response.id}
                      className={`flex flex-col gap-3 p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
                        item.response.status === 'need_help'
                          ? 'bg-danger-soft/30'
                          : isSafe
                            ? 'bg-surface/60 opacity-85'
                            : 'bg-surface'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        {/* Priority score pill */}
                        <div
                          className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border font-mono leading-none ${
                            item.response.status === 'need_help'
                              ? 'border-danger-border bg-danger-soft text-danger'
                              : item.response.status === 'none'
                                ? 'border-warn-border bg-warn-soft text-warn'
                                : 'border-line bg-surface-subtle text-ink-subtle'
                          }`}
                          title={`Priority score: ${item.score}`}
                        >
                          <span className="text-sm font-extrabold">{item.score}</span>
                          <span className="mt-0.5 text-[9px] font-semibold uppercase">pts</span>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-ink">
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
                              <span className="inline-flex items-center gap-1 rounded-md border border-safe-border bg-safe-soft px-1.5 py-0.5 text-[11px] font-semibold text-safe">
                                <Check className="h-3 w-3" aria-hidden="true" />
                                Followed up
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-medium text-ink-muted">
                            {item.reasons.join(', ')}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-ink-subtle">
                            {item.household.contact_phone && <span>{item.household.contact_phone}</span>}
                            {item.household.address && <span className="font-sans">{item.household.address}</span>}
                            <span>
                              Updated{' '}
                              {new Date(item.response.updated_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2 pl-14 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => setReplyModalItem(item)}
                          className="press-scale inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-bold text-ink hover:border-brand hover:text-brand"
                        >
                          <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Record reply</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleFollowUp(item)}
                          className={`press-scale inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                            item.response.followed_up
                              ? 'border-safe-border bg-safe-soft text-safe'
                              : 'border-line bg-surface-subtle text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.response.followed_up ? 'Done' : 'Follow up'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs">
      <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-3xl bg-surface p-6 shadow-[var(--shadow-elevated)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">Issue Simulated Alert</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 rounded-xl border border-warn-border bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">
          Simulated alert, not an official warning. Inserts response rows and simulated SMS entries atomically.
        </p>

        {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="ca-area" className="mb-1 block text-sm font-semibold text-ink">Area</label>
            <select
              id="ca-area"
              required
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.district})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ca-hazard" className="mb-1 block text-sm font-semibold text-ink">Hazard</label>
              <select
                id="ca-hazard"
                value={hazard}
                onChange={(e) => setHazard(e.target.value as HazardType)}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
              >
                <option value="flood">Flood</option>
                <option value="landslide">Landslide</option>
              </select>
            </div>
            <div>
              <label htmlFor="ca-level" className="mb-1 block text-sm font-semibold text-ink">Level</label>
              <select
                id="ca-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as AlertLevel)}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
              >
                <option value="high">High (+30)</option>
                <option value="medium">Medium (+20)</option>
                <option value="low">Low (+10)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ca-loc" className="mb-1 block text-sm font-semibold text-ink">Safe location</label>
            <input
              id="ca-loc"
              type="text"
              required
              value={safeLocation}
              onChange={(e) => setSafeLocation(e.target.value)}
              placeholder="e.g. Kalutara Town School Hall"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="ca-min" className="mb-1 block text-sm font-semibold text-ink">Reply window (minutes)</label>
            <input
              id="ca-min"
              type="number"
              min={1}
              max={180}
              required
              value={replyMinutes}
              onChange={(e) => setReplyMinutes(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="press-scale min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Issue alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs">
      <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-[var(--shadow-elevated)]">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Record phone / visit reply</h2>
            <p className="text-xs font-medium text-ink-muted">{item.household.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle">
            <X className="h-5 w-5" />
          </button>
        </div>

        {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setStatus('safe')}
              className={`min-h-[48px] rounded-xl border-2 text-sm font-bold ${
                status === 'safe'
                  ? 'border-safe bg-safe text-white'
                  : 'border-line bg-surface-subtle text-ink'
              }`}
            >
              Safe
            </button>
            <button
              type="button"
              onClick={() => setStatus('need_help')}
              className={`min-h-[48px] rounded-xl border-2 text-sm font-bold ${
                status === 'need_help'
                  ? 'border-danger bg-danger text-white'
                  : 'border-line bg-surface-subtle text-ink'
              }`}
            >
              Need help
            </button>
          </div>

          {status === 'need_help' && (
            <div>
              <label htmlFor="or-need" className="mb-1 block text-sm font-semibold text-ink">Help type (optional)</label>
              <select
                id="or-need"
                value={needType}
                onChange={(e) => setNeedType(e.target.value as NeedType | '')}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
              >
                <option value="">Not specified</option>
                <option value="medical">Medical (+20 pts)</option>
                <option value="transport">Transport</option>
                <option value="supplies">Supplies</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="or-notes" className="mb-1 block text-sm font-semibold text-ink">Officer note (optional)</label>
            <input
              id="or-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Spoke by phone at 10:15"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="press-scale min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save reply'}
            </button>
          </div>
        </form>
      </div>
    </div>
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
  // Always starts unticked per Skills.md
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs">
      <div role="dialog" aria-modal="true" className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-surface p-6 shadow-[var(--shadow-elevated)]">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-ink">Assisted Registration</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-4 text-xs text-ink-muted">
          Register a household without a smartphone in one of your assigned areas.
        </p>

        {err && <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-xs font-semibold text-danger">{err}</p>}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="ar-name" className="mb-1 block text-sm font-semibold text-ink">Household name</label>
            <input id="ar-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jayawardena Household" className="h-11 w-full rounded-xl border border-line px-3.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ar-area" className="mb-1 block text-sm font-semibold text-ink">Area</label>
              <select id="ar-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className="h-11 w-full rounded-xl border border-line px-3 text-sm">
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ar-lang" className="mb-1 block text-sm font-semibold text-ink">Language</label>
              <select id="ar-lang" value={language} onChange={(e) => setLanguage(e.target.value as AppLanguage)} className="h-11 w-full rounded-xl border border-line px-3 text-sm">
                <option value="en">English</option>
                <option value="si">Sinhala</option>
                <option value="ta">Tamil</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ar-phone" className="mb-1 block text-sm font-semibold text-ink">Phone (optional)</label>
              <input id="ar-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 ..." className="h-11 w-full rounded-xl border border-line px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="ar-addr" className="mb-1 block text-sm font-semibold text-ink">Address (optional)</label>
              <input id="ar-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street / lane" className="h-11 w-full rounded-xl border border-line px-3.5 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { id: 'ar-eld', label: 'Elderly', val: hasElderly, set: setHasElderly },
              { id: 'ar-inf', label: 'Infant', val: hasInfant, set: setHasInfant },
              { id: 'ar-mob', label: 'Mobility', val: needsMobilityHelp, set: setNeedsMobilityHelp },
            ].map((item) => (
              <label key={item.id} htmlFor={item.id} className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-subtle px-2.5 text-xs font-semibold">
                <input id={item.id} type="checkbox" checked={item.val} onChange={(e) => item.set(e.target.checked)} className="h-4 w-4 accent-brand" />
                {item.label}
              </label>
            ))}
          </div>

          <label htmlFor="ar-consent" className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-warn-border bg-warn-soft/70 p-3 text-xs font-medium text-ink">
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
            <button type="button" onClick={onClose} className="min-h-[44px] rounded-xl border border-line px-4 text-sm font-bold text-ink-muted">Cancel</button>
            <button type="submit" disabled={saving} className="press-scale min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60">
              {saving ? 'Saving…' : 'Register household'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
