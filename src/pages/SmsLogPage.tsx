import { useFeedback } from '../components/Feedback';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageSquareText, Search, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import type { AppLanguage, SmsLogEntry } from '../types/domain';

function detectMessageLang(message: string): AppLanguage {
  if (/[\u0D80-\u0DFF]/.test(message)) return 'si';
  if (/[\u0B80-\u0BFF]/.test(message)) return 'ta';
  return 'en';
}

const LANG_BADGE: Record<AppLanguage, { cls: string }> = {
  en: { cls: 'border-brand-border bg-brand-soft text-brand-hover' },
  si: { cls: 'border-indigo-200 bg-indigo-50 text-indigo-700' },
  ta: { cls: 'border-amber-200 bg-amber-50 text-amber-800' },
};

export function SmsLogPage() {
  const { notify } = useFeedback();
  const { profile, household, officerAreas, dataVersion, t } = useApp();
  const [entries, setEntries] = useState<SmsLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(30);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | AppLanguage>('all');
  const [selectedId, setSelectedId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isOfficer = profile?.role === 'officer';
  const areaIds = useMemo(() => officerAreas.map((a) => a.id), [officerAreas]);

  const load = useCallback(async () => {
    setError(null);
    try {
      if (isOfficer) {
        const list = await api.listSmsLog({ areaIds });
        setEntries(list);
      } else if (household) {
        const list = await api.listSmsLog({ householdId: household.id });
        setEntries(list);
      } else {
        setEntries([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load simulated SMS log.');
    } finally {
      setLoading(false);
    }
  }, [isOfficer, areaIds, household]);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  const decorated = useMemo(
    () => entries.map((e) => ({ ...e, detectedLang: detectMessageLang(e.message) })),
    [entries],
  );

  const counts = useMemo(() => {
    const out = { all: decorated.length, en: 0, si: 0, ta: 0 };
    for (const item of decorated) out[item.detectedLang] += 1;
    return out;
  }, [decorated]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return decorated.filter((entry) => {
      if (langFilter !== 'all' && entry.detectedLang !== langFilter) return false;
      if (!q) return true;
      return `${entry.household_name ?? ''} ${entry.area_name ?? ''} ${entry.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [decorated, langFilter, search]);

  const activeEntry = useMemo(
    () => filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      notify(t.copyFailed, 'error');
    }
  };

  const langBadgeLabel: Record<AppLanguage, string> = {
    en: t.langEnglish,
    si: t.langSinhala,
    ta: t.langTamil,
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[28px]">
            {t.smsLogTitle}
          </h1>
          <p className="text-sm text-ink-muted">
            {t.smsLogSubtitle}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            type="search"
            value={search}
            aria-label={t.smsSearchPlaceholder}
            onChange={(e) => {
              setSelectedId('');
              setLimit(30);
              setSearch(e.target.value);
            }}
            placeholder={t.smsSearchPlaceholder}
            className="input-modern h-10 w-full rounded-xl pl-9 pr-3 text-sm"
          />
        </div>
      </header>

      {decorated.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="no-scrollbar flex flex-nowrap gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 sm:w-fit"
            role="tablist"
            aria-label="Filter by language"
          >
            {(
              [
                { key: 'all', label: t.filterAll },
                { key: 'en', label: t.langEnglish },
                { key: 'si', label: t.langSinhala },
                { key: 'ta', label: t.langTamil },
              ] as const
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                role="tab"
                aria-selected={langFilter === chip.key}
                onClick={() => {
                  setSelectedId('');
                  setLimit(30);
                  setLangFilter(chip.key);
                }}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-all tabular-nums ${
                  langFilter === chip.key
                    ? 'bg-obsidian text-white shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{chip.label}</span>
                <span className={`font-mono text-[10.5px] ${langFilter === chip.key ? 'text-teal-300' : 'text-ink-subtle'}`}>
                  {counts[chip.key]}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-ink-subtle tabular-nums">
            {t.smsMessageCount(filtered.length)}
          </p>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-danger-border bg-danger-soft p-4 text-sm font-medium text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            <div className="skeleton h-20 rounded-xl" />
            <div className="skeleton h-20 rounded-xl" />
            <div className="skeleton h-20 rounded-xl" />
          </div>
          <div className="skeleton hidden h-96 rounded-2xl lg:col-span-5 lg:block" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel-lg p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-ink-subtle">
            <MessageSquareText className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-extrabold text-obsidian">
            {t.smsEmptyTitle}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {isOfficer ? t.smsEmptyOfficer : t.smsEmptyResident}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left Message Feed */}
          <div className="panel divide-y divide-line overflow-hidden lg:col-span-7">
            {filtered.slice(0, limit).map((entry) => {
              const langMeta = LANG_BADGE[entry.detectedLang];
              const isSelected = activeEntry?.id === entry.id;
              const isCopied = copiedId === entry.id;
              return (
                <article
                  key={entry.id}
                  className={`relative p-4 transition-colors sm:p-5 ${
                    isSelected ? 'bg-brand-soft shadow-[inset_4px_0_0_var(--color-brand)]' : 'hover:bg-canvas/70'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`${entry.household_name ?? t.yourHouseholdFallback} · ${entry.message}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(entry.id)}
                    className="absolute inset-0 hidden focus-visible:outline-offset-[-3px] lg:block"
                  />
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display text-sm font-extrabold text-obsidian">
                        {entry.household_name ?? t.yourHouseholdFallback}
                      </span>
                      {entry.area_name && (
                        <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[10.5px] font-semibold text-ink-muted">
                          {entry.area_name}
                        </span>
                      )}
                      <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase ${langMeta.cls}`}>
                        {langBadgeLabel[entry.detectedLang]}
                      </span>
                    </div>
                    <time className="font-mono text-[10.5px] text-ink-subtle tabular-nums">
                      {new Date(entry.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>

                  <p className="break-words text-sm leading-relaxed text-ink-muted lg:line-clamp-2 [overflow-wrap:anywhere]">
                    {entry.message}
                  </p>

                  {/* Mobile inline copy control */}
                  <div className="mt-2 flex items-center justify-end lg:hidden">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy(entry.id, entry.message);
                      }}
                      className="inline-flex min-h-10 items-center gap-1 rounded-md border border-line bg-surface px-2.5 text-[11px] font-semibold text-ink-muted"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-safe" />
                          <span className="text-safe">{t.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{t.copyBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
            {filtered.length > limit && (
              <button
                type="button"
                className="w-full p-4 text-sm font-bold text-brand-hover hover:bg-brand-soft"
                onClick={() => setLimit((current) => current + 30)}
              >
                {t.loadMoreBtn(filtered.length - limit)}
              </button>
            )}
          </div>

          {/* Right Sticky Handset Preview (Desktop) */}
          {activeEntry && (
            <aside className="hidden lg:sticky lg:top-20 lg:col-span-5 lg:block">
              <div className="stage-dark relative overflow-hidden rounded-3xl border border-obsidian-border p-6 text-white shadow-[var(--shadow-hero)]">
                <div className="dot-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
                <div className="relative space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
                      <Smartphone className="h-4 w-4" aria-hidden="true" />
                      <span>{t.smsHandsetTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(activeEntry.id, activeEntry.message)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      {copiedId === activeEntry.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>{t.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.copyBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Mock phone screen */}
                  <div className="mx-auto max-w-[300px] rounded-[28px] border-[5px] border-slate-700/90 bg-slate-50 p-4 text-ink shadow-xl">
                    <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-300" />
                    <div className="mb-3 border-b border-line pb-2 text-center">
                      <p className="text-[11px] font-bold text-obsidian">{t.smsAlertHeader}</p>
                      <p className="text-[10px] text-ink-subtle">
                        {t.smsToPrefix}: {activeEntry.household_name ?? t.yourHouseholdFallback}
                      </p>
                    </div>
                    <div className="rounded-2xl rounded-tl-sm bg-obsidian px-3.5 py-3 text-[12px] leading-relaxed text-slate-100 shadow-xs break-words [overflow-wrap:anywhere]">
                      {activeEntry.message}
                    </div>
                    <p className="mt-2 font-mono text-[10px] text-ink-subtle tabular-nums">
                      {new Date(activeEntry.created_at).toLocaleString()} · {t.smsSimulatedTag}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
      <p className="sr-only">{t.disclaimer}</p>
    </div>
  );
}
