import { formatSimulatedSmsMessage } from '../../i18n/translations';
import type {
  Alert,
  AppLanguage,
  Area,
  BuddyCheckRequest,
  BuddyDirectoryEntry,
  Household,
  HouseholdResponse,
  NeedType,
  PendingBuddyNomination,
  Profile,
  ResponseStatus,
  ResponseWithHousehold,
  SmsLogEntry,
} from '../../types/domain';
import type { CreateAlertInput, HouseholdInput, SafeStepApi } from './types';

const DB_KEY = 'safestep.demo.db.v1';
const SESSION_KEY = 'safestep.demo.session.v1';
const CHANNEL_NAME = 'safestep-demo-sync';

interface DemoUser {
  id: string;
  email: string;
  password: string;
  role: 'resident' | 'officer';
  full_name: string;
  phone: string | null;
}

interface DemoDb {
  users: DemoUser[];
  areas: Area[];
  officerAreas: Array<{ officer_id: string; area_id: string }>;
  households: Household[];
  alerts: Alert[];
  responses: HouseholdResponse[];
  smsLog: SmsLogEntry[];
}

export const DEMO_ACCOUNTS = [
  {
    label: 'Duty Officer (All 3 areas)',
    email: 'officer@safestep.demo',
    password: 'SafeStep2026!',
    role: 'officer' as const,
    note: 'Manage alerts, live ranked list (200 households), phone replies & SMS log',
  },
  {
    label: 'Resident — Perera Family',
    email: 'resident@safestep.demo',
    password: 'SafeStep2026!',
    role: 'resident' as const,
    note: 'Active High Flood alert, elderly flag, buddy Silva Family accepted',
  },
  {
    label: 'Buddy Neighbour — Silva Family',
    email: 'buddy@safestep.demo',
    password: 'SafeStep2026!',
    role: 'resident' as const,
    note: 'Has an active buddy check request & a pending buddy invitation',
  },
];

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createInitialDb(): DemoDb {
  const rng = seededRandom(20261225);
  const now = Date.now();
  const minAgo = (m: number) => new Date(now - m * 60000).toISOString();

  const areas: Area[] = [
    { id: 'area-kalu', name: 'Kalu River Lowland', district: 'Kalutara' },
    { id: 'area-hantana', name: 'Hantana Ridge Ward', district: 'Kandy' },
    { id: 'area-gintota', name: 'Gintota Marsh South', district: 'Galle' },
  ];

  const users: DemoUser[] = [
    {
      id: 'user-officer-1',
      email: 'officer@safestep.demo',
      password: 'SafeStep2026!',
      role: 'officer',
      full_name: 'Nimali Fernando',
      phone: '+94 77 000 0100',
    },
    {
      id: 'user-res-perera',
      email: 'resident@safestep.demo',
      password: 'SafeStep2026!',
      role: 'resident',
      full_name: 'Kasun Perera',
      phone: '+94 77 234 5678',
    },
    {
      id: 'user-res-silva',
      email: 'buddy@safestep.demo',
      password: 'SafeStep2026!',
      role: 'resident',
      full_name: 'Amara Silva',
      phone: '+94 77 345 6789',
    },
    {
      id: 'user-res-fernando',
      email: 'fernando@safestep.demo',
      password: 'SafeStep2026!',
      role: 'resident',
      full_name: 'Ruwan Fernando',
      phone: '+94 77 456 7890',
    },
  ];

  const officerAreas = areas.map((a) => ({ officer_id: 'user-officer-1', area_id: a.id }));

  const surnames = [
    'Perera', 'Silva', 'Fernando', 'Jayawardena', 'Bandara', 'Rathnayake',
    'Wijesinghe', 'Gunawardena', 'De Alwis', 'Karunaratne', 'Dissanayake', 'Senanayake',
    'Rajapaksa', 'Nadesan', 'Selvarajah', 'Krishnan', 'Ramasamy', 'Subramaniam',
    'Hameed', 'Farook', 'Marikkar', 'Azward', 'Liyanage', 'Mendis', 'Abeysekera',
  ];
  const streets = [
    'Riverbank Lane', 'Temple Road', 'Station Approach', 'School Lane', 'Paddy Field Track',
    'Upper Ridge Path', 'Hospital Road', 'Bazaar Street', 'Canal Side', 'Garden View Rd',
  ];

  const households: Household[] = [
    {
      id: 'hh-perera',
      user_id: 'user-res-perera',
      registered_by: null,
      area_id: 'area-kalu',
      name: 'Perera Family',
      address: '14 Riverbank Lane',
      contact_phone: '+94 77 234 5678',
      language: 'en',
      has_elderly: true,
      has_infant: false,
      needs_mobility_help: false,
      buddy_household_id: 'hh-silva',
      buddy_accepted_at: minAgo(600),
      consent_at: minAgo(10000),
      created_at: minAgo(10000),
      updated_at: minAgo(600),
    },
    {
      id: 'hh-silva',
      user_id: 'user-res-silva',
      registered_by: null,
      area_id: 'area-kalu',
      name: 'Silva Family',
      address: '18 Riverbank Lane',
      contact_phone: '+94 77 345 6789',
      language: 'en',
      has_elderly: false,
      has_infant: true,
      needs_mobility_help: false,
      buddy_household_id: 'hh-perera',
      buddy_accepted_at: minAgo(580),
      consent_at: minAgo(9800),
      created_at: minAgo(9800),
      updated_at: minAgo(580),
    },
    {
      id: 'hh-fernando',
      user_id: 'user-res-fernando',
      registered_by: null,
      area_id: 'area-kalu',
      name: 'Fernando Household',
      address: '22 Temple Road',
      contact_phone: '+94 77 456 7890',
      language: 'si',
      has_elderly: true,
      has_infant: false,
      needs_mobility_help: true,
      buddy_household_id: 'hh-silva',
      buddy_accepted_at: null, // Pending invitation for Silva Family!
      consent_at: minAgo(8500),
      created_at: minAgo(8500),
      updated_at: minAgo(120),
    },
  ];

  // Fill remaining 197 households to reach exactly 200 fictional households
  for (let i = 4; i <= 200; i += 1) {
    const area = areas[(i - 1) % areas.length]!;
    const surname = surnames[Math.floor(rng() * surnames.length)]!;
    const street = streets[Math.floor(rng() * streets.length)]!;
    const langRoll = i % 10;
    const language: AppLanguage = langRoll < 5 ? 'en' : langRoll < 8 ? 'si' : 'ta';
    const createdAt = minAgo(1440 + Math.floor(rng() * 14400));

    households.push({
      id: `hh-${String(i).padStart(3, '0')}`,
      user_id: null,
      registered_by: 'user-officer-1',
      area_id: area.id,
      name: `${surname} Household #${String(i).padStart(3, '0')}`,
      address: `${10 + (i % 140)} ${street}`,
      contact_phone: `+94 77 ${String(100 + (i % 899)).padStart(3, '0')} ${String(1000 + ((i * 73) % 8999)).padStart(4, '0')}`,
      language,
      has_elderly: rng() < 0.28,
      has_infant: rng() < 0.18,
      needs_mobility_help: rng() < 0.15,
      buddy_household_id: null,
      buddy_accepted_at: null,
      consent_at: createdAt,
      created_at: createdAt,
      updated_at: createdAt,
    });
  }

  // Open alert in Kalu River Lowland (created 22 min ago so 15 min reply window has passed for buddy check demo!)
  const openAlert: Alert = {
    id: 'alert-open-kalu',
    area_id: 'area-kalu',
    hazard: 'flood',
    level: 'high',
    safe_location: 'Kalutara Central School Hall',
    status: 'open',
    reply_minutes: 15,
    created_by: 'user-officer-1',
    created_at: minAgo(22),
    closed_at: null,
  };

  // Closed alert in Hantana Ridge Ward (for Response Summary showcase)
  const closedAlert: Alert = {
    id: 'alert-closed-hantana',
    area_id: 'area-hantana',
    hazard: 'landslide',
    level: 'medium',
    safe_location: 'Hantana Community Pavilion',
    status: 'closed',
    reply_minutes: 15,
    created_by: 'user-officer-1',
    created_at: minAgo(2900),
    closed_at: minAgo(2780),
  };

  const alerts = [openAlert, closedAlert];
  const responses: HouseholdResponse[] = [];
  const smsLog: SmsLogEntry[] = [];

  // Responses & SMS log for open alert (Kalu River Lowland)
  const kaluHouseholds = households.filter((h) => h.area_id === 'area-kalu');
  kaluHouseholds.forEach((hh, idx) => {
    let status: ResponseStatus = 'none';
    let reportedBy: HouseholdResponse['reported_by'] = 'self';
    let needType: NeedType | null = null;
    let firstRepliedAt: string | null = null;
    let followedUp = false;
    let updatedAt = openAlert.created_at;

    if (hh.id === 'hh-perera') {
      // Keep Perera silent so Buddy Check request is immediately ready for Silva!
      status = 'none';
    } else if (hh.id === 'hh-silva') {
      status = 'safe';
      firstRepliedAt = minAgo(18);
      updatedAt = firstRepliedAt;
    } else if (hh.id === 'hh-fernando') {
      status = 'need_help';
      needType = 'medical';
      firstRepliedAt = minAgo(17);
      updatedAt = firstRepliedAt;
    } else {
      const roll = rng();
      if (roll < 0.14) {
        status = 'need_help';
        const nt = rng();
        needType = nt < 0.38 ? 'medical' : nt < 0.72 ? 'transport' : 'supplies';
        reportedBy = idx % 7 === 0 ? 'buddy' : idx % 9 === 0 ? 'officer' : 'self';
        firstRepliedAt = minAgo(3 + Math.floor(rng() * 17));
        updatedAt = firstRepliedAt;
        followedUp = rng() < 0.25;
      } else if (roll < 0.56) {
        status = 'safe';
        reportedBy = idx % 8 === 0 ? 'buddy' : idx % 11 === 0 ? 'officer' : 'self';
        firstRepliedAt = minAgo(2 + Math.floor(rng() * 18));
        updatedAt = firstRepliedAt;
      } else {
        status = 'none';
        updatedAt = minAgo(22 - (idx % 3));
      }
    }

    responses.push({
      id: `resp-open-${hh.id}`,
      alert_id: openAlert.id,
      household_id: hh.id,
      status,
      reported_by: reportedBy,
      need_type: status === 'need_help' ? needType : null,
      first_replied_at: firstRepliedAt,
      followed_up: followedUp,
      notes: null,
      updated_at: updatedAt,
    });

    smsLog.push({
      id: `sms-open-${hh.id}`,
      alert_id: openAlert.id,
      household_id: hh.id,
      household_name: hh.name,
      area_name: 'Kalu River Lowland',
      message: formatSimulatedSmsMessage(
        hh.language,
        openAlert.hazard,
        openAlert.level,
        openAlert.safe_location,
        openAlert.reply_minutes,
      ),
      created_at: openAlert.created_at,
    });
  });

  // Responses & SMS log for closed alert (Hantana Ridge Ward)
  const hantanaHouseholds = households.filter((h) => h.area_id === 'area-hantana');
  hantanaHouseholds.forEach((hh, idx) => {
    const roll = rng();
    let status: ResponseStatus = 'safe';
    let reportedBy: HouseholdResponse['reported_by'] = 'self';
    let needType: NeedType | null = null;
    let firstRepliedAt: string | null = null;

    if (roll < 0.09) {
      status = 'none';
    } else if (roll < 0.24) {
      status = 'need_help';
      needType = idx % 3 === 0 ? 'medical' : idx % 3 === 1 ? 'transport' : 'supplies';
      reportedBy = idx % 5 === 0 ? 'officer' : idx % 4 === 0 ? 'buddy' : 'self';
      firstRepliedAt = minAgo(2900 - (2 + Math.floor(rng() * 19)));
    } else {
      status = 'safe';
      reportedBy = idx % 6 === 0 ? 'buddy' : idx % 9 === 0 ? 'officer' : 'self';
      firstRepliedAt = minAgo(2900 - (1 + Math.floor(rng() * 24)));
    }

    responses.push({
      id: `resp-closed-${hh.id}`,
      alert_id: closedAlert.id,
      household_id: hh.id,
      status,
      reported_by: reportedBy,
      need_type: status === 'need_help' ? needType : null,
      first_replied_at: firstRepliedAt,
      followed_up: status === 'need_help',
      notes: status === 'need_help' ? 'Assisted by ward team' : null,
      updated_at: firstRepliedAt ?? closedAlert.created_at,
    });

    smsLog.push({
      id: `sms-closed-${hh.id}`,
      alert_id: closedAlert.id,
      household_id: hh.id,
      household_name: hh.name,
      area_name: 'Hantana Ridge Ward',
      message: formatSimulatedSmsMessage(
        hh.language,
        closedAlert.hazard,
        closedAlert.level,
        closedAlert.safe_location,
        closedAlert.reply_minutes,
      ),
      created_at: closedAlert.created_at,
    });
  });

  return { users, areas, officerAreas, households, alerts, responses, smsLog };
}

