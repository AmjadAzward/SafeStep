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
    ? 'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap'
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

export function HazardPill({ hazard, level }: { hazard: HazardType; level: AlertLevel }) {
  const { t } = useApp();
  const Icon = hazard === 'flood' ? Waves : Mountain;
  const levelClass =
    level === 'high'
      ? 'border-danger-border bg-danger-soft text-danger'
      : level === 'medium'
        ? 'border-warn-border bg-warn-soft text-warn'
        : 'border-brand-border bg-brand-soft text-brand';

  const levelWord =
    level === 'high' ? t.levelHigh : level === 'medium' ? t.levelMedium : t.levelLow;
  const hazardWord = hazard === 'flood' ? t.hazardFlood : t.hazardLandslide;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide uppercase ${levelClass}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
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
      <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-800 whitespace-nowrap">
        <Users className="h-3 w-3" aria-hidden="true" />
        Buddy report
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold text-brand whitespace-nowrap">
      <PhoneCall className="h-3 w-3" aria-hidden="true" />
      Officer entry
    </span>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  return (
    <div
      className={`${dim} flex shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <path
          d="M12 3L4.5 6.3v5.7c0 4.6 3.2 8.8 7.5 9.9 4.3-1.1 7.5-5.3 7.5-9.9V6.3L12 3z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M8.8 12.2l2.2 2.2 4.4-4.7"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
