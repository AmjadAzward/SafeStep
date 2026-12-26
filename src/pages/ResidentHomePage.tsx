import { useFeedback } from '../components/Feedback';
import { useCallback, useEffect, useRef, useState } from 'react';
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
  HouseholdResponse,
  NeedType,
  PendingBuddyNomination,
  PendingReply,
  ResponseStatus,
} from '../types/domain';
import type { Translations } from '../i18n/translations';

function computeWindowState(iso: string, replyMinutes: number, nowMs: number, t: Translations) {
  const totalMs = replyMinutes * 60000;
  const elapsedMs = Math.max(0, nowMs - Date.parse(iso));
  const diffMin = Math.floor(elapsedMs / 60000);
  const remaining = replyMinutes - diffMin;
  const percent = Math.min(100, Math.round((elapsedMs / totalMs) * 100));

  if (remaining <= 0) {
    const overdue = Math.abs(remaining);
    return {
      label: t.timeOverdueShort(overdue),
      fullLabel: t.timeOverdueFull(overdue),
      expired: true,
      percent: 100,
      remaining,
    };
  }
  return {
    label: t.timeLeftShort(remaining),
    fullLabel: t.timeLeftFull(remaining),
    expired: false,
    percent,
    remaining,
  };
}

function CountdownRing({
  percent,
  expired,
  label,
}: {
  percent: number;
  expired: boolean;
  label: string;
}) {
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - percent / 100);
  const stroke = expired ? '#d97706' : percent > 75 ? '#e11d48' : '#0d9488';

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r={r} fill="none" stroke="#e4e7ec" strokeWidth="5" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span
        className={`absolute font-mono text-[10px] font-bold leading-none tabular-nums ${
          expired ? 'text-warn' : 'text-ink'
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export function ResidentHomePage() {
  const { notify, confirm } = useFeedback();
  const {
    profile,
    household,
    areas,
    t,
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
  const [buddyBusyId, setBuddyBusyId] = useState<string | null>(null);

  const openAlert = alerts.find((a) => a.status === 'open') ?? null;
  const closedAlerts = alerts.filter((a) => a.status === 'closed').slice(0, 4);
  const area = areas.find((a) => a.id === household?.area_id);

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

  // Retry once on reconnect or initial load, never loop on a rejected reply.
  const attempted = useRef<string | null>(null);
  const sendReply = useCallback(
    async (status: Exclude<ResponseStatus, 'none'>, needType: NeedType | null) => {
      if (!openAlert || !household) return;
      setSending(true);
      setSendError(null);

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
        notify(t.replyUpdatedBanner);
        bumpData();
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Network error';
        const saved = savePendingReply({
          alertId: openAlert.id,
          householdId: household.id,
          status,
          needType: status === 'need_help' ? needType : null,
          lastError: errMsg,
        });
        if (!saved) {
          setPendingReply(null);
          setSendError(t.sendFailedTitle);
          notify(t.sendFailedTitle, 'error');
          return;
        }
        attempted.current = isEffectivelyOnline ? saved.queuedAt : null;
        setPendingReply(saved);

        notify(t.replySavedLocallyTitle, 'warning');
        setShowHelpPicker(false);
      } finally {
        setSending(false);
      }
    },
    [openAlert, household, isEffectivelyOnline, t.replyUpdatedBanner, t.replySavedLocallyTitle, t.sendFailedTitle, notify, bumpData],
  );

  useEffect(() => {
    if (!isEffectivelyOnline) attempted.current = null;
    if (isEffectivelyOnline && pendingReply && openAlert && household && !sending && attempted.current !== pendingReply.queuedAt) {
      attempted.current = pendingReply.queuedAt;
      void sendReply(pendingReply.status, pendingReply.needType);
    }
  }, [isEffectivelyOnline, pendingReply, openAlert, household, sending, sendReply]);

  const handleNomination = async (targetHouseholdId: string, accept: boolean) => {
    if (!profile) return;
    setBuddyBusyId(targetHouseholdId);
    try {
      await api.respondBuddyNomination(profile.id, targetHouseholdId, accept);
      notify(accept ? t.buddyAcceptedNotice : t.buddyDeclinedNotice);
      bumpData();
      await loadData();
    } catch (err) {
      notify(t.actionFailed, 'error');
    } finally {
      setBuddyBusyId(null);
    }
  };

  const handleBuddyReport = async (
    req: BuddyCheckRequest,
    status: Exclude<ResponseStatus, 'none'>,
  ) => {
    if (!profile) return;
    const action = status === 'safe' ? t.buddyReportSafe : t.buddyReportHelp;
    if (!(await confirm({
      title: t.buddySectionTitle,
      body: req.household_name + ' · ' + action + '\n' + t.buddySafetyNotice,
      action,
    }))) return;
    setBuddyBusyId(`${req.alert_id}:${req.household_id}`);
    try {
      await api.submitBuddyReport({
        userId: profile.id,
        alertId: req.alert_id,
        targetHouseholdId: req.household_id,
        status,
        needType: null,
      });
      notify(t.buddyReportRecorded(req.household_name));
      bumpData();
      await loadData();
    } catch (err) {
      notify(t.actionFailed, 'error');
    } finally {
      setBuddyBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="skeleton h-96 rounded-2xl lg:col-span-8" />
        <div className="space-y-4 lg:col-span-4">
          <div className="skeleton h-44 rounded-2xl" />
          <div className="skeleton h-44 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="panel-lg mx-auto max-w-lg p-8 text-center sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand-border">
          <Home className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          {t.completeProfileTitle}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
          {t.completeProfileBody}
        </p>
        <Link
          to="/household"
          className="press-scale mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-obsidian px-6 text-sm font-bold text-white hover:bg-obsidian-soft"
        >
          <span>{t.registerHouseholdBtn}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const windowInfo = openAlert
    ? computeWindowState(openAlert.created_at, openAlert.reply_minutes, nowMs, t)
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

  const vulnerabilityTags = [
    household.needs_mobility_help ? t.assistedMobilityShort : null,
    household.has_elderly ? t.hasElderly : null,
    household.has_infant ? t.hasInfant : null,
  ].filter((x): x is string => Boolean(x));

  const buddyTaskCount = buddyRequests.length + pendingNominations.length;

  return (
    <div className="space-y-5">
      {/* Clean Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[26px]">
            {openAlert ? t.activeAlertHeading : t.safetyStatusHeading}
          </h1>
          <p className="text-sm text-ink-muted">
            {household.name} · {area ? `${area.name}, ${area.district}` : 'Assigned area'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSimulatedOffline(!simulatedOffline)}
          aria-pressed={simulatedOffline}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors lg:hidden ${
            simulatedOffline
              ? 'border-danger-border bg-danger-soft text-danger'
              : 'border-line bg-surface text-ink-muted'
          }`}
        >
          {simulatedOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5 text-safe" />}
          <span>{simulatedOffline ? t.offlineStatus : t.onlineStatus}</span>
        </button>
      </div>

      {loadError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm font-medium text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {sendError && (
        <p role="alert" className="rounded-xl border border-danger-border bg-danger-soft p-4 text-sm font-semibold text-danger-hover">
          {sendError}. {t.sendFailedBody}
        </p>
      )}
      {pendingReply && (
        <div role="alert" className="animate-slide-up rounded-2xl border-2 border-warn-border bg-warn-soft p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warn/15 text-warn">
                <WifiOff className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-extrabold text-warn">{t.replySavedLocallyTitle}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink">
                  {t.queuedLabel}:{' '}
                  <strong>
                    {pendingReply.status === 'safe' ? t.statusSafe : t.statusNeedHelp}
                    {pendingReply.needType
                      ? ` · ${
                          pendingReply.needType === 'medical'
                            ? t.needMedical
                            : pendingReply.needType === 'transport'
                              ? t.needTransport
                              : t.needSupplies
                        }`
                      : ''}
                  </strong>
                  . {t.replySavedLocallyBody}
                </p>
                <p className="mt-1 font-mono text-[11px] text-warn tabular-nums">
                  {new Date(pendingReply.queuedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {' · '}{t.attemptLabel} {pendingReply.attempts}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void sendReply(pendingReply.status, pendingReply.needType)}
              className="press-scale inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-warn px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sending ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t.retryNow}</span>
            </button>
          </div>
        </div>
      )}

      {buddyTaskCount > 0 && (
        <a href="#buddy" className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-900 lg:hidden">
          {t.buddySectionTitle}
          <span>{buddyTaskCount} ↓</span>
        </a>
      )}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left/Primary: Active Alert Action Card */}
        <div className="space-y-5 lg:col-span-8">
          {openAlert ? (
            <section className="panel-lg overflow-hidden">
              {/* Crisp top severity indicator */}
              <div
                className={`h-1.5 w-full ${
                  openAlert.level === 'high'
                    ? 'bg-danger'
                    : openAlert.level === 'medium'
                      ? 'bg-warn'
                      : 'bg-brand'
                }`}
              />

              <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                <p className="text-xs font-semibold text-ink-muted">{t.disclaimer}</p>
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <HazardPill hazard={openAlert.hazard} level={openAlert.level} />
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink-muted tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {windowInfo?.fullLabel}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[32px] sm:leading-[1.1]">
                      {t.alertTitle(openAlert.hazard, openAlert.level)}
                    </h2>
                    <p className="text-[15px] leading-relaxed text-ink-muted">
                      {t.actionMessage(openAlert.hazard, openAlert.level, openAlert.safe_location)}
                    </p>
                  </div>

                  {windowInfo && (
                    <div className="hidden sm:block">
                      <CountdownRing
                        percent={windowInfo.percent}
                        expired={windowInfo.expired}
                        label={windowInfo.expired ? t.dueLabel : windowInfo.label}
                      />
                    </div>
                  )}
                </div>

                {/* Safe Assembly Location Tile */}
                <div className="flex items-center gap-3.5 rounded-xl border border-brand-border bg-brand-soft p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand text-white shadow-xs">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-hover">
                      {t.safeLocationLabel}
                    </p>
                    <p className="font-display mt-0.5 break-words text-lg font-extrabold text-obsidian">
                      {openAlert.safe_location}
                    </p>
                  </div>
                </div>

                {/* Action Steps Template */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-ink-subtle">
                    {t.recommendedStepsLabel}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {t.actionSteps(openAlert.hazard, openAlert.level, openAlert.safe_location).map(
                      (step, idx) => (
                        <div
                          key={step}
                          className="flex items-start gap-3 rounded-xl bg-canvas p-3 text-sm leading-relaxed text-ink sm:block"
                        >
                          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-obsidian sm:mb-2 font-mono text-[10.5px] font-bold text-white">
                            0{idx + 1}
                          </span>
                          <p className="font-medium">{step}</p>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                {/* Response Dock */}
                <div className="space-y-4 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-widest text-ink-subtle">
                        {t.currentStatusLabel}
                      </p>
                      <div className="mt-1">
                        <ResponseStatusBadge
                          status={currentStatus}
                          needType={activeResponse?.need_type}
                        />
                      </div>
                    </div>
                    {activeResponse && currentStatus !== 'none' && (
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-semibold text-ink-muted">
                          {activeResponse.reported_by === 'buddy'
                            ? t.reportedByBuddy
                            : activeResponse.reported_by === 'officer'
                              ? t.reportedByOfficer
                              : t.reportedBySelf}
                        </p>
                        <p className="font-mono text-[11px] text-ink-subtle tabular-nums">
                          {new Date(activeResponse.updated_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {!showHelpPicker ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => void sendReply('safe', null)}
                        className={`press-scale flex min-h-[68px] w-full items-center justify-center gap-2.5 rounded-xl bg-safe px-5 text-base font-extrabold text-white shadow-sm hover:bg-safe-hover disabled:opacity-60 ${
                          currentStatus === 'safe' ? 'ring-3 ring-safe/30 ring-offset-2' : ''
                        }`}
                      >
                        <CheckCircle2 className="h-5.5 w-5.5 shrink-0" aria-hidden="true" />
                        <span>{sending ? t.sending : t.iAmSafe}</span>
                      </button>

                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => {
                          setSelectedNeedType(activeResponse?.need_type ?? null);
                          setShowHelpPicker(true);
                        }}
                        className={`press-scale flex min-h-[68px] w-full items-center justify-center gap-2.5 rounded-xl bg-danger px-5 text-base font-extrabold text-white shadow-sm hover:bg-danger-hover disabled:opacity-60 ${
                          currentStatus === 'need_help' ? 'ring-3 ring-danger/30 ring-offset-2' : ''
                        }`}
                      >
                        <AlertTriangle className="h-5.5 w-5.5 shrink-0" aria-hidden="true" />
                        <span>{t.iNeedHelp}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="animate-slide-up space-y-3 rounded-xl border border-danger-border bg-danger-soft/75 p-4">
                      <div>
                        <h3 className="font-display text-sm font-extrabold text-danger">
                          {t.helpTypeTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-ink-muted">{t.helpTypeSubtitle}</p>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(
                          [
                            { key: 'medical', label: t.needMedical, icon: Ambulance, hint: t.hintPriority20 },
                            { key: 'transport', label: t.needTransport, icon: Car, hint: t.hintEvacuation },
                            { key: 'supplies', label: t.needSupplies, icon: Package, hint: t.hintEssentials },
                          ] as const
                        ).map(({ key, label, icon: Icon, hint }) => {
                          const selected = selectedNeedType === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setSelectedNeedType(selected ? null : key)}
                              className={`press-scale flex min-h-[54px] w-full flex-row items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all sm:min-h-[72px] sm:flex-col sm:justify-center sm:gap-1 sm:px-2 sm:text-center ${
                                selected
                                  ? 'border-danger bg-danger text-white shadow-sm'
                                  : 'border-line bg-surface text-ink hover:border-danger-border'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 sm:flex-col sm:gap-1">
                                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                                <span className="text-sm font-bold sm:text-xs">{label}</span>
                              </div>
                              <span className={`font-mono text-[10px] font-semibold ${selected ? 'text-rose-100' : 'text-ink-subtle'}`}>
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
                          className="press-scale flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-danger px-4 text-sm font-extrabold text-white hover:bg-danger-hover disabled:opacity-60"
                        >
                          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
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
                          className="min-h-[48px] rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-muted hover:text-ink"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="text-center text-xs text-ink-subtle">{t.changeReply}</p>
                </div>
              </div>
            </section>
          ) : (
            <section className="panel-lg p-8 text-center sm:p-12">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-safe-soft text-safe ring-1 ring-safe-border">
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-obsidian">
                {t.noActiveAlertTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                {t.noActiveAlertBody}
              </p>
            </section>
          )}
        </div>

        {/* Right Side Rail: Household Snapshot, Buddy Check & Recent Alerts */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Household Readiness Card */}
          <section className="panel p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-subtle text-obsidian">
                  <Home className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-obsidian">
                    {household.name}
                  </h3>
                  <p className="text-[11px] text-ink-subtle">
                    {household.language.toUpperCase()} · {area?.district ?? 'Ward'}
                  </p>
                </div>
              </div>
              <Link
                to="/household"
                className="inline-flex items-center gap-0.5 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-bold text-ink hover:border-line-strong"
              >
                {t.editShort}
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {vulnerabilityTags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {vulnerabilityTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-hover"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-subtle">{t.noExtraNeeds}</p>
            )}
          </section>

          {/* Neighbour Buddy Check Card */}
          <section id="buddy" tabIndex={-1} className="panel scroll-mt-20 space-y-4 p-5 border-indigo-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-extrabold text-obsidian">
                  {t.buddySectionTitle}
                </h3>
              </div>
              {buddyTaskCount > 0 && (
                <span className="rounded-full border border-warn-border bg-warn-soft px-2 py-0.5 text-[10.5px] font-bold text-warn tabular-nums">
                  {buddyTaskCount}
                </span>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-[11.5px] font-medium leading-relaxed text-indigo-950">
              <PhoneCall className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-700" aria-hidden="true" />
              <span>{t.buddySafetyNotice}</span>
            </div>

            {pendingNominations.map((nom) => (
              <div key={nom.household_id} className="space-y-2 rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs font-semibold text-ink">
                  {t.buddyInvitedYou(nom.household_name)}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={buddyBusyId === nom.household_id}
                    onClick={() => void handleNomination(nom.household_id, true)}
                    className="min-h-11 rounded-lg bg-obsidian px-2 text-xs font-bold text-white hover:bg-obsidian-soft"
                  >
                    {t.buddyAccept}
                  </button>
                  <button
                    type="button"
                    disabled={buddyBusyId === nom.household_id}
                    onClick={() => void handleNomination(nom.household_id, false)}
                    className="min-h-11 rounded-lg border border-line bg-surface px-2 text-xs font-semibold text-ink-muted hover:text-ink"
                  >
                    {t.buddyDecline}
                  </button>
                </div>
              </div>
            ))}

            {buddyRequests.length > 0 ? (
              <div className="space-y-2.5">
                {buddyRequests.map((req) => {
                  const reqKey = `${req.alert_id}:${req.household_id}`;
                  return (
                    <div key={reqKey} className="space-y-2.5 rounded-xl border border-warn-border bg-warn-soft/60 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-obsidian">
                          {req.household_name}
                        </span>
                        <HazardPill hazard={req.hazard} level={req.level} />
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-ink-muted">
                        {t.buddyCheckShort(req.reply_minutes)}
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={buddyBusyId === reqKey}
                          onClick={() => void handleBuddyReport(req, 'safe')}
                          className="min-h-11 rounded-lg bg-safe px-2 text-xs font-bold text-white hover:bg-safe-hover disabled:opacity-60"
                        >
                          {t.buddyReportSafe}
                        </button>
                        <button
                          type="button"
                          disabled={buddyBusyId === reqKey}
                          onClick={() => void handleBuddyReport(req, 'need_help')}
                          className="min-h-11 rounded-lg bg-danger px-2 text-xs font-bold text-white hover:bg-danger-hover disabled:opacity-60"
                        >
                          {t.buddyReportHelp}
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

          {/* Recent Closed Alerts Timeline */}
          {closedAlerts.length > 0 && (
            <section className="panel p-5 space-y-3">
              <h3 className="font-display text-base font-extrabold text-obsidian">
                {t.recentClosedTitle}
              </h3>
              <div className="space-y-2.5 border-l-2 border-line pl-3.5">
                {closedAlerts.map((al) => (
                  <div key={al.id} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <HazardPill hazard={al.hazard} level={al.level} />
                      <span className="font-mono text-[10.5px] text-ink-subtle tabular-nums">
                        {new Date(al.closed_at ?? al.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-ink">{al.safe_location}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
