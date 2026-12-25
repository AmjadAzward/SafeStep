import { ShieldAlert, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DisclaimerBanner() {
  const { t, isEffectivelyOnline } = useApp();

  return (
    <div className="bg-obsidian text-slate-300 border-b border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 text-[11px] font-medium leading-tight sm:px-5">
        <div className="flex min-w-0 items-center gap-1.5">
          <ShieldAlert className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
          <span className="break-words text-slate-200">{t.disclaimer}</span>
        </div>
        {!isEffectivelyOnline && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
            <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
            {t.offlineStatus}
          </span>
        )}
      </div>
    </div>
  );
}
