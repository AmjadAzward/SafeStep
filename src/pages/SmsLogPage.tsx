import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquareText, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import type { SmsLogEntry } from '../types/domain';

export function SmsLogPage() {
  const { profile, household, officerAreas, dataVersion, t } = useApp();
  const [entries, setEntries] = useState<SmsLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) =>
      `${entry.household_name ?? ''} ${entry.area_name ?? ''} ${entry.message}`.toLowerCase().includes(q),
    );
  }, [entries, search]);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">Simulated SMS Log</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Preview only — no real SMS messages are sent by this prototype.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by household or message…"
            className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
          />
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-2xl border border-danger-border bg-danger-soft p-4 text-sm font-medium text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-20 animate-pulse rounded-2xl bg-surface-subtle" />
          <div className="h-20 animate-pulse rounded-2xl bg-surface-subtle" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface p-8 text-center shadow-xs">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-ink-subtle">
            <MessageSquareText className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-ink">No simulated SMS entries yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            {isOfficer
              ? 'Simulated messages are logged automatically whenever an alert is created.'
              : 'Messages sent to your registered household will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-ink-subtle">
            Showing {filtered.length} message{filtered.length === 1 ? '' : 's'}
          </p>
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-2xl border border-line bg-surface p-4 shadow-xs"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-ink">
                    {entry.household_name ?? 'Household'}
                  </span>
                  {entry.area_name && (
                    <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {entry.area_name}
                    </span>
                  )}
                </div>
                <time className="font-mono text-[11px] text-ink-subtle">
                  {new Date(entry.created_at).toLocaleString()}
                </time>
              </div>
              <p className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-xs leading-relaxed text-ink">
                {entry.message}
              </p>
            </article>
          ))}
        </div>
      )}
      <p className="sr-only">{t.disclaimer}</p>
    </div>
  );
}
