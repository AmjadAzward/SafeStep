import { ShieldAlert, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DisclaimerBanner() {
  const { t, isEffectivelyOnline } = useApp();

  return (
    <div className="bg-obsidian text-slate-200 border-b border-obsidian-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-1.5 text-[11px] font-medium leading-snug tracking-wide sm:px-4 sm:text-xs">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span className="text-slate-100 break-words">{t.disclaimer}</span>
        </div>
        {!isEffectivelyOnline && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-400/40 bg-red-500/20 px-2 py-0.5 text-[10.5px] font-bold text-red-200">
            <WifiOff className="h-3 w-3" aria-hidden="true" />
            {t.offlineStatus}
          </span>
        )}
      </div>
    </div>
  );
}
