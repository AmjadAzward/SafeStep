import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageSquareText, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import type { AppLanguage, SmsLogEntry } from '../types/domain';

function detectMessageLang(message: string): AppLanguage {
  if (/[\u0D80-\u0DFF]/.test(message)) return 'si';
  if (/[\u0B80-\u0BFF]/.test(message)) return 'ta';
  return 'en';
}

const LANG_BADGE: Record<AppLanguage, { label: string; cls: string }> = {
  en: { label: 'English', cls: 'border-brand-border bg-brand-soft text-brand' },
  si: { label: 'Sinhala', cls: 'border-indigo-200 bg-indigo-50 text-indigo-800' },
  ta: { label: 'Tamil', cls: 'border-amber-200 bg-amber-50 text-amber-900' },
};

export function SmsLogPage() {
  const { profile, household, officerAreas, dataVersion, t } = useApp();
  const [entries, setEntries] = useState<SmsLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | AppLanguage>('all');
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

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="hero-surface relative overflow-hidden rounded-[24px] p-5 text-white shadow-[var(--shadow-hero)] sm:rounded-[28px] sm:p-7">
        <div className="mesh-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-teal-200 uppercase">
              Dispatch Archive
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Simulated SMS Log
            </h1>
            <p className="text-sm text-teal-50/80">
              Preview only — no real SMS messages are sent by this prototype.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-200/75" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by household or text…"
              className="h-10 w-full rounded-full border border-white/20 bg-white/10 pl-9 pr-4 text-sm text-white placeholder:text-teal-100/60 backdrop-blur-sm focus:border-emerald-300 focus:bg-white/15 focus:outline-none"
            />
          </div>
        </div>
      </header>

      {decorated.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="no-scrollbar -mx-3 flex flex-nowrap gap-1.5 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            role="tablist"
            aria-label="Filter by language"
          >
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'en', label: 'English' },
                { key: 'si', label: 'Sinhala' },
                { key: 'ta', label: 'Tamil' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                role="tab"
                aria-selected={langFilter === chip.key}
                onClick={() => setLangFilter(chip.key)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold whitespace-nowrap transition-all tabular-nums ${
                  langFilter === chip.key
                    ? 'border-obsidian bg-obsidian text-white shadow-xs'
                    : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                <span>{chip.label}</span>
                <span
                  className={`rounded-full px-1.5 text-[10px] font-extrabold ${
                    langFilter === chip.key ? 'bg-white/20 text-white' : 'bg-surface-subtle text-ink-subtle'
                  }`}
                >
                  {counts[chip.key]}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-ink-subtle tabular-nums">
            Showing {filtered.length} message{filtered.length === 1 ? '' : 's'}
          </p>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-danger-border bg-danger-soft p-4 text-sm font-medium text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[28px] border border-line bg-surface p-10 text-center shadow-[var(--shadow-xs)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-ink-subtle">
            <MessageSquareText className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-extrabold text-obsidian">
            No simulated SMS entries found
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {isOfficer
              ? 'Messages are logged automatically whenever an alert is created.'
              : 'Messages sent to your registered household will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.slice(0, 120).map((entry) => {
            const langMeta = LANG_BADGE[entry.detectedLang];
            const isCopied = copiedId === entry.id;
            return (
              <article
                key={entry.id}
                className="card-interactive rounded-[22px] border border-line bg-surface p-4.5 shadow-[var(--shadow-xs)]"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-extrabold text-obsidian">
                      {entry.household_name ?? 'Household'}
                    </span>
                    {entry.area_name && (
                      <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                        {entry.area_name}
                      </span>
                    )}
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${langMeta.cls}`}>
                      {langMeta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <time className="font-mono text-[11px] text-ink-subtle tabular-nums">
                      {new Date(entry.created_at).toLocaleString()}
                    </time>
                    <button
                      type="button"
                      onClick={() => void handleCopy(entry.id, entry.message)}
                      aria-label="Copy message"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-canvas px-2.5 text-[11px] font-bold text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-safe" />
                          <span className="text-safe">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="break-words rounded-2xl border border-line bg-canvas px-3.5 py-3 font-mono text-xs leading-relaxed text-ink [overflow-wrap:anywhere] sm:px-4">
                  {entry.message}
                </p>
              </article>
            );
          })}
        </div>
      )}
      <p className="sr-only">{t.disclaimer}</p>
    </div>
  );
}
