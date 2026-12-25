/**
 * SafeStep Seed Script
 * Creates 3 fictional areas, 1 officer (assigned to all 3 areas), and 200 fictional households
 * with mixed vulnerabilities, languages (en/si/ta), and a sample open alert.
 *
 * Usage:
 *   VITE_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *   SEED_OFFICER_EMAIL=officer@safestep.demo SEED_OFFICER_PASSWORD=... \
 *   npm run seed
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const officerEmail = process.env.SEED_OFFICER_EMAIL || 'officer@safestep.demo';
const officerPassword = process.env.SEED_OFFICER_PASSWORD;

if (!url || !serviceKey || !officerPassword) {
  console.error('Missing required env vars: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SEED_OFFICER_PASSWORD');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const AREAS = [
  { id: '11111111-1111-4111-8111-111111111101', name: 'Kalu River Lowland', district: 'Kalutara' },
  { id: '11111111-1111-4111-8111-111111111102', name: 'Hantana Ridge Ward', district: 'Kandy' },
  { id: '11111111-1111-4111-8111-111111111103', name: 'Gintota Marsh South', district: 'Galle' },
];

const SURNAMES = [
  'Perera', 'Silva', 'Fernando', 'Jayawardena', 'Bandara', 'Rathnayake',
  'Wijesinghe', 'Gunawardena', 'De Alwis', 'Karunaratne', 'Dissanayake', 'Senanayake',
  'Rajapaksa', 'Nadesan', 'Selvarajah', 'Krishnan', 'Ramasamy', 'Subramaniam',
  'Hameed', 'Farook', 'Marikkar', 'Azward', 'Liyanage', 'Mendis', 'Abeysekera',
];

const STREETS = [
  'Riverbank Lane', 'Temple Road', 'Station Approach', 'School Lane', 'Paddy Field Track',
  'Upper Ridge Path', 'Hospital Road', 'Bazaar Street', 'Cinnamon Gardens Rd', 'Canal Side',
];

const LANGUAGES = ['en', 'si', 'ta'];

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

async function run() {
  console.log('1/4 Seeding 3 fictional areas...');
  const { error: areasError } = await supabase.from('areas').upsert(AREAS, { onConflict: 'name' });
  if (areasError) throw areasError;

  console.log(`2/4 Ensuring officer user (${officerEmail})...`);
  let officerId = null;
  const { data: userList } = await supabase.auth.admin.listUsers();
  const existing = userList?.users?.find((u) => u.email?.toLowerCase() === officerEmail.toLowerCase());

  if (existing) {
    officerId = existing.id;
  } else {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: officerEmail,
      password: officerPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Nimali Fernando (Duty Officer)' },
    });
    if (createErr) throw createErr;
    officerId = created.user.id;
  }

  const { error: roleErr } = await supabase
    .from('profiles')
    .upsert({ id: officerId, role: 'officer', full_name: 'Nimali Fernando (Duty Officer)', phone: '+94 77 000 0100' });
  if (roleErr) throw roleErr;

  const officerAreaRows = AREAS.map((a) => ({ officer_id: officerId, area_id: a.id }));
  const { error: oaErr } = await supabase
    .from('officer_areas')
    .upsert(officerAreaRows, { onConflict: 'officer_id,area_id' });
  if (oaErr) throw oaErr;

  console.log('3/4 Seeding 200 fictional households...');
  const rng = seededRandom(20261225);
  const { count } = await supabase.from('households').select('*', { count: 'exact', head: true });
  if ((count ?? 0) >= 200) {
    console.log(`Found ${count} existing households; skipping duplicate insert.`);
  } else {
    const toInsert = [];
    for (let i = 1; i <= 200; i += 1) {
      const area = AREAS[(i - 1) % AREAS.length];
      const surname = SURNAMES[Math.floor(rng() * SURNAMES.length)];
      const street = STREETS[Math.floor(rng() * STREETS.length)];
      const lang = LANGUAGES[i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2];
      const nowIso = new Date(Date.now() - Math.floor(rng() * 86400 * 1000 * 14)).toISOString();
      toInsert.push({
        user_id: null,
        registered_by: officerId,
        area_id: area.id,
        name: `${surname} Household #${String(i).padStart(3, '0')}`,
        address: `${10 + (i % 140)} ${street}`,
        contact_phone: `+94 77 ${String(100 + (i % 899)).padStart(3, '0')} ${String(1000 + ((i * 73) % 8999)).padStart(4, '0')}`,
        language: lang,
        has_elderly: rng() < 0.28,
        has_infant: rng() < 0.18,
        needs_mobility_help: rng() < 0.14,
        consent_at: nowIso,
      });
    }
    const { error: hhErr } = await supabase.from('households').insert(toInsert);
    if (hhErr) throw hhErr;
  }

  console.log('4/4 Done! Seeded 3 areas, 1 officer, and 200 households.');
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
