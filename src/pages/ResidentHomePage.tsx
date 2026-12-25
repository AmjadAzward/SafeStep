import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Ambulance,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  Package,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import {
  clearPendingReply,
  getPendingReply,
  savePendingReply,
} from '../lib/pendingReplies';
import { HazardPill, ResponseStatusBadge } from '../components/StatusBadges';
import type {
  Alert,
  BuddyCheckRequest,
  HazardType,
  AlertLevel,
  HouseholdResponse,
  NeedType,
  PendingBuddyNomination,
  PendingReply,
  ResponseStatus,
} from '../types/domain';

function computeWindowState(iso: string, replyMinutes: number, nowMs: number) {
  const totalMs = replyMinutes * 60000;
  const elapsedMs = Math.max(0, nowMs - Date.parse(iso));
  const diffMin = Math.floor(elapsedMs / 60000);
  const remaining = replyMinutes - diffMin;
  const percent = Math.min(100, Math.round((elapsedMs / totalMs) * 100));

  if (remaining <= 0) {
    return {
      label: `${Math.abs(remaining)} min past reply window`,
      expired: true,
      percent: 100,
    };
  }
  return {
    label: `${remaining} min left to reply`,
    expired: false,
    percent,
  };
}

function getActionSteps(hazard: HazardType, level: AlertLevel, safeLocation: string): string[] {
  if (hazard === 'flood') {
    if (level === 'high') {
      return [
        `Move household members to ${safeLocation} using high ground.`,
        'Never walk or drive through moving floodwater.',
        'Switch off main power only if it is safe to reach.',
      ];
    }
    if (level === 'medium') {
      return [
        'Pack medicines, key documents, water, and a torch.',
        `Be ready to leave for ${safeLocation} if water rises.`,
        'Keep mobile phones charged.',
      ];
    }
    return [
      'Watch drains and low-lying roads for rising water.',
      `Keep ${safeLocation} noted as your assembly point.`,
    ];
  }
  if (level === 'high') {
    return [
      `Leave steep slopes and embankments for ${safeLocation}.`,
      'Watch for wall cracks, leaning trees, or muddy runoff.',
      'Check on elderly or mobility-impaired members first.',
    ];
  }
  if (level === 'medium') {
    return [
      'Move sleeping and resting areas away from hillside walls.',
      `Prepare essentials to evacuate to ${safeLocation}.`,
      'Listen for cracking or rumbling ground sounds.',
    ];
  }
  return [
    'Keep away from saturated embankments during heavy rain.',
    `Keep ${safeLocation} noted as your assembly point.`,
  ];
}

