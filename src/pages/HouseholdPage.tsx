import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Home, Lock, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { Modal } from '../components/Modal';
import type { AppLanguage, BuddyDirectoryEntry } from '../types/domain';

export function HouseholdPage() {
  const { profile, household, areas, t, setLanguage, refreshHousehold, bumpData } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(household?.name ?? '');
  const [areaId, setAreaId] = useState(household?.area_id ?? areas[0]?.id ?? '');
  const [address, setAddress] = useState(household?.address ?? '');
  const [contactPhone, setContactPhone] = useState(household?.contact_phone ?? profile?.phone ?? '');
  const [prefLang, setPrefLang] = useState<AppLanguage>(household?.language ?? 'en');
  const [hasElderly, setHasElderly] = useState(household?.has_elderly ?? false);
  const [hasInfant, setHasInfant] = useState(household?.has_infant ?? false);
  const [needsMobilityHelp, setNeedsMobilityHelp] = useState(household?.needs_mobility_help ?? false);
  const [buddyHouseholdId, setBuddyHouseholdId] = useState(household?.buddy_household_id ?? '');
  const [consentChecked, setConsentChecked] = useState(Boolean(household?.consent_at));

  const [buddies, setBuddies] = useState<BuddyDirectoryEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (household) {
      setName(household.name);
      setAreaId(household.area_id);
      setAddress(household.address ?? '');
      setContactPhone(household.contact_phone ?? '');
      setPrefLang(household.language);
      setHasElderly(household.has_elderly);
      setHasInfant(household.has_infant);
      setNeedsMobilityHelp(household.needs_mobility_help);
      setBuddyHouseholdId(household.buddy_household_id ?? '');
      setConsentChecked(Boolean(household.consent_at));
    } else if (!areaId && areas[0]) {
      setAreaId(areas[0].id);
    }
  }, [household, areas, areaId]);

  useEffect(() => {
    if (!areaId) return;
    void api
      .listAreaBuddies(areaId, household?.id)
      .then(setBuddies)
      .catch(() => setBuddies([]));
  }, [areaId, household?.id]);

  const priorityBonus =
    (needsMobilityHelp ? 20 : 0) + (hasElderly ? 10 : 0) + (hasInfant ? 10 : 0);
  const selectedArea = areas.find((a) => a.id === areaId);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    setSavedNotice(null);

    if (!consentChecked) {
      setError(t.consentRequiredError);
      return;
    }

    setSaving(true);
    try {
      await api.saveMyHousehold(
        profile.id,
        {
          name,
          area_id: areaId,
          address: address || null,
          contact_phone: contactPhone || null,
          language: prefLang,
          has_elderly: hasElderly,
          has_infant: hasInfant,
          needs_mobility_help: needsMobilityHelp,
          buddy_household_id: buddyHouseholdId || null,
          consent_at: household?.consent_at ?? new Date().toISOString(),
        },
        household?.id,
      );
      setLanguage(prefLang);
      await refreshHousehold();
      bumpData();
      setSavedNotice('Household details saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save household details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!household) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteMyHousehold(household.id);
      await refreshHousehold();
      bumpData();
      setShowDeleteModal(false);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete record.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-[28px]">
          {t.registrationTitle}
        </h1>
        <p className="text-sm text-ink-muted">{t.registrationSubtitle}</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Sticky Summary Preview Card */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4">
          <div className="stage-dark relative overflow-hidden rounded-2xl border border-obsidian-border p-5 text-white shadow-[var(--shadow-card)]">
            <div className="dot-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-teal-300 ring-1 ring-white/15">
                  <Home className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display truncate text-base font-extrabold text-white">
                    {name.trim() || 'Your Household'}
                  </p>
                  <p className="truncate text-xs text-slate-300">
                    {selectedArea ? `${selectedArea.name}, ${selectedArea.district}` : 'Select area'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  Priority Bonus
                </div>
                <span className="font-mono text-lg font-extrabold text-white tabular-nums">
                  +{priorityBonus} pts
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-slate-200 uppercase">
                  {prefLang}
                </span>
                {hasElderly && (
                  <span className="rounded-md bg-teal-400/20 px-2 py-0.5 text-teal-100">Elderly +10</span>
                )}
                {hasInfant && (
                  <span className="rounded-md bg-teal-400/20 px-2 py-0.5 text-teal-100">Infant +10</span>
                )}
                {needsMobilityHelp && (
                  <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-amber-100">Mobility +20</span>
                )}
              </div>
            </div>
          </div>

          <div className="panel p-4 flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <span>
              Only your household and assigned area officers can read this record. Other residents cannot see your phone, address, or needs.
            </span>
          </div>

          {household && (
            <div className="panel border-danger-border bg-danger-soft/45 p-4 space-y-3">
              <div>
                <h2 className="font-display text-sm font-extrabold text-danger">Danger zone</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Deletes your household, alert responses, and simulated SMS logs permanently.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="press-scale inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-danger-border bg-surface px-4 text-xs font-bold text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.deleteHousehold}</span>
              </button>
            </div>
          )}
        </aside>

        {/* Right Settings Form */}
        <form onSubmit={handleSave} className="panel-lg divide-y divide-line lg:col-span-8">
          {(error || savedNotice) && (
            <div className="p-4 sm:px-6">
              {error && (
                <div role="alert" className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
                  {error}
                </div>
              )}
              {savedNotice && (
                <div role="status" className="animate-slide-up flex items-center gap-2 rounded-xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-bold text-safe">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{savedNotice}</span>
                </div>
              )}
            </div>
          )}

          {/* Section 1 */}
          <section className="space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="font-display text-base font-extrabold text-obsidian">
                Identity &amp; Area
              </h2>
              <p className="text-xs text-ink-subtle">Used to deliver alerts for your ward.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="hh-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.householdName}
                </label>
                <input
                  id="hh-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Perera Family"
                  className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="hh-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.areaLabel}
                </label>
                <select
                  id="hh-area"
                  required
                  value={areaId}
                  onChange={(e) => {
                    setAreaId(e.target.value);
                    setBuddyHouseholdId('');
                  }}
                  className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
                >
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hh-lang" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.preferredLanguage}
                </label>
                <select
                  id="hh-lang"
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as AppLanguage)}
                  className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
                >
                  <option value="en">English</option>
                  <option value="si">සිංහල (Sinhala)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>

              <div>
                <label htmlFor="hh-address" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.addressLabel}
                </label>
                <input
                  id="hh-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 14 Riverbank Lane"
                  className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="hh-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {t.phoneOptional}
                </label>
                <input
                  id="hh-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+94 77 234 5678"
                  className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <fieldset className="space-y-3 p-5 sm:p-6">
            <div>
              <legend className="font-display text-base font-extrabold text-obsidian">
                {t.supportNeedsTitle}
              </legend>
              <p className="text-xs text-ink-subtle">
                Helps officers prioritize vulnerable households fairly.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { id: 'need-elderly', label: t.hasElderly, pts: '+10 pts', checked: hasElderly, set: setHasElderly },
                { id: 'need-infant', label: t.hasInfant, pts: '+10 pts', checked: hasInfant, set: setHasInfant },
                {
                  id: 'need-mobility',
                  label: t.needsMobilityHelp,
                  pts: '+20 pts',
                  checked: needsMobilityHelp,
                  set: setNeedsMobilityHelp,
                },
              ].map((item) => (
                <label
                  key={item.id}
                  htmlFor={item.id}
                  className={`press-scale flex min-h-[68px] cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-sm transition-all ${
                    item.checked
                      ? 'border-brand bg-brand-soft text-obsidian ring-1 ring-brand'
                      : 'border-line bg-canvas text-ink hover:border-line-strong'
                  }`}
                >
                  <input
                    id={item.id}
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.set(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                  />
                  <div className="leading-tight">
                    <span className="block font-bold text-xs sm:text-[13px]">{item.label}</span>
                    <span
                      className={`mt-1 inline-block rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        item.checked ? 'bg-brand text-white' : 'bg-surface text-ink-subtle border border-line'
                      }`}
                    >
                      {item.pts}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Section 3 */}
          <section className="space-y-3 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                <h2 className="font-display text-base font-extrabold text-obsidian">
                  {t.buddySectionTitle}
                </h2>
              </div>
              {household?.buddy_household_id && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    household.buddy_accepted_at
                      ? 'border border-safe-border bg-safe-soft text-safe'
                      : 'border border-warn-border bg-warn-soft text-warn'
                  }`}
                >
                  {household.buddy_accepted_at ? t.buddyAcceptedBadge : t.buddyPendingBadge}
                </span>
              )}
            </div>
            <select
              id="hh-buddy"
              value={buddyHouseholdId}
              onChange={(e) => setBuddyHouseholdId(e.target.value)}
              className="input-modern h-11 w-full rounded-xl px-3.5 text-sm"
            >
              <option value="">{t.buddyNominationNone}</option>
              {buddies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-ink-muted">{t.buddyNominationHint}</p>
          </section>

          {/* Section 4: Consent + Save */}
          <section className="space-y-4 bg-canvas/50 p-5 sm:p-6">
            <label
              htmlFor="hh-consent"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4 transition-all has-[:checked]:border-brand has-[:checked]:bg-brand-soft/40"
            >
              <input
                id="hh-consent"
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => {
                  setConsentChecked(e.target.checked);
                  if (e.target.checked && error === t.consentRequiredError) setError(null);
                }}
                className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-brand"
              />
              <span className="text-xs leading-relaxed font-semibold text-ink">
                {t.consentText}
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="press-scale flex min-h-[46px] w-full items-center justify-center rounded-xl bg-obsidian px-6 text-sm font-bold text-white shadow-sm hover:bg-obsidian-soft disabled:opacity-60 sm:w-auto"
              >
                {saving ? t.loading : t.saveHousehold}
              </button>
            </div>
          </section>
        </form>
      </div>

      {showDeleteModal && (
        <Modal
          title={t.deleteConfirmTitle}
          maxWidth="max-w-md"
          onClose={() => !deleting && setShowDeleteModal(false)}
          icon={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-soft text-danger ring-1 ring-danger-border">
              <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          }
        >
          <p className="text-sm leading-relaxed text-ink-muted">{t.deleteConfirmBody}</p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setShowDeleteModal(false)}
              className="min-h-[42px] rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-subtle"
            >
              {t.keepRecord}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="press-scale min-h-[42px] rounded-xl bg-danger px-5 text-sm font-bold text-white hover:bg-danger-hover disabled:opacity-60"
            >
              {deleting ? t.loading : t.confirmDelete}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
