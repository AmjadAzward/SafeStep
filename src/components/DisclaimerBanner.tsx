import { ShieldAlert, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DisclaimerBanner() {
  const { t, mode, isEffectivelyOnline } = useApp();

  return (
    <div className="bg-warn-soft border-b border-warn-border text-warn">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs font-semibold sm:text-[13px]">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.disclaimer}</span>
        </div>
        <div className="flex items-center gap-2">
          {!isEffectivelyOnline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-[11px] font-semibold text-danger border border-danger-border">
              <WifiOff className="h-3 w-3" aria-hidden="true" />
              {t.offlineStatus}
            </span>
          )}
          {mode === 'demo' && (
            <span className="rounded-full border border-warn-border bg-white/80 px-2 py-0.5 text-[11px] font-medium text-warn">
              Local Demo Mode · 200 households
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
