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
  if (status === 'none' || source === 'self') return null;

  if (source === 'buddy') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-700 whitespace-nowrap">
        <Users className="h-3 w-3" aria-hidden="true" />
        Buddy
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 text-[10.5px] font-semibold text-brand-hover whitespace-nowrap">
      <PhoneCall className="h-3 w-3" aria-hidden="true" />
      Officer
    </span>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-lg';
  const iconDim = size === 'sm' ? 'h-4.5 w-4.5' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  return (
    <div
      className={`${dim} flex shrink-0 items-center justify-center bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-sm ring-1 ring-black/5`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className={iconDim} fill="none">
        <path
          d="M12 2.8L4.5 6.2v5.8c0 4.7 3.2 8.9 7.5 10 4.3-1.1 7.5-5.3 7.5-10V6.2L12 2.8z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M8.7 12.2l2.3 2.3 4.5-4.8"
          stroke="#ffffff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