export function ResidentHomePage() {
  const {
    profile,
    household,
    areas,
    t,
    language,
    dataVersion,
    isEffectivelyOnline,
    simulatedOffline,
    setSimulatedOffline,
    bumpData,
  } = useApp();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeResponse, setActiveResponse] = useState<HouseholdResponse | null>(null);
  const [pendingNominations, setPendingNominations] = useState<PendingBuddyNomination[]>([]);
  const [buddyRequests, setBuddyRequests] = useState<BuddyCheckRequest[]>([]);
  const [pendingReply, setPendingReply] = useState<PendingReply | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showHelpPicker, setShowHelpPicker] = useState(false);
  const [selectedNeedType, setSelectedNeedType] = useState<NeedType | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [buddyBusyId, setBuddyBusyId] = useState<string | null>(null);
  const [buddyMessage, setBuddyMessage] = useState<string | null>(null);

  const openAlert = alerts.find((a) => a.status === 'open') ?? null;
  const closedAlerts = alerts.filter((a) => a.status === 'closed').slice(0, 3);
  const area = areas.find((a) => a.id === household?.area_id);

  // Tick countdown bar every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const loadData = useCallback(async () => {
    if (!profile || !household) {
      setLoading(false);
      return;
    }
    setLoadError(null);
    try {
      const [areaAlerts, noms, checks] = await Promise.all([
        api.listAlertsForArea(household.area_id),
        api.getPendingBuddyNominations(profile.id),
        api.getBuddyCheckRequests(profile.id),
      ]);
      setAlerts(areaAlerts);
      setPendingNominations(noms);
      setBuddyRequests(checks);

      const currentOpen = areaAlerts.find((a) => a.status === 'open');
      if (currentOpen) {
        const resp = await api.getMyResponse(currentOpen.id, household.id);
        setActiveResponse(resp);
        setPendingReply(getPendingReply(currentOpen.id, household.id));
      } else {
        setActiveResponse(null);
        setPendingReply(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load alerts right now.');
    } finally {
      setLoading(false);
    }
  }, [profile, household]);

  useEffect(() => {
    void loadData();
  }, [loadData, dataVersion]);

  const sendReply = useCallback(
    async (status: Exclude<ResponseStatus, 'none'>, needType: NeedType | null) => {
      if (!openAlert || !household) return;
      setSending(true);
      setSendError(null);
      setSuccessNotice(null);

      try {
        if (!isEffectivelyOnline) {
          throw new Error('No network connection (saved locally until back online).');
        }
        const updated = await api.submitResidentReply({
          alertId: openAlert.id,
          householdId: household.id,
          status,
          needType: status === 'need_help' ? needType : null,
        });
        clearPendingReply(openAlert.id, household.id);
        setPendingReply(null);
        setActiveResponse(updated);
        setShowHelpPicker(false);
        setSuccessNotice(t.replyUpdatedBanner);
        bumpData();
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Network error';
        // Never mark reply as sent! Persist locally in queue so it can retry when online.
        const saved = savePendingReply({
          alertId: openAlert.id,
          householdId: household.id,
          status,
          needType: status === 'need_help' ? needType : null,
          lastError: errMsg,
        });
        setPendingReply(saved);
        setSendError(errMsg);
        setShowHelpPicker(false);
      } finally {
        setSending(false);
      }
    },
    [openAlert, household, isEffectivelyOnline, t.replyUpdatedBanner, bumpData],
  );

  // Automatic retry when connection is restored
  useEffect(() => {
    if (isEffectivelyOnline && pendingReply && openAlert && household && !sending) {
      void sendReply(pendingReply.status, pendingReply.needType);
    }
  }, [isEffectivelyOnline, pendingReply, openAlert, household, sending, sendReply]);

  const handleNomination = async (targetHouseholdId: string, accept: boolean) => {
    if (!profile) return;
    setBuddyBusyId(targetHouseholdId);
    setBuddyMessage(null);
    try {
      await api.respondBuddyNomination(profile.id, targetHouseholdId, accept);
      setBuddyMessage(accept ? 'Buddy check invitation accepted.' : 'Invitation declined.');
      bumpData();
      await loadData();
    } catch (err) {
      setBuddyMessage(err instanceof Error ? err.message : 'Could not update invitation.');
    } finally {
      setBuddyBusyId(null);
    }
  };

  const handleBuddyReport = async (
    req: BuddyCheckRequest,
    status: Exclude<ResponseStatus, 'none'>,
  ) => {
    if (!profile) return;
    setBuddyBusyId(`${req.alert_id}:${req.household_id}`);
    setBuddyMessage(null);
    try {
      await api.submitBuddyReport({
        userId: profile.id,
        alertId: req.alert_id,
        targetHouseholdId: req.household_id,
        status,
        needType: null,
      });
      setBuddyMessage(`Buddy report recorded for ${req.household_name}.`);
      bumpData();
      await loadData();
    } catch (err) {
      setBuddyMessage(err instanceof Error ? err.message : 'Could not send buddy report.');
    } finally {
      setBuddyBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="skeleton h-16 rounded-2xl" />
        <div className="skeleton h-72 rounded-3xl" />
        <div className="skeleton h-28 rounded-3xl" />
      </div>
    );
  }

  // Prompt resident to register household first
  if (!household) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-6 text-center shadow-[var(--shadow-card)] sm:p-9">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Home className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-extrabold text-ink sm:text-2xl">Complete your household profile</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Register your area, preferred language, and support needs so you can receive simulated alerts and send one-tap replies.
        </p>
        <Link
          to="/household"
          className="press-scale mt-6 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-sm hover:bg-brand-hover"
        >
          <span>Register household now</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const windowInfo = openAlert
    ? computeWindowState(openAlert.created_at, openAlert.reply_minutes, nowMs)
    : null;
  const currentStatus = activeResponse?.status ?? 'none';
  const needTypeLabel =
    selectedNeedType === 'medical'
      ? t.needMedical
      : selectedNeedType === 'transport'
        ? t.needTransport
        : selectedNeedType === 'supplies'
          ? t.needSupplies
          : null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Compact household context bar + mobile offline simulation toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-xs">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Home className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-ink">{household.name}</p>
            <p className="truncate text-xs text-ink-subtle">
              {area ? `${area.name} · ${area.district}` : 'Assigned area'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            aria-pressed={simulatedOffline}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors sm:hidden ${
              simulatedOffline
                ? 'border-danger-border bg-danger-soft text-danger'
                : 'border-line bg-surface-subtle text-ink-muted'
            }`}
          >
            {simulatedOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5 text-safe" />}
            <span>{simulatedOffline ? t.offlineStatus : t.onlineStatus}</span>
          </button>
          <Link
            to="/household"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-line bg-surface-subtle px-3 text-xs font-bold text-ink hover:border-line-strong"
          >
            <span>Edit profile</span>
            <ChevronRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger-border bg-danger-soft p-4 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Unsent locally queued reply banner (CRITICAL: never show as sent early!) */}
      {pendingReply && (
        <div
          role="alert"
          className="animate-slide-up rounded-2xl border-2 border-warn-border bg-warn-soft p-4 shadow-[var(--shadow-card)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warn/15 text-warn">
                <WifiOff className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-warn">{t.replySavedLocallyTitle}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink">
                  Queued reply:{' '}
                  <strong>
                    {pendingReply.status === 'safe' ? t.statusSafe : t.statusNeedHelp}
                    {pendingReply.needType ? ` · ${pendingReply.needType}` : ''}
                  </strong>
                  . {t.replySavedLocallyBody}
                </p>
                <p className="mt-1 font-mono text-[11px] text-warn tabular-nums">
                  Saved {new Date(pendingReply.queuedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {' · '}Attempt {pendingReply.attempts}
                  {sendError ? ` · ${sendError}` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void sendReply(pendingReply.status, pendingReply.needType)}
              className="press-scale inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-warn px-4 text-xs font-bold text-white shadow-xs hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sending ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t.retryNow}</span>
            </button>
          </div>
        </div>
      )}

      {successNotice && !pendingReply && (
        <div
          role="status"
          className="animate-slide-up flex items-center gap-2 rounded-2xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-semibold text-safe shadow-xs"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Primary Alert Action Card */}
      {openAlert ? (
        <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-card)]">
          {/* Colored severity top rail */}
          <div
            className={`h-2 w-full ${
              openAlert.level === 'high'
                ? 'bg-danger'
                : openAlert.level === 'medium'
                  ? 'bg-warn'
                  : 'bg-brand'
            }`}
          />

          <div className="space-y-5 p-5 sm:p-7">
            {/* Header pill row + live countdown */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <HazardPill hazard={openAlert.hazard} level={openAlert.level} />
                {windowInfo && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums ${
                      windowInfo.expired
                        ? 'border-warn-border bg-warn-soft text-warn'
                        : 'border-line bg-surface-subtle text-ink-muted'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{windowInfo.label}</span>
                  </span>
                )}
              </div>

              {windowInfo && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle" aria-hidden="true">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      windowInfo.expired
                        ? 'bg-warn'
                        : windowInfo.percent > 75
                          ? 'bg-danger'
                          : 'bg-brand'
                    }`}
                    style={{ width: `${windowInfo.percent}%` }}
                  />
                </div>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {t.alertTitle(openAlert.hazard, openAlert.level)}
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted">
                {t.actionMessage(openAlert.hazard, openAlert.level, openAlert.safe_location)}
              </p>

              {/* Quick scannable checklist (English) */}
              {language === 'en' && (
                <ul className="mt-3.5 space-y-2">
                  {getActionSteps(openAlert.hazard, openAlert.level, openAlert.safe_location).map(
                    (step, idx) => (
                      <li
                        key={step}
                        className="flex items-start gap-2.5 text-sm font-medium text-ink"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft font-mono text-[11px] font-bold text-brand">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </div>

            {/* Safe location callout */}
            <div className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-soft p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand">
                  {t.safeLocationLabel}
                </p>
                <p className="mt-0.5 text-base font-extrabold text-ink sm:text-lg">
                  {openAlert.safe_location}
                </p>
              </div>
            </div>

            {/* Current recorded status card with semantic tint */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 ${
                currentStatus === 'safe'
                  ? 'border-safe-border bg-safe-soft/75'
                  : currentStatus === 'need_help'
                    ? 'border-danger-border bg-danger-soft/75'
                    : 'border-warn-border bg-warn-soft/60'
              }`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                  {t.currentStatusLabel}
                </p>
                <div className="mt-1">
                  <ResponseStatusBadge
                    status={currentStatus}
                    needType={activeResponse?.need_type}
                  />
                </div>
              </div>
              {activeResponse && currentStatus !== 'none' ? (
                <div className="text-left sm:text-right">
                  <p className="max-w-xs text-xs font-semibold text-ink-muted">
                    {activeResponse.reported_by === 'buddy'
                      ? t.reportedByBuddy
                      : activeResponse.reported_by === 'officer'
                        ? t.reportedByOfficer
                        : t.reportedBySelf}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-subtle tabular-nums">
                    Updated{' '}
                    {new Date(activeResponse.updated_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              ) : (
                <p className="text-xs font-semibold text-warn">
                  Tap one button below to confirm your household
                </p>
              )}
            </div>

            {/* Big tactile action buttons (72px height for stressed mobile use) */}
            {!showHelpPicker ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void sendReply('safe', null)}
                  className={`press-scale flex min-h-[72px] w-full items-center justify-center gap-2.5 rounded-2xl bg-safe px-5 text-lg font-extrabold text-white shadow-sm hover:bg-safe-hover disabled:opacity-60 ${
                    currentStatus === 'safe' ? 'ring-3 ring-safe/30 ring-offset-2' : ''
                  }`}
                >
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <span>{sending ? t.sending : t.iAmSafe}</span>
                </button>

                <button
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    setSelectedNeedType(activeResponse?.need_type ?? null);
                    setShowHelpPicker(true);
                  }}
                  className={`press-scale flex min-h-[72px] w-full items-center justify-center gap-2.5 rounded-2xl bg-danger px-5 text-lg font-extrabold text-white shadow-sm hover:bg-danger-hover disabled:opacity-60 ${
                    currentStatus === 'need_help' ? 'ring-3 ring-danger/30 ring-offset-2' : ''
                  }`}
                >
                  <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <span>{t.iNeedHelp}</span>
                </button>
              </div>
            ) : (
              <div className="animate-slide-up space-y-4 rounded-2xl border-2 border-danger-border bg-danger-soft/70 p-4 sm:p-5">
                <div>
                  <h2 className="text-base font-extrabold text-danger">{t.helpTypeTitle}</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">{t.helpTypeSubtitle}</p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: 'medical', label: t.needMedical, icon: Ambulance, hint: '+20 priority' },
                      { key: 'transport', label: t.needTransport, icon: Car, hint: 'Evacuation' },
                      { key: 'supplies', label: t.needSupplies, icon: Package, hint: 'Water / meds' },
                    ] as const
                  ).map(({ key, label, icon: Icon, hint }) => {
                    const selected = selectedNeedType === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedNeedType(selected ? null : key)}
                        className={`press-scale flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2.5 transition-all ${
                          selected
                            ? 'border-danger bg-danger text-white shadow-sm'
                            : 'border-line bg-surface text-ink hover:border-danger-border'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        <span className="text-center text-xs font-bold leading-tight">{label}</span>
                        <span className={`text-[10px] font-medium ${selected ? 'text-red-100' : 'text-ink-subtle'}`}>
                          {hint}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => void sendReply('need_help', selectedNeedType)}
                    className="press-scale flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-xl bg-danger px-4 text-base font-extrabold text-white shadow-sm hover:bg-danger-hover disabled:opacity-60"
                  >
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {sending
                        ? t.sending
                        : needTypeLabel
                          ? `${t.sendNeedHelpNow} · ${needTypeLabel}`
                          : t.sendNeedHelpNow}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => setShowHelpPicker(false)}
                    className="min-h-[56px] rounded-xl border border-line bg-surface px-5 text-sm font-bold text-ink-muted hover:text-ink"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            )}

            <p className="text-center text-xs text-ink-subtle">{t.changeReply}</p>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-line bg-surface p-6 text-center shadow-[var(--shadow-card)] sm:p-9">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-safe-soft text-safe">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold text-ink">{t.noActiveAlertTitle}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            {t.noActiveAlertBody}
          </p>
        </section>
      )}

      {/* Neighbour Buddy Check section */}
      {(pendingNominations.length > 0 || buddyRequests.length > 0 || household.buddy_household_id) && (
        <section className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-ink">{t.buddySectionTitle}</h2>
                <p className="text-[11px] text-ink-subtle">Shows household name only after reply window passes</p>
              </div>
            </div>
            {buddyRequests.length > 0 && (
              <span className="rounded-full border border-warn-border bg-warn-soft px-2.5 py-0.5 text-[11px] font-bold text-warn tabular-nums">
                {buddyRequests.length} waiting
              </span>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-semibold leading-relaxed text-indigo-950">
            <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
            <span>{t.buddySafetyNotice}</span>
          </div>

          {buddyMessage && (
            <p role="status" className="rounded-xl border border-safe-border bg-safe-soft px-3.5 py-2.5 text-xs font-semibold text-safe">
              {buddyMessage}
            </p>
          )}

          {/* Pending buddy invitations */}
          {pendingNominations.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {t.buddyPendingNominationsTitle}
              </h3>
              {pendingNominations.map((nom) => (
                <div
                  key={nom.household_id}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm font-bold text-ink">
                    {nom.household_name}{' '}
                    <span className="font-normal text-ink-muted">asked you to be their buddy.</span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={buddyBusyId === nom.household_id}
                      onClick={() => void handleNomination(nom.household_id, true)}
                      className="press-scale min-h-[42px] flex-1 rounded-xl bg-brand px-4 text-xs font-bold text-white hover:bg-brand-hover sm:flex-none"
                    >
                      {t.buddyAccept}
                    </button>
                    <button
                      type="button"
                      disabled={buddyBusyId === nom.household_id}
                      onClick={() => void handleNomination(nom.household_id, false)}
                      className="min-h-[42px] rounded-xl border border-line bg-surface px-4 text-xs font-bold text-ink-muted hover:text-ink"
                    >
                      {t.buddyDecline}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Active buddy check requests (strictly household name ONLY) */}
          {buddyRequests.length > 0 ? (
            <div className="space-y-3">
              {buddyRequests.map((req) => {
                const reqKey = `${req.alert_id}:${req.household_id}`;
                return (
                  <div
                    key={reqKey}
                    className="space-y-3 rounded-2xl border-2 border-warn-border bg-warn-soft/55 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-ink">{t.buddyCheckTitle}</h3>
                      <HazardPill hazard={req.hazard} level={req.level} />
                    </div>
                    <p className="text-sm leading-relaxed text-ink">
                      {t.buddyCheckBody(req.household_name)}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={buddyBusyId === reqKey}
                        onClick={() => void handleBuddyReport(req, 'safe')}
                        className="press-scale flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-safe px-4 text-sm font-bold text-white hover:bg-safe-hover disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                        <span>{t.buddyReportSafe}</span>
                      </button>
                      <button
                        type="button"
                        disabled={buddyBusyId === reqKey}
                        onClick={() => void handleBuddyReport(req, 'need_help')}
                        className="press-scale flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-danger px-4 text-sm font-bold text-white hover:bg-danger-hover disabled:opacity-60"
                      >
                        <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
                        <span>{t.buddyReportHelp}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            pendingNominations.length === 0 && (
              <p className="text-xs text-ink-subtle">{t.buddyNoRequests}</p>
            )
          )}
        </section>
      )}

      {/* Recently closed alerts */}
      {closedAlerts.length > 0 && (
        <section className="space-y-3 rounded-3xl border border-line bg-surface p-5 shadow-xs">
          <h2 className="text-sm font-extrabold text-ink">{t.recentClosedTitle}</h2>
          <div className="divide-y divide-line">
            {closedAlerts.map((al) => (
              <div key={al.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div className="flex items-center gap-2">
                  <HazardPill hazard={al.hazard} level={al.level} />
                  <span className="font-semibold text-ink">{al.safe_location}</span>
                </div>
                <span className="font-mono text-xs text-ink-subtle tabular-nums">
                  Closed {new Date(al.closed_at ?? al.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