function loadDb(): DemoDb {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDb;
      if (parsed && Array.isArray(parsed.households) && Array.isArray(parsed.areas)) {
        return parsed;
      }
    }
  } catch {
    // Recreate seed if corrupted
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

const listeners = new Set<() => void>();
let bc: BroadcastChannel | null = null;
if (typeof BroadcastChannel !== 'undefined') {
  bc = new BroadcastChannel(CHANNEL_NAME);
  bc.onmessage = () => {
    listeners.forEach((fn) => fn());
  };
}

function emitChange(): void {
  listeners.forEach((fn) => fn());
  bc?.postMessage({ type: 'updated', at: Date.now() });
}

function saveDb(db: DemoDb): void {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // ignore storage limits
  }
  emitChange();
}

export function resetDemoDatabase(): void {
  const fresh = createInitialDb();
  saveDb(fresh);
}

function toProfile(user: DemoUser): Profile {
  return {
    id: user.id,
    role: user.role,
    full_name: user.full_name,
    phone: user.phone,
    email: user.email,
  };
}

export const demoApi: SafeStepApi = {
  mode: 'demo',

  async getSessionProfile(): Promise<Profile | null> {
    const userId = window.localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    const db = loadDb();
    const user = db.users.find((u) => u.id === userId);
    return user ? toProfile(user) : null;
  },

  async signIn(email: string, password: string): Promise<Profile> {
    const db = loadDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    window.localStorage.setItem(SESSION_KEY, user.id);
    emitChange();
    return toProfile(user);
  },

  async signUpResident({ email, password, fullName, phone }): Promise<Profile> {
    const db = loadDb();
    const normalized = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const newUser: DemoUser = {
      id: makeId('user'),
      email: normalized,
      password,
      role: 'resident', // Public sign-up can NEVER create an officer.
      full_name: fullName.trim(),
      phone: phone?.trim() || null,
    };
    db.users.push(newUser);
    saveDb(db);
    window.localStorage.setItem(SESSION_KEY, newUser.id);
    return toProfile(newUser);
  },

  async signOut(): Promise<void> {
    window.localStorage.removeItem(SESSION_KEY);
    emitChange();
  },

  async listAreas(): Promise<Area[]> {
    return [...loadDb().areas].sort((a, b) => a.name.localeCompare(b.name));
  },

  async listOfficerAreas(officerId: string): Promise<Area[]> {
    const db = loadDb();
    const ids = new Set(db.officerAreas.filter((oa) => oa.officer_id === officerId).map((oa) => oa.area_id));
    return db.areas.filter((a) => ids.has(a.id));
  },

  async getMyHousehold(userId: string): Promise<Household | null> {
    const db = loadDb();
    return db.households.find((h) => h.user_id === userId) ?? null;
  },

  async saveMyHousehold(userId: string, input: HouseholdInput, existingId?: string): Promise<Household> {
    const db = loadDb();
    if (!input.consent_at) throw new Error('Consent is required.');
    const now = new Date().toISOString();

    if (input.buddy_household_id) {
      const buddy = db.households.find((h) => h.id === input.buddy_household_id);
      if (!buddy || buddy.area_id !== input.area_id) {
        throw new Error('Buddy household must be in the same area.');
      }
      if (existingId && buddy.id === existingId) {
        throw new Error('You cannot nominate your own household.');
      }
    }

    if (existingId) {
      const idx = db.households.findIndex((h) => h.id === existingId && h.user_id === userId);
      if (idx === -1) throw new Error('Household not found.');
      const current = db.households[idx]!;
      const buddyChanged = (input.buddy_household_id || null) !== current.buddy_household_id;
      const updated: Household = {
        ...current,
        name: input.name.trim(),
        area_id: input.area_id,
        address: input.address?.trim() || null,
        contact_phone: input.contact_phone?.trim() || null,
        language: input.language,
        has_elderly: input.has_elderly,
        has_infant: input.has_infant,
        needs_mobility_help: input.needs_mobility_help,
        buddy_household_id: input.buddy_household_id || null,
        buddy_accepted_at: buddyChanged ? null : current.buddy_accepted_at,
        consent_at: input.consent_at,
        updated_at: now,
      };
      db.households[idx] = updated;
      saveDb(db);
      return updated;
    }

    const created: Household = {
      id: makeId('hh'),
      user_id: userId,
      registered_by: null,
      area_id: input.area_id,
      name: input.name.trim(),
      address: input.address?.trim() || null,
      contact_phone: input.contact_phone?.trim() || null,
      language: input.language,
      has_elderly: input.has_elderly,
      has_infant: input.has_infant,
      needs_mobility_help: input.needs_mobility_help,
      buddy_household_id: input.buddy_household_id || null,
      buddy_accepted_at: null,
      consent_at: input.consent_at,
      created_at: now,
      updated_at: now,
    };
    db.households.push(created);

    // Ensure open alerts in the chosen area include a response row for the new household
    const openAlerts = db.alerts.filter((a) => a.area_id === created.area_id && a.status === 'open');
    for (const al of openAlerts) {
      db.responses.push({
        id: makeId('resp'),
        alert_id: al.id,
        household_id: created.id,
        status: 'none',
        reported_by: 'self',
        need_type: null,
        first_replied_at: null,
        followed_up: false,
        notes: null,
        updated_at: now,
      });
    }

    saveDb(db);
    return created;
  },

  async deleteMyHousehold(householdId: string): Promise<void> {
    const db = loadDb();
    const userId = window.localStorage.getItem(SESSION_KEY);
    const target = db.households.find((h) => h.id === householdId);
    if (!target || target.user_id !== userId) {
      throw new Error('Not authorized to delete this household.');
    }
    db.households = db.households
      .filter((h) => h.id !== householdId)
      .map((h) =>
        h.buddy_household_id === householdId
          ? { ...h, buddy_household_id: null, buddy_accepted_at: null }
          : h,
      );
    db.responses = db.responses.filter((r) => r.household_id !== householdId);
    db.smsLog = db.smsLog.filter((s) => s.household_id !== householdId);
    saveDb(db);
  },

  async listAlertsForArea(areaId: string): Promise<Alert[]> {
    return loadDb()
      .alerts.filter((a) => a.area_id === areaId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  },

  async getMyResponse(alertId: string, householdId: string): Promise<HouseholdResponse | null> {
    const db = loadDb();
    return (
      db.responses.find((r) => r.alert_id === alertId && r.household_id === householdId) ?? null
    );
  },

  async submitResidentReply({ alertId, householdId, status, needType }): Promise<HouseholdResponse> {
    if (!navigator.onLine) {
      throw new Error('You appear to be offline.');
    }
    const db = loadDb();
    const alert = db.alerts.find((a) => a.id === alertId);
    if (!alert || alert.status !== 'open') {
      throw new Error('This alert is closed; replies can no longer be changed.');
    }
    const now = new Date().toISOString();
    const idx = db.responses.findIndex((r) => r.alert_id === alertId && r.household_id === householdId);
    if (idx === -1) {
      const created: HouseholdResponse = {
        id: makeId('resp'),
        alert_id: alertId,
        household_id: householdId,
        status,
        reported_by: 'self',
        need_type: status === 'need_help' ? needType : null,
        first_replied_at: now,
        followed_up: false,
        notes: null,
        updated_at: now,
      };
      db.responses.push(created);
      saveDb(db);
      return created;
    }
    const existing = db.responses[idx]!;
    const updated: HouseholdResponse = {
      ...existing,
      status,
      need_type: status === 'need_help' ? needType : null,
      reported_by: 'self', // Resident's own reply ALWAYS overrides buddy/officer reports
      first_replied_at: existing.first_replied_at ?? now,
      updated_at: now,
    };
    db.responses[idx] = updated;
    saveDb(db);
    return updated;
  },

  async listAreaBuddies(areaId: string, excludeHouseholdId?: string): Promise<BuddyDirectoryEntry[]> {
    const db = loadDb();
    // Minimal projection: id and name ONLY (no private fields!)
    return db.households
      .filter((h) => h.area_id === areaId && h.user_id !== null && h.id !== excludeHouseholdId)
      .map((h) => ({ id: h.id, name: h.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async getPendingBuddyNominations(userId: string): Promise<PendingBuddyNomination[]> {
    const db = loadDb();
    const me = db.households.find((h) => h.user_id === userId);
    if (!me) return [];
    return db.households
      .filter((h) => h.buddy_household_id === me.id && h.buddy_accepted_at === null && h.area_id === me.area_id)
      .map((h) => ({ household_id: h.id, household_name: h.name }));
  },

  async respondBuddyNomination(userId: string, targetHouseholdId: string, accept: boolean): Promise<void> {
    const db = loadDb();
    const me = db.households.find((h) => h.user_id === userId);
    if (!me) throw new Error('Register your household first.');
    const idx = db.households.findIndex(
      (h) => h.id === targetHouseholdId && h.buddy_household_id === me.id,
    );
    if (idx === -1) return;
    const target = db.households[idx]!;
    db.households[idx] = accept
      ? { ...target, buddy_accepted_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      : { ...target, buddy_household_id: null, buddy_accepted_at: null, updated_at: new Date().toISOString() };
    saveDb(db);
  },

  async getBuddyCheckRequests(userId: string): Promise<BuddyCheckRequest[]> {
    const db = loadDb();
    const me = db.households.find((h) => h.user_id === userId);
    if (!me) return [];

    const nowMs = Date.now();
    const results: BuddyCheckRequest[] = [];

    const nominated = db.households.filter(
      (h) => h.buddy_household_id === me.id && h.buddy_accepted_at !== null && h.area_id === me.area_id,
    );

    for (const target of nominated) {
      const openAlerts = db.alerts.filter((a) => a.area_id === target.area_id && a.status === 'open');
      for (const alert of openAlerts) {
        const deadlineMs = Date.parse(alert.created_at) + alert.reply_minutes * 60000;
        if (nowMs < deadlineMs) continue;
        const resp = db.responses.find((r) => r.alert_id === alert.id && r.household_id === target.id);
        if (resp && resp.status === 'none') {
          // Strict minimal payload: ONLY household name (no vulnerability flags or phone!)
          results.push({
            alert_id: alert.id,
            household_id: target.id,
            household_name: target.name,
            hazard: alert.hazard,
            level: alert.level,
            safe_location: alert.safe_location,
            reply_minutes: alert.reply_minutes,
            alert_created_at: alert.created_at,
          });
        }
      }
    }

    return results;
  },

  async submitBuddyReport({ userId, alertId, targetHouseholdId, status, needType }): Promise<HouseholdResponse> {
    const db = loadDb();
    const me = db.households.find((h) => h.user_id === userId);
    const target = db.households.find((h) => h.id === targetHouseholdId);
    const alert = db.alerts.find((a) => a.id === alertId);
    if (!me || !target || !alert) throw new Error('Buddy check request is invalid.');
    if (target.buddy_household_id !== me.id || !target.buddy_accepted_at) {
      throw new Error('You are not the accepted buddy for this household.');
    }
    if (alert.status !== 'open') {
      throw new Error('This alert is closed.');
    }
    const deadlineMs = Date.parse(alert.created_at) + alert.reply_minutes * 60000;
    if (Date.now() < deadlineMs) {
      throw new Error('Reply window has not elapsed yet.');
    }

    const idx = db.responses.findIndex((r) => r.alert_id === alertId && r.household_id === targetHouseholdId);
    if (idx === -1) throw new Error('Response record not found.');
    const existing = db.responses[idx]!;
    if (existing.status !== 'none') {
      throw new Error('This household already has a recorded status.');
    }

    const now = new Date().toISOString();
    const updated: HouseholdResponse = {
      ...existing,
      status,
      need_type: status === 'need_help' ? needType : null,
      reported_by: 'buddy',
      first_replied_at: existing.first_replied_at ?? now,
      updated_at: now,
    };
    db.responses[idx] = updated;
    saveDb(db);
    return updated;
  },

  async listAlertsForAreas(areaIds: string[]): Promise<Alert[]> {
    const set = new Set(areaIds);
    return loadDb()
      .alerts.filter((a) => set.has(a.area_id))
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  },

  async createAlert(officerId: string, input: CreateAlertInput): Promise<Alert> {
    const db = loadDb();
    const authorized = db.officerAreas.some(
      (oa) => oa.officer_id === officerId && oa.area_id === input.area_id,
    );
    if (!authorized) {
      throw new Error('Not authorized to create alerts for this area.');
    }

    const now = new Date().toISOString();
    const area = db.areas.find((a) => a.id === input.area_id);
    const alert: Alert = {
      id: makeId('alert'),
      area_id: input.area_id,
      hazard: input.hazard,
      level: input.level,
      safe_location: input.safe_location.trim(),
      status: 'open',
      reply_minutes: input.reply_minutes,
      created_by: officerId,
      created_at: now,
      closed_at: null,
    };

    // Atomic in-memory transaction: alert + responses + sms_log written together
    db.alerts.unshift(alert);
    const areaHouseholds = db.households.filter((h) => h.area_id === input.area_id);
    for (const hh of areaHouseholds) {
      db.responses.push({
        id: makeId('resp'),
        alert_id: alert.id,
        household_id: hh.id,
        status: 'none',
        reported_by: 'self',
        need_type: null,
        first_replied_at: null,
        followed_up: false,
        notes: null,
        updated_at: now,
      });
      db.smsLog.unshift({
        id: makeId('sms'),
        alert_id: alert.id,
        household_id: hh.id,
        household_name: hh.name,
        area_name: area?.name,
        message: formatSimulatedSmsMessage(
          hh.language,
          alert.hazard,
          alert.level,
          alert.safe_location,
          alert.reply_minutes,
        ),
        created_at: now,
      });
    }

    saveDb(db);
    return alert;
  },

  async closeAlert(alertId: string): Promise<Alert> {
    const db = loadDb();
    const idx = db.alerts.findIndex((a) => a.id === alertId);
    if (idx === -1) throw new Error('Alert not found.');
    const updated: Alert = {
      ...db.alerts[idx]!,
      status: 'closed',
      closed_at: new Date().toISOString(),
    };
    db.alerts[idx] = updated;
    saveDb(db);
    return updated;
  },

  async listResponsesForAlert(alertId: string): Promise<ResponseWithHousehold[]> {
    const db = loadDb();
    const hhMap = new Map(db.households.map((h) => [h.id, h]));
    return db.responses
      .filter((r) => r.alert_id === alertId)
      .map((r) => {
        const hh = hhMap.get(r.household_id);
        return hh ? { ...r, household: hh } : null;
      })
      .filter((item): item is ResponseWithHousehold => item !== null);
  },

  async recordOfficerReply({ alertId, householdId, status, needType, notes }): Promise<HouseholdResponse> {
    const db = loadDb();
    const idx = db.responses.findIndex((r) => r.alert_id === alertId && r.household_id === householdId);
    if (idx === -1) throw new Error('Response not found.');
    const existing = db.responses[idx]!;
    const now = new Date().toISOString();
    const updated: HouseholdResponse = {
      ...existing,
      status,
      need_type: status === 'need_help' ? needType : null,
      reported_by: 'officer',
      first_replied_at: existing.first_replied_at ?? now,
      notes: notes?.trim() || existing.notes,
      updated_at: now,
    };
    db.responses[idx] = updated;
    saveDb(db);
    return updated;
  },

  async toggleFollowUp(responseId: string, followedUp: boolean): Promise<HouseholdResponse> {
    const db = loadDb();
    const idx = db.responses.findIndex((r) => r.id === responseId);
    if (idx === -1) throw new Error('Response not found.');
    const updated: HouseholdResponse = {
      ...db.responses[idx]!,
      followed_up: followedUp,
      updated_at: new Date().toISOString(),
    };
    db.responses[idx] = updated;
    saveDb(db);
    return updated;
  },

  async registerAssistedHousehold(officerId: string, input: HouseholdInput): Promise<Household> {
    const db = loadDb();
    if (!input.consent_at) throw new Error('Consent confirmation is required.');
    const now = new Date().toISOString();
    const created: Household = {
      id: makeId('hh'),
      user_id: null,
      registered_by: officerId,
      area_id: input.area_id,
      name: input.name.trim(),
      address: input.address?.trim() || null,
      contact_phone: input.contact_phone?.trim() || null,
      language: input.language,
      has_elderly: input.has_elderly,
      has_infant: input.has_infant,
      needs_mobility_help: input.needs_mobility_help,
      buddy_household_id: null,
      buddy_accepted_at: null,
      consent_at: input.consent_at,
      created_at: now,
      updated_at: now,
    };
    db.households.push(created);

    // Add pending response rows for any open alert in that area
    const openAlerts = db.alerts.filter((a) => a.area_id === created.area_id && a.status === 'open');
    for (const al of openAlerts) {
      db.responses.push({
        id: makeId('resp'),
        alert_id: al.id,
        household_id: created.id,
        status: 'none',
        reported_by: 'self',
        need_type: null,
        first_replied_at: null,
        followed_up: false,
        notes: null,
        updated_at: now,
      });
    }

    saveDb(db);
    return created;
  },

  async listHouseholdsForAreas(areaIds: string[]): Promise<Household[]> {
    const set = new Set(areaIds);
    return loadDb()
      .households.filter((h) => set.has(h.area_id))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async listSmsLog({ areaIds, alertId, householdId }): Promise<SmsLogEntry[]> {
    const db = loadDb();
    const areaSet = areaIds ? new Set(areaIds) : null;
    const hhMap = new Map(db.households.map((h) => [h.id, h]));
    const areaMap = new Map(db.areas.map((a) => [a.id, a.name]));

    return db.smsLog
      .filter((entry) => {
        if (alertId && entry.alert_id !== alertId) return false;
        if (householdId && entry.household_id !== householdId) return false;
        if (areaSet) {
          const hh = hhMap.get(entry.household_id);
          if (!hh || !areaSet.has(hh.area_id)) return false;
        }
        return true;
      })
      .map((entry) => {
        const hh = hhMap.get(entry.household_id);
        return {
          ...entry,
          household_name: entry.household_name ?? hh?.name,
          area_name: entry.area_name ?? (hh ? areaMap.get(hh.area_id) : undefined),
        };
      })
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  },

  subscribeToChanges(onChange: () => void): () => void {
    listeners.add(onChange);
    const onStorage = (e: StorageEvent) => {
      if (e.key === DB_KEY || e.key === SESSION_KEY) onChange();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener('storage', onStorage);
    };
  },
};
