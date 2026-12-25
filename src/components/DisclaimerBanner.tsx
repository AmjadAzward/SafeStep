import { ShieldAlert, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DisclaimerBanner() {
  const { t, mode, isEffectivelyOnline } = useApp();

  return (
    <div className="relative bg-warn-soft border-b border-warn-border text-warn">
      <div className="hazard-stripe h-[3px] w-full" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs font-semibold sm:text-[12.5px]">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.disclaimer}</span>
        </div>
        <div className="flex items-center gap-2">
          {!isEffectivelyOnline && (
            <span className="inline-flex items-center gap-1 rounded-full border border-danger-border bg-danger-soft px-2 py-0.5 text-[11px] font-bold text-danger">
              <WifiOff className="h-3 w-3" aria-hidden="true" />
              {t.offlineStatus}
            </span>
          )}
          {mode === 'demo' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-warn-border bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-warn tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden="true" />
              Demo Mode · 200 households
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
