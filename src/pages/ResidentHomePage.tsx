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
  AlertLevel,
  BuddyCheckRequest,
  HazardType,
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
      label: `${Math.abs(remaining)}m overdue`,
      fullLabel: `${Math.abs(remaining)} min past reply window`,
      expired: true,
      percent: 100,
      remaining,
    };
  }
  return {
    label: `${remaining}m left`,
    fullLabel: `${remaining} min left to reply`,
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
          Complete your household profile
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
          Register your area, preferred language, and support needs to receive alerts and send one-tap replies.
        </p>
        <Link
          to="/household"
          className="press-scale mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-obsidian px-6 text-sm font-bold text-white hover:bg-obsidian-soft"
        >
          <span>Register household</span>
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

  const vulnerabilityTags = [
    household.needs_mobility_help ? 'Mobility help' : null,
    household.has_elderly ? 'Elderly (65+)' : null,
    household.has_infant ? 'Infant' : null,
  ].filter((x): x is string => Boolean(x));

  return (
    <div className="space-y-5">
      {/* Clean Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[26px]">
            {openAlert ? 'Active Alert' : 'Safety Status'}
          </h1>
          <p className="text-sm text-ink-muted">
            {household.name} · {area ? `${area.name}, ${area.district}` : 'Assigned area'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSimulatedOffline(!simulatedOffline)}
          aria-pressed={simulatedOffline}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors lg:hidden ${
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
                  Queued:{' '}
                  <strong>
                    {pendingReply.status === 'safe' ? t.statusSafe : t.statusNeedHelp}
                    {pendingReply.needType ? ` · ${pendingReply.needType}` : ''}
                  </strong>
                  . {t.replySavedLocallyBody}
                </p>
                <p className="mt-1 font-mono text-[11px] text-warn tabular-nums">
                  {new Date(pendingReply.queuedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {' · '}Attempt {pendingReply.attempts}
                  {sendError ? ` · ${sendError}` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void sendReply(pendingReply.status, pendingReply.needType)}
              className="press-scale inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-warn px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sending ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t.retryNow}</span>
            </button>
          </div>
        </div>
      )}

      {successNotice && !pendingReply && (
        <div role="status" className="animate-slide-up flex items-center gap-2 rounded-xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-semibold text-safe">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Main 2-Column Modern Bento Layout */}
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

              <div className="space-y-6 p-5 sm:p-7">
                {/* Header with Circular Countdown Ring */}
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
                        label={windowInfo.expired ? 'Due' : windowInfo.label}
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
                    <p className="font-display mt-0.5 truncate text-lg font-extrabold text-obsidian">
                      {openAlert.safe_location}
                    </p>
                  </div>
                </div>

                {/* Action Steps Template */}
                {language === 'en' && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-ink-subtle">
                      Recommended steps
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {getActionSteps(openAlert.hazard, openAlert.level, openAlert.safe_location).map(
                        (step, idx) => (
                          <div
                            key={step}
                            className="rounded-xl border border-line bg-canvas p-3.5 text-xs leading-relaxed text-ink"
                          >
                            <span className="mb-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-obsidian font-mono text-[10.5px] font-bold text-white">
                              0{idx + 1}
                            </span>
                            <p className="font-medium">{step}</p>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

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
                            { key: 'medical', label: t.needMedical, icon: Ambulance, hint: '+20 pts' },
                            { key: 'transport', label: t.needTransport, icon: Car, hint: 'Evacuation' },
                            { key: 'supplies', label: t.needSupplies, icon: Package, hint: 'Essentials' },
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

                <p className="text-center text-[11px] font-medium text-ink-subtle">
                  {t.disclaimer}
                </p>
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
                  <h3 className="font-display text-sm font-extrabold text-obsidian">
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
                Edit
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
              <p className="text-xs text-ink-subtle">No extra support needs recorded.</p>
            )}
          </section>

          {/* Neighbour Buddy Check Card */}
          <section className="panel p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-sm font-extrabold text-obsidian">
                  {t.buddySectionTitle}
                </h3>
              </div>
              {buddyRequests.length > 0 && (
                <span className="rounded-full border border-warn-border bg-warn-soft px-2 py-0.5 text-[10.5px] font-bold text-warn tabular-nums">
                  {buddyRequests.length}
                </span>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-[11.5px] font-medium leading-relaxed text-indigo-950">
              <PhoneCall className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-700" aria-hidden="true" />
              <span>{t.buddySafetyNotice}</span>
            </div>

            {buddyMessage && (
              <p role="status" className="rounded-lg border border-safe-border bg-safe-soft px-3 py-2 text-xs font-semibold text-safe">
                {buddyMessage}
              </p>
            )}

            {pendingNominations.map((nom) => (
              <div key={nom.household_id} className="space-y-2 rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs font-semibold text-ink">
                  <strong className="text-obsidian">{nom.household_name}</strong> invited you to be their buddy.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={buddyBusyId === nom.household_id}
                    onClick={() => void handleNomination(nom.household_id, true)}
                    className="min-h-[36px] rounded-lg bg-obsidian px-2 text-xs font-bold text-white hover:bg-obsidian-soft"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={buddyBusyId === nom.household_id}
                    onClick={() => void handleNomination(nom.household_id, false)}
                    className="min-h-[36px] rounded-lg border border-line bg-surface px-2 text-xs font-semibold text-ink-muted hover:text-ink"
                  >
                    Decline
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
                        No reply within {req.reply_minutes}m. Phone first, then report:
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={buddyBusyId === reqKey}
                          onClick={() => void handleBuddyReport(req, 'safe')}
                          className="min-h-[38px] rounded-lg bg-safe px-2 text-xs font-bold text-white hover:bg-safe-hover disabled:opacity-60"
                        >
                          Safe
                        </button>
                        <button
                          type="button"
                          disabled={buddyBusyId === reqKey}
                          onClick={() => void handleBuddyReport(req, 'need_help')}
                          className="min-h-[38px] rounded-lg bg-danger px-2 text-xs font-bold text-white hover:bg-danger-hover disabled:opacity-60"
                        >
                          Need help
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
              <h3 className="font-display text-sm font-extrabold text-obsidian">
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
