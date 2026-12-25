import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mountain,
  PhoneCall,
  Users,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AlertLevel, HazardType, NeedType, ReportSource, ResponseStatus } from '../types/domain';

export function ResponseStatusBadge({
  status,
  needType,
  compact = false,
}: {
  status: ResponseStatus;
  needType?: NeedType | null;
  compact?: boolean;
}) {
  const { t } = useApp();
  const base = compact
    ? 'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap'
    : 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap';

  if (status === 'need_help') {
    const needLabel =
      needType === 'medical'
        ? ` · ${t.needMedical}`
        : needType === 'transport'
          ? ` · ${t.needTransport}`
          : needType === 'supplies'
            ? ` · ${t.needSupplies}`
            : '';
    return (
      <span className={`${base} border-danger-border bg-danger-soft text-danger`}>
        <AlertTriangle className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>
          {t.statusNeedHelp}
          {needLabel}
        </span>
      </span>
    );
  }

  if (status === 'safe') {
    return (
      <span className={`${base} border-safe-border bg-safe-soft text-safe`}>
        <CheckCircle2 className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>{t.statusSafe}</span>
      </span>
    );
  }

  return (
    <span className={`${base} border-warn-border bg-warn-soft text-warn`}>
      <Clock className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      <span>{t.statusNone}</span>
    </span>
  );
}

export function HazardPill({
  hazard,
  level,
  inverse = false,
}: {
  hazard: HazardType;
  level: AlertLevel;
  inverse?: boolean;
}) {
  const { t } = useApp();
  const Icon = hazard === 'flood' ? Waves : Mountain;
  const levelClass = inverse
    ? level === 'high'
      ? 'border-rose-400/35 bg-rose-500/20 text-rose-100'
      : level === 'medium'
        ? 'border-amber-400/35 bg-amber-500/20 text-amber-100'
        : 'border-teal-300/35 bg-teal-400/20 text-teal-100'
    : level === 'high'
      ? 'border-danger-border bg-danger-soft text-danger'
      : level === 'medium'
        ? 'border-warn-border bg-warn-soft text-warn'
        : 'border-brand-border bg-brand-soft text-brand-hover';

  const levelWord =
    level === 'high' ? t.levelHigh : level === 'medium' ? t.levelMedium : t.levelLow;
  const hazardWord = hazard === 'flood' ? t.hazardFlood : t.hazardLandslide;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${levelClass}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      <span>
        {levelWord} · {hazardWord}
      </span>
    </span>
  );
}

export function SourceBadge({ source, status }: { source: ReportSource; status: ResponseStatus }) {
  const { t } = useApp();
  if (status === 'none' || source === 'self') return null;

  if (source === 'buddy') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-700 whitespace-nowrap">
        <Users className="h-3 w-3" aria-hidden="true" />
        {t.buddySourceBadge}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 text-[10.5px] font-semibold text-brand-hover whitespace-nowrap">
      <PhoneCall className="h-3 w-3" aria-hidden="true" />
      {t.officerSourceBadge}
    </span>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  return (
    <img
      src="/favicon.svg"
      alt=""
      aria-hidden="true"
      className={`${dim} shrink-0 object-contain shadow-sm ring-1 ring-black/10`}
    />
  );
}
