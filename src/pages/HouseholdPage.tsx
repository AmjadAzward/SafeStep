import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, ShieldCheck, Trash2, Users } from 'lucide-react';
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
  // Consent checkbox starts UNTICKED on new registrations per Skills.md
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
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{t.registrationTitle}</h1>
          <p className="text-sm text-ink-muted">{t.registrationSubtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-brand-border bg-brand-soft px-3.5 py-2">
          <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
          <div className="leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Priority bonus</p>
            <p className="font-mono text-sm font-extrabold text-ink tabular-nums">
              +{priorityBonus} pts
            </p>
          </div>
        </div>
      </header>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-7"
      >
        {error && (
          <div role="alert" className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {error}
          </div>
        )}
        {savedNotice && (
          <div role="status" className="animate-slide-up flex items-center gap-2 rounded-xl border border-safe-border bg-safe-soft px-4 py-3 text-sm font-semibold text-safe">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Section 1: Identity & Area */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-extrabold text-brand">1</span>
            <h2 className="text-sm font-extrabold text-ink">Household Identity &amp; Area</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="hh-name" className="mb-1.5 block text-sm font-semibold text-ink">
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
                className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-brand"
              />
            </div>

            <div>
              <label htmlFor="hh-area" className="mb-1.5 block text-sm font-semibold text-ink">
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
                className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.district})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="hh-lang" className="mb-1.5 block text-sm font-semibold text-ink">
                {t.preferredLanguage}
              </label>
              <select
                id="hh-lang"
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as AppLanguage)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand"
              >
                <option value="en">English</option>
                <option value="si">සිංහල (Sinhala)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>

            <div>
              <label htmlFor="hh-address" className="mb-1.5 block text-sm font-semibold text-ink">
                {t.addressLabel}
              </label>
              <input
                id="hh-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 14 Riverbank Lane"
                className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-brand"
              />
            </div>

            <div>
              <label htmlFor="hh-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                {t.phoneOptional}
              </label>
              <input
                id="hh-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+94 77 234 5678"
                className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-brand"
              />
            </div>
          </div>
        </section>

        <hr className="border-line/80" />

        {/* Section 2: Support needs */}
        <fieldset className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-extrabold text-brand">2</span>
            <legend className="text-sm font-extrabold text-ink">{t.supportNeedsTitle}</legend>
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
                className={`press-scale flex min-h-[64px] cursor-pointer items-start gap-2.5 rounded-2xl border-2 px-3.5 py-3 text-sm font-medium transition-all ${
                  item.checked
                    ? 'border-brand bg-brand-soft text-brand shadow-xs'
                    : 'border-line bg-surface-subtle/50 text-ink hover:border-line-strong'
                }`}
              >
                <input
                  id={item.id}
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-brand"
                />
                <div className="leading-tight">
                  <span className="block font-bold">{item.label}</span>
                  <span className={`mt-1 inline-block font-mono text-[10px] font-bold ${item.checked ? 'text-brand' : 'text-ink-subtle'}`}>
                    {item.pts}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        <hr className="border-line/80" />

        {/* Section 3: Buddy nomination */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 font-mono text-xs font-extrabold text-indigo-700">3</span>
            <h2 className="text-sm font-extrabold text-ink">{t.buddySectionTitle}</h2>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="hh-buddy" className="flex items-center gap-2 text-sm font-bold text-ink">
                <Users className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                <span>{t.buddyNominationLabel}</span>
              </label>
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
              className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand"
            >
              <option value="">{t.buddyNominationNone}</option>
              {buddies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-ink-muted">{t.buddyNominationHint}</p>
          </div>
        </section>

        {/* Privacy note + Section 4: Required unticked consent checkbox */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-extrabold text-brand">4</span>
            <h2 className="text-sm font-extrabold text-ink">Consent &amp; Privacy</h2>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface-subtle/50 px-4 py-3 text-xs leading-relaxed text-ink-muted">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <span>
              Only your household and assigned area officers can view this profile. Other residents never see your phone, address, or vulnerability flags.
            </span>
          </div>

          <label
            htmlFor="hh-consent"
            className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-line bg-surface-subtle p-4 transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-soft/60"
          >
            <input
              id="hh-consent"
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => {
                setConsentChecked(e.target.checked);
                if (e.target.checked && error === t.consentRequiredError) setError(null);
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-brand"
            />
            <span className="text-xs leading-relaxed font-semibold text-ink sm:text-[13px]">
              {t.consentText}
            </span>
          </label>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="press-scale flex min-h-[54px] w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-extrabold text-white shadow-sm hover:bg-brand-hover disabled:opacity-60"
        >
          {saving ? t.loading : t.saveHousehold}
        </button>
      </form>

      {/* Delete household record (cascade) */}
      {household && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-danger-border bg-danger-soft/45 p-5">
          <div>
            <h2 className="text-sm font-bold text-danger">Delete my record</h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Removes your household, alert responses, and simulated SMS logs permanently.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="press-scale inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-danger-border bg-surface px-4 text-xs font-bold text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.deleteHousehold}</span>
          </button>
        </div>
      )}

      {showDeleteModal && (
        <Modal
          title={t.deleteConfirmTitle}
          maxWidth="max-w-md"
          onClose={() => !deleting && setShowDeleteModal(false)}
          icon={
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          }
        >
          <p className="text-sm leading-relaxed text-ink-muted">{t.deleteConfirmBody}</p>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setShowDeleteModal(false)}
              className="min-h-[44px] rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-subtle"
            >
              {t.keepRecord}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="press-scale min-h-[44px] rounded-xl bg-danger px-4 text-sm font-bold text-white hover:bg-danger-hover disabled:opacity-60"
            >
              {deleting ? t.loading : t.confirmDelete}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
